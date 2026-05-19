<script lang="ts">
  import { doc, setSelectedBlock, exitCellFocus, clearSelection, pushUndoPoint, type PlacedBlock } from '../../lib/document.svelte';
  import { registerBlockRoot } from '../../lib/focusRegistry';

  type Props = { block: PlacedBlock & { type: 'stack' } };
  let { block }: Props = $props();

  let root: HTMLDivElement | null = $state(null);

  $effect(() => {
    registerBlockRoot(block.id, root);
    return () => registerBlockRoot(block.id, null);
  });

  const selected = $derived(doc.selectedBlockId === block.id);

  function inputSize(v: string): number {
    return Math.max(4, Math.min(18, String(v ?? '').length + 2));
  }

  function cellInputs(): HTMLInputElement[] {
    if (!root) return [];
    return [...root.querySelectorAll<HTMLInputElement>('[data-cell-input]')];
  }

  function cellKeydown(e: KeyboardEvent, i: number) {
    if (e.key === 'Tab') {
      e.preventDefault();
      const inputs = cellInputs();
      const cur = inputs.indexOf(e.target as HTMLInputElement);
      if (cur === -1) return;
      const next = (cur + (e.shiftKey ? -1 : 1) + inputs.length) % inputs.length;
      inputs[next]?.focus();
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const inputs = cellInputs();
      const cur = inputs.indexOf(e.target as HTMLInputElement);
      if (cur > 0) inputs[cur - 1]?.focus();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const inputs = cellInputs();
      const cur = inputs.indexOf(e.target as HTMLInputElement);
      if (cur < inputs.length - 1) inputs[cur + 1]?.focus();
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
<div class="wrap" bind:this={root} tabindex="0" role="application" aria-label="Stack" onkeydown={onWrapKeydown}>
  <div class="stack-label stack-top">TOP</div>
  <div class="stack-body">
    {#each block.values as v, i (i)}
      <div class="row">
        <div class="idx">{i}</div>
        <div class="cell" class:top-cell={i === 0}>
          <input
            class="val"
            data-cell-input
            value={v}
            size={inputSize(v)}
            aria-label={`Stack slot ${i}`}
            onfocus={() => setSelectedBlock(block.id, i)}
            onkeydown={(e) => cellKeydown(e, i)}
            oninput={(e) => {
              block.values[i] = e.currentTarget.value;
            }}
          />
        </div>
        {#if i === 0}
          <div class="top-arrow" aria-hidden="true">←</div>
        {/if}
      </div>
    {/each}
  </div>
  <div class="stack-label stack-bottom">BOTTOM</div>
</div>

<style>
  .wrap {
    border-radius: 12px;
    border: 1px solid transparent;
    padding: 10px 16px 14px;
    outline: none;
    transition: border-color 0.15s ease;
    width: fit-content;
  }

  .wrap:focus-visible {
    border-color: color-mix(in srgb, var(--border-strong) 75%, var(--accent-b) 25%);
  }

  .stack-label {
    font: 700 10px var(--mono);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--muted-2);
    text-align: center;
    padding: 2px 0;
  }

  .stack-body {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: 6px 0;
  }

  .row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .idx {
    font: 600 11px var(--mono);
    color: var(--muted);
    text-align: right;
    min-width: 18px;
  }

  .cell {
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--surface);
    min-width: 80px;
    min-height: 44px;
    max-width: 22ch;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    transition: border-color 0.12s;
  }

  .top-cell {
    border-color: color-mix(in srgb, var(--accent-b) 55%, var(--border));
    background: color-mix(in srgb, var(--accent-b) 6%, var(--surface));
  }

  .top-arrow {
    font: 600 13px var(--mono);
    color: var(--accent-b);
    opacity: 0.7;
  }

  .val {
    box-sizing: border-box;
    border: none;
    background: transparent;
    text-align: center;
    font: 600 14px/1.35 var(--mono);
    color: var(--text-h);
    padding: 8px 10px;
    outline: none;
    min-height: 44px;
    min-width: 80px;
    max-width: 22ch;
    field-sizing: content;
    width: 100%;
  }
</style>
