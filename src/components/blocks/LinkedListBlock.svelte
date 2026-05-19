<script lang="ts">
  import { doc, setSelectedBlock, exitCellFocus, clearSelection, type PlacedBlock } from '../../lib/document.svelte';
  import { registerBlockRoot } from '../../lib/focusRegistry';

  type Props = { block: PlacedBlock & { type: 'linkedlist' } };
  let { block }: Props = $props();

  let root: HTMLDivElement | null = $state(null);

  $effect(() => {
    registerBlockRoot(block.id, root);
    return () => registerBlockRoot(block.id, null);
  });

  const selected = $derived(doc.selectedBlockId === block.id);

  function inputSize(v: string): number {
    return Math.max(3, Math.min(10, String(v ?? '').length + 2));
  }

  function cellInputs(): HTMLInputElement[] {
    if (!root) return [];
    return [...root.querySelectorAll<HTMLInputElement>('[data-cell-input]')];
  }

  function cellKeydown(e: KeyboardEvent, i: number) {
    if (e.key === 'Tab' || e.key === 'ArrowRight') {
      e.preventDefault();
      const inputs = cellInputs();
      const cur = inputs.indexOf(e.target as HTMLInputElement);
      if (cur === -1) return;
      const next = (cur + 1 + inputs.length) % inputs.length;
      inputs[next]?.focus();
      return;
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const inputs = cellInputs();
      const cur = inputs.indexOf(e.target as HTMLInputElement);
      const prev = (cur - 1 + inputs.length) % inputs.length;
      inputs[prev]?.focus();
      return;
    }
    if (e.key === 'Backspace') {
      const inp = e.target as HTMLInputElement;
      if (inp.value !== '' || e.repeat) return;
      e.preventDefault();
      const inputs = cellInputs();
      const cur = inputs.indexOf(inp);
      if (cur > 0) inputs[cur - 1]?.focus();
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      root?.focus();
      exitCellFocus();
      return;
    }
    if (e.key === 'Delete' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      block.values[i] = '';
      return;
    }
  }

  function onWrapKeydown(e: KeyboardEvent) {
    if (e.target !== e.currentTarget) return;
    if (!selected) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      clearSelection();
    }
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div class="wrap" bind:this={root} tabindex="0" role="application" aria-label="Linked List" onkeydown={onWrapKeydown}>
  <div class="chain">
    {#each block.values as v, i (i)}
      <div class="node">
        <div class="node-box">
          <input
            class="val"
            data-cell-input
            value={v}
            size={inputSize(v)}
            aria-label={`Node ${i}`}
            onfocus={() => setSelectedBlock(block.id, i)}
            onkeydown={(e) => cellKeydown(e, i)}
            oninput={(e) => {
              block.values[i] = e.currentTarget.value;
            }}
          />
          <div class="ptr-divider" aria-hidden="true"></div>
          <div class="ptr-box" aria-hidden="true">
            <span class="ptr-dot"></span>
          </div>
        </div>
        <div class="arrow" aria-hidden="true">→</div>
      </div>
    {/each}
    <div class="null-node" aria-label="null">
      <span class="null-label">NULL</span>
    </div>
  </div>
</div>

<style>
  .wrap {
    border-radius: 12px;
    border: 1px solid transparent;
    padding: 12px 14px 14px;
    outline: none;
    transition: border-color 0.15s ease;
    width: fit-content;
    max-width: min(92vw, 960px);
    overflow-x: auto;
  }

  .wrap:focus-visible {
    border-color: color-mix(in srgb, var(--border-strong) 75%, var(--accent-b) 25%);
  }

  .chain {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    gap: 0;
  }

  .node {
    display: flex;
    align-items: center;
    gap: 0;
  }

  .node-box {
    display: flex;
    align-items: stretch;
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--surface);
    overflow: hidden;
    min-height: 52px;
  }

  .val {
    box-sizing: border-box;
    border: none;
    background: transparent;
    text-align: center;
    font: 600 13px/1.35 var(--mono);
    color: var(--text-h);
    padding: 8px 8px;
    outline: none;
    min-width: 44px;
    max-width: 10ch;
    field-sizing: content;
  }

  .ptr-divider {
    width: 1px;
    background: var(--border);
    flex-shrink: 0;
  }

  .ptr-box {
    width: 26px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: color-mix(in srgb, var(--surface-2) 60%, transparent);
    flex-shrink: 0;
  }

  .ptr-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--accent-b);
    opacity: 0.7;
  }

  .arrow {
    font: 600 18px var(--mono);
    color: var(--accent-b);
    opacity: 0.65;
    padding: 0 6px;
    user-select: none;
  }

  .null-node {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 52px;
    padding: 0 10px;
    border-radius: 10px;
    border: 1px dashed var(--border-strong);
    background: color-mix(in srgb, var(--surface-2) 40%, transparent);
  }

  .null-label {
    font: 600 12px var(--mono);
    color: var(--muted);
    letter-spacing: 0.04em;
  }
</style>
