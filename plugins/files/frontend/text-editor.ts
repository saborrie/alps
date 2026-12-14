import { css, LitElement, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { EditorState, type Extension } from '@codemirror/state';
import {
  EditorView, keymap, drawSelection, highlightActiveLine, highlightSpecialChars, placeholder as cmPlaceholder,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { syntaxHighlighting, defaultHighlightStyle, HighlightStyle } from '@codemirror/language';
import { searchKeymap, highlightSelectionMatches } from '@codemirror/search';
import { markdown } from '@codemirror/lang-markdown';
import { tags } from '@lezer/highlight';

/** Markdown's own marks, quieter than code highlighting: prose stays prose. */
const proseHighlight = HighlightStyle.define([
  { tag: tags.heading1, fontWeight: '700', fontSize: '1.25em' },
  { tag: tags.heading2, fontWeight: '700', fontSize: '1.12em' },
  { tag: [tags.heading3, tags.heading4, tags.heading5, tags.heading6], fontWeight: '700' },
  { tag: tags.strong, fontWeight: '700' },
  { tag: tags.emphasis, fontStyle: 'italic' },
  { tag: tags.strikethrough, textDecoration: 'line-through' },
  { tag: [tags.link, tags.url], color: 'var(--accent-color, #005a9e)' },
  { tag: tags.monospace, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' },
  { tag: [tags.processingInstruction, tags.meta, tags.contentSeparator], color: 'var(--text-muted, #6b7280)' },
  { tag: tags.quote, color: 'var(--text-secondary, #4b5563)' },
]);

/**
 * A plain-text editor for the Files tab (CodeMirror): Markdown gets its
 * marks shown, other text is edited as is. Lines wrap, as prose does.
 * Fires `change` when the text first differs and on every edit after, and
 * `save` on Ctrl+S / ⌘S.
 */
@customElement('files-text-editor')
export class FilesTextEditor extends LitElement {
  @property({ type: String }) value = '';
  @property({ type: String }) language: 'markdown' | 'text' = 'text';
  @property({ type: String }) placeholder = '';
  /** Shown in a monospace face: code and data rather than prose. */
  @property({ type: Boolean, reflect: true }) mono = false;

  private view: EditorView | null = null;

  /** The text as it is now. */
  getValue(): string {
    return this.view?.state.doc.toString() ?? this.value;
  }

  /** Replaces the text and its undo history, as when a file is reopened. */
  reset(text: string) {
    this.value = text;
    this.view?.setState(this.makeState(text));
  }

  focus() {
    this.view?.focus();
  }

  private makeState(doc: string): EditorState {
    const ext: Extension[] = [
      highlightSpecialChars(),
      history(),
      drawSelection(),
      highlightActiveLine(),
      highlightSelectionMatches(),
      EditorView.lineWrapping,
      EditorState.tabSize.of(4),
      keymap.of([
        { key: 'Mod-s', preventDefault: true, run: () => { this.dispatchEvent(new CustomEvent('save')); return true; } },
        ...defaultKeymap, ...historyKeymap, ...searchKeymap, indentWithTab,
      ]),
      EditorView.updateListener.of((u) => {
        if (u.docChanged) this.dispatchEvent(new CustomEvent('change'));
      }),
      EditorView.contentAttributes.of({ spellcheck: 'true', autocorrect: 'on', autocapitalize: 'sentences' }),
    ];
    // CodeMirror's own theme outranks the element's stylesheet, so the face is set through it.
    ext.push(EditorView.theme({
      // The caret and the active line show where typing goes, as in any editor;
      // a box around the whole text would only frame the page.
      '&.cm-focused': { outline: 'none' },
      // A caret that shows on either theme: the accent, two pixels wide.
      '.cm-cursor, .cm-dropCursor': { borderLeft: '2px solid var(--accent-color, #1d4ed8)', marginLeft: '-1px' },
      '.cm-content': { caretColor: 'var(--accent-color, #1d4ed8)' },
      '.cm-scroller': this.mono
        ? { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '13px', lineHeight: '1.5' }
        : { fontFamily: 'Inter, system-ui, sans-serif', fontSize: '15px', lineHeight: '1.6' },
    }));
    if (this.placeholder) ext.push(cmPlaceholder(this.placeholder));
    if (this.language === 'markdown') {
      ext.push(markdown(), syntaxHighlighting(proseHighlight), syntaxHighlighting(defaultHighlightStyle, { fallback: true }));
    }
    return EditorState.create({ doc, extensions: ext });
  }

  firstUpdated() {
    this.view = new EditorView({
      state: this.makeState(this.value),
      parent: this.renderRoot as ShadowRoot,
      root: this.shadowRoot!,
    });
  }

  updated(changed: PropertyValues) {
    if (this.view && (changed.has('language') || changed.has('placeholder') || changed.has('mono'))) {
      this.view.setState(this.makeState(this.getValue()));
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.view?.destroy();
    this.view = null;
  }

  // The editor renders itself into the shadow root; Lit draws nothing.
  render() {
    return null;
  }

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      min-height: 0;
      min-width: 0;
      background: var(--bg-primary, #fff);
      color: var(--text-primary, #111827);
    }
    .cm-editor { flex: 1; min-height: 0; }
    .cm-scroller { padding-block: 12px 48px; }
    .cm-content { max-width: 80ch; margin-inline: auto; padding-inline: 20px; caret-color: var(--text-primary, #111827); }
    :host([mono]) .cm-content { max-width: none; margin-inline: 0; }
    .cm-line { padding: 0; }
    .cm-activeLine { background: color-mix(in srgb, var(--text-primary, #111827) 4%, transparent); }
    .cm-selectionBackground, .cm-focused .cm-selectionBackground, ::selection {
      background: color-mix(in srgb, var(--accent-color, #005a9e) 25%, transparent) !important;
    }
    .cm-placeholder { color: var(--text-muted, #6b7280); }
    .cm-panels { background: var(--bg-secondary, #f3f4f6); color: inherit; border-color: var(--border-color, #e5e7eb); }
    .cm-searchMatch { background: color-mix(in srgb, #f59e0b 35%, transparent); }
    .cm-selectionMatch { background: color-mix(in srgb, var(--accent-color, #005a9e) 12%, transparent); }
  `;
}
