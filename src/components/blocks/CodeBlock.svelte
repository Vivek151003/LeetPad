<script lang="ts">
  import { doc, setSelectedBlock, exitCellFocus, type PlacedBlock } from '../../lib/document.svelte';
  import { registerBlockRoot } from '../../lib/focusRegistry';

  type Props = { block: PlacedBlock & { type: 'code' } };
  let { block }: Props = $props();

  let ta: HTMLTextAreaElement | null = $state(null);
  let langEl: HTMLInputElement | null = $state(null);
  let editingLang = $state(false);

  const minW = 200;
  const minH = 48;

  $effect(() => {
    registerBlockRoot(block.id, ta);
    return () => registerBlockRoot(block.id, null);
  });

  function autosize() {
    if (!ta) return;
    ta.style.width = '1px';
    ta.style.height = '0';
    const w = Math.max(minW, Math.min(860, ta.scrollWidth + 8));
    const h = Math.max(minH, ta.scrollHeight + 6);
    ta.style.width = `${w}px`;
    ta.style.height = `${h}px`;
    block.width = Math.round(w);
    block.height = Math.round(h);
  }

  $effect(() => {
    block.content;
    queueMicrotask(() => autosize());
  });

  function onfocus() {
    setSelectedBlock(block.id, null);
    exitCellFocus();
  }

  function onkeydown(e: KeyboardEvent) {
    if (!ta) return;
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const v = ta.value;
      block.content = v.slice(0, start) + '  ' + v.slice(end);
      queueMicrotask(() => {
        ta!.selectionStart = ta!.selectionEnd = start + 2;
      });
    }
  }

  function startLangEdit() {
    editingLang = true;
    queueMicrotask(() => langEl?.focus());
  }

  function commitLang() {
    editingLang = false;
  }
</script>

<div class="wrap" class:selected={doc.selectedBlockId === block.id}>
  <div class="code-header">
    <span class="dots" aria-hidden="true">
      <span class="dot dot-r"></span>
      <span class="dot dot-y"></span>
      <span class="dot dot-g"></span>
    </span>
    {#if editingLang}
      <input
        bind:this={langEl}
        class="lang-input"
        bind:value={block.language}
        placeholder="language"
        maxlength="20"
        onblur={commitLang}
        onkeydown={(e) => {
          if (e.key === 'Enter' || e.key === 'Escape') {
            e.preventDefault();
            commitLang();
          }
        }}
      />
    {:else}
      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <span class="lang-badge" ondblclick={startLangEdit} title="Double-click to edit language">
        {block.language?.trim() || 'code'}
      </span>
    {/if}
  </div>
  <textarea
    bind:this={ta}
    class="ta code-ta"
    bind:value={block.content}
    oninput={() => queueMicrotask(() => autosize())}
    onfocus={onfocus}
    onkeydown={onkeydown}
    spellcheck="false"
    autocomplete="off"
    rows="1"
    aria-label="Code"
  ></textarea>
</div>

<style>
  .wrap {
    border-radius: 12px;
    border: 1px solid var(--border);
    background: color-mix(in srgb, #0d1117 88%, var(--bg) 12%);
    overflow: hidden;
    width: fit-content;
    max-width: min(92vw, 900px);
    transition: border-color 0.15s;
  }

  :global(.dark) .wrap {
    background: color-mix(in srgb, #0d1117 96%, var(--surface) 4%);
  }

  .wrap.selected {
    border-color: color-mix(in srgb, var(--accent-b) 55%, transparent);
  }

  .code-header {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 12px 6px;
    border-bottom: 1px solid color-mix(in srgb, var(--border) 40%, transparent);
    background: color-mix(in srgb, #0d1117 70%, transparent);
  }

  .dots {
    display: flex;
    align-items: center;
    gap: 5px;
    flex-shrink: 0;
  }

  .dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
  }

  .dot-r { background: #ff5f57; }
  .dot-y { background: #febc2e; }
  .dot-g { background: #28c840; }

  .lang-badge {
    font: 600 11px var(--mono);
    color: color-mix(in srgb, #cdd9e5 55%, transparent);
    letter-spacing: 0.04em;
    cursor: text;
    user-select: none;
  }

  .lang-badge:hover {
    color: #cdd9e5;
  }

  .lang-input {
    font: 600 11px var(--mono);
    background: transparent;
    border: none;
    border-bottom: 1px solid color-mix(in srgb, var(--accent-b) 55%, transparent);
    color: #cdd9e5;
    outline: none;
    width: 80px;
    padding: 0 2px;
  }

  .ta {
    display: block;
    box-sizing: border-box;
    resize: none;
    min-width: 200px;
    min-height: 48px;
    max-width: 860px;
    border: none;
    background: transparent;
    color: #cdd9e5;
    font: 500 13px/1.6 var(--mono);
    padding: 10px 14px;
    outline: none;
    white-space: pre;
    overflow: hidden;
    tab-size: 2;
    overflow-wrap: normal;
    word-break: normal;
  }
</style>
