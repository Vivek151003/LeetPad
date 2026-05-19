<script lang="ts">
  import { doc, setSelectedBlock, exitCellFocus, clearSelection, type PlacedBlock } from '../../lib/document.svelte';
  import { registerBlockRoot } from '../../lib/focusRegistry';

  type Props = { block: PlacedBlock & { type: 'tree' } };
  let { block }: Props = $props();

  let root: HTMLDivElement | null = $state(null);

  $effect(() => {
    registerBlockRoot(block.id, root);
    return () => registerBlockRoot(block.id, null);
  });

  const selected = $derived(doc.selectedBlockId === block.id);

  const NODE_R = 26;
  const LEVEL_H = 80;
  const MIN_GAP = 8;

  const levels = $derived(Math.ceil(Math.log2((block.values.length || 0) + 1)));

  const leafCount = $derived(Math.max(1, Math.pow(2, levels - 1)));

  // Width: each leaf needs 2*NODE_R + MIN_GAP, plus padding
  const svgW = $derived(leafCount * (2 * NODE_R + MIN_GAP) + 24);
  const svgH = $derived(levels * LEVEL_H + 8);

  type NodeInfo = { i: number; cx: number; cy: number; level: number; isNull: boolean };

  const nodes = $derived.by((): NodeInfo[] => {
    const result: NodeInfo[] = [];
    const total = block.values.length;
    for (let i = 0; i < total; i++) {
      const level = Math.floor(Math.log2(i + 1));
      const posInLevel = i - (Math.pow(2, level) - 1);
      const totalAtLevel = Math.pow(2, level);
      // cx relative to svgW
      const cx = ((posInLevel + 0.5) / totalAtLevel) * svgW;
      const cy = level * LEVEL_H + NODE_R + 4;
      result.push({ i, cx, cy, level, isNull: block.values[i].trim() === '' });
    }
    return result;
  });

  type EdgeInfo = { x1: number; y1: number; x2: number; y2: number };

  const edges = $derived.by((): EdgeInfo[] => {
    const result: EdgeInfo[] = [];
    for (let i = 1; i < block.values.length; i++) {
      const parentIdx = Math.floor((i - 1) / 2);
      const parent = nodes[parentIdx];
      const child = nodes[i];
      if (!parent || !child) continue;
      result.push({ x1: parent.cx, y1: parent.cy, x2: child.cx, y2: child.cy });
    }
    return result;
  });

  function inputSize(v: string): number {
    return Math.max(2, Math.min(6, String(v ?? '').length + 1));
  }

  function cellInputs(): HTMLInputElement[] {
    if (!root) return [];
    return [...root.querySelectorAll<HTMLInputElement>('[data-cell-input]')];
  }

  function onWrapKeydown(e: KeyboardEvent) {
    if (e.target !== e.currentTarget) return;
    if (!selected) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      clearSelection();
    }
  }

  function cellKeydown(e: KeyboardEvent, i: number) {
    if (e.key === 'Escape') {
      e.preventDefault();
      root?.focus();
      exitCellFocus();
      return;
    }
    // Arrow key tree navigation
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const left = 2 * i + 1;
      if (left < block.values.length) {
        const inp = root?.querySelector<HTMLInputElement>(`[data-cell-input][data-tree-idx="${left}"]`);
        inp?.focus();
      }
      return;
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const right = 2 * i + 2;
      if (right < block.values.length) {
        const inp = root?.querySelector<HTMLInputElement>(`[data-cell-input][data-tree-idx="${right}"]`);
        inp?.focus();
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (i > 0) {
        const parent = Math.floor((i - 1) / 2);
        const inp = root?.querySelector<HTMLInputElement>(`[data-cell-input][data-tree-idx="${parent}"]`);
        inp?.focus();
      }
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const inputs = cellInputs();
      const cur = inputs.indexOf(e.target as HTMLInputElement);
      if (cur === -1) return;
      const next = (cur + (e.shiftKey ? -1 : 1) + inputs.length) % inputs.length;
      inputs[next]?.focus();
    }
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div class="wrap" bind:this={root} tabindex="0" role="application" aria-label="Binary Tree" onkeydown={onWrapKeydown}>
  <div class="tree-area" style:width="{svgW}px" style:height="{svgH}px">
    <!-- SVG edges layer -->
    <svg class="edges-svg" width={svgW} height={svgH} aria-hidden="true">
      {#each edges as e, ei (ei)}
        <line
          x1={e.x1}
          y1={e.y1}
          x2={e.x2}
          y2={e.y2}
          stroke="var(--border-strong)"
          stroke-width="1.5"
          stroke-linecap="round"
        />
      {/each}
    </svg>

    <!-- Nodes layer -->
    {#each nodes as n (n.i)}
      <div
        class="node"
        class:null-node={n.isNull}
        style:left="{n.cx - NODE_R}px"
        style:top="{n.cy - NODE_R}px"
        style:width="{NODE_R * 2}px"
        style:height="{NODE_R * 2}px"
      >
        <input
          class="node-input"
          data-cell-input
          data-tree-idx={n.i}
          value={block.values[n.i]}
          size={inputSize(block.values[n.i])}
          aria-label={`Tree node ${n.i}`}
          onfocus={() => setSelectedBlock(block.id, n.i)}
          onkeydown={(e) => cellKeydown(e, n.i)}
          oninput={(e) => {
            block.values[n.i] = e.currentTarget.value;
          }}
          placeholder={n.isNull ? 'null' : ''}
        />
      </div>
    {/each}
  </div>
</div>

<style>
  .wrap {
    border-radius: 12px;
    border: 1px solid transparent;
    padding: 10px 12px 12px;
    outline: none;
    transition: border-color 0.15s ease;
    width: fit-content;
    overflow: auto;
  }

  .wrap:focus-visible {
    border-color: color-mix(in srgb, var(--border-strong) 75%, var(--accent-b) 25%);
  }

  .tree-area {
    position: relative;
  }

  .edges-svg {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: visible;
  }

  .node {
    position: absolute;
    border-radius: 50%;
    border: 1.5px solid var(--border-strong);
    background: var(--surface);
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    transition: border-color 0.12s, background 0.12s;
  }

  .node:has(.node-input:focus) {
    border-color: var(--accent-b);
    background: color-mix(in srgb, var(--accent-b) 8%, var(--surface));
  }

  .null-node {
    border-style: dashed;
    border-color: color-mix(in srgb, var(--border) 60%, transparent);
    background: color-mix(in srgb, var(--surface-2) 30%, transparent);
  }

  .node-input {
    width: 100%;
    box-sizing: border-box;
    border: none;
    background: transparent;
    text-align: center;
    font: 600 13px/1 var(--mono);
    color: var(--text-h);
    padding: 0 4px;
    outline: none;
    field-sizing: content;
  }

  .null-node .node-input {
    color: var(--muted);
  }

  .null-node .node-input::placeholder {
    color: color-mix(in srgb, var(--muted) 45%, transparent);
    font-style: italic;
  }
</style>
