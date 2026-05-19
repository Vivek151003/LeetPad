<script lang="ts">
  import { doc, setSelectedBlock, exitCellFocus, clearSelection, type PlacedBlock } from '../../lib/document.svelte';
  import { registerBlockRoot } from '../../lib/focusRegistry';

  type Props = { block: PlacedBlock & { type: 'queue' } };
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
      if (cur === -1) return;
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
<div class="wrap" bind:this={root} tabindex="0" role="application" aria-label="Queue" onkeydown={onWrapKeydown}>
  <div class="header-row">
    <div class="q-label front-label">FRONT</div>
    <div class="indices">
      {#each block.values as _, i (i)}
        <div class="idx">{i}</div>
      {/each}
    </div>
    <div class="q-label back-label">BACK</div>
  </div>
  <div class="queue-row">
    <div class="dequeue-arrow" aria-hidden="true">⟵</div>
    <div class="cells">
      {#each block.values as v, i (i)}
        <div class="cell" class:front-cell={i === 0} class:back-cell={i === block.values.length - 1}>
          <input
            class="val"
            data-cell-input
            value={v}
            size={inputSize(v)}
            aria-label={`Queue position ${i}`}
            onfocus={() => setSelectedBlock(block.id, i)}
            onkeydown={(e) => cellKeydown(e, i)}
            oninput={(e) => {
              block.values[i] = e.currentTarget.value;
            }}
          />
        </div>
      {/each}
    </div>
    <div class="enqueue-arrow" aria-hidden="true">⟵</div>
  </div>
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

  .header-row {
    display: flex;
    align-items: center;
    gap: 0;
    margin-bottom: 4px;
  }

  .q-label {
    font: 700 10px var(--mono);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--muted-2);
    min-width: 28px;
    text-align: center;
  }

  .indices {
    display: flex;
    gap: 6px;
    flex: 1;
    justify-content: center;
  }

  .idx {
    font: 600 11px var(--mono);
    color: var(--muted);
    text-align: center;
    min-width: 56px;
  }

  .queue-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .dequeue-arrow,
  .enqueue-arrow {
    font: 600 16px var(--mono);
    color: var(--accent-b);
    opacity: 0.65;
    min-width: 20px;
    text-align: center;
    user-select: none;
  }

  .cells {
    display: flex;
    gap: 6px;
    flex-wrap: nowrap;
  }

  .cell {
    border-radius: 10px;
    border: 1px solid var(--border);
    background: var(--surface);
    min-width: 56px;
    min-height: 56px;
    max-width: 22ch;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
  }

  .front-cell {
    border-color: color-mix(in srgb, var(--accent-b) 55%, var(--border));
    background: color-mix(in srgb, var(--accent-b) 6%, var(--surface));
  }

  .back-cell {
    border-color: color-mix(in srgb, var(--accent-r) 45%, var(--border));
    background: color-mix(in srgb, var(--accent-r) 5%, var(--surface));
  }

  .val {
    box-sizing: border-box;
    border: none;
    background: transparent;
    text-align: center;
    font: 600 14px/1.35 var(--mono);
    color: var(--text-h);
    padding: 10px 10px;
    outline: none;
    min-height: 56px;
    min-width: 56px;
    max-width: 22ch;
    field-sizing: content;
    width: 100%;
  }
</style>
