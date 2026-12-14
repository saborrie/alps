import { html, css, LitElement, nothing, type TemplateResult } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { consume } from '@lit/context';
import { i18nContext, I18nStore } from '../../../frontend/src/store/i18n-store';
import { fetchWithTimeout } from '../../../frontend/src/utils/fetch-utils';
import { formatSize, renderIcon } from '../../../frontend/src/utils/ui';
import { motionStyles } from '../../../frontend/src/utils/motion';
import '../../../frontend/src/components/alps-icon-btn';
import '../../../frontend/src/components/alps-button';
import '../../../frontend/src/components/ui-modal';

interface Entry {
  name: string;
  path: string;
  isDir: boolean;
  size: number;
}

type Listing = { state: 'loading' } | { state: 'ready'; entries: Entry[] } | { state: 'error' };

/** The composer, as far as this button uses it. */
interface Composer {
  attachFiles(files: File[]): void;
}

/**
 * The composer's "Attach from Files" button and its picker: a tree of the
 * user's folder in which files are ticked, then fetched and handed to the
 * composer, which uploads them as attachments the usual way.
 */
@customElement('files-attach-button')
export class FilesAttachButton extends LitElement {
  @consume({ context: i18nContext })
  i18nStore!: I18nStore;

  @property({ attribute: false }) composer?: Composer;

  @state() private open = false;
  @state() private listings = new Map<string, Listing>();
  @state() private expanded = new Set<string>(['/']);
  @state() private picked = new Map<string, Entry>();
  @state() private fetching = false;
  @state() private error = '';

  private t(key: string, fallback: string) {
    const v = this.i18nStore?.t(key);
    return v && v !== key ? v : fallback;
  }

  private show() {
    this.open = true;
    this.picked = new Map();
    this.error = '';
    if (this.listings.get('/')?.state !== 'ready') void this.load('/');
  }

  private close() {
    if (this.fetching) return;
    this.open = false;
  }

  private async load(path: string) {
    this.listings = new Map(this.listings).set(path, { state: 'loading' });
    let next: Listing = { state: 'error' };
    try {
      const r = await fetchWithTimeout(`/files/list?path=${encodeURIComponent(path)}`);
      if (r.ok) next = { state: 'ready', entries: (await r.json()).entries as Entry[] };
    } catch (e) {
      console.error('files: listing failed', e);
    }
    this.listings = new Map(this.listings).set(path, next);
  }

  private toggleDir(dir: Entry) {
    const expanded = new Set(this.expanded);
    if (expanded.has(dir.path)) {
      expanded.delete(dir.path);
    } else {
      expanded.add(dir.path);
      const l = this.listings.get(dir.path);
      if (!l || l.state === 'error') void this.load(dir.path);
    }
    this.expanded = expanded;
  }

  private togglePick(file: Entry) {
    const picked = new Map(this.picked);
    if (picked.has(file.path)) picked.delete(file.path);
    else picked.set(file.path, file);
    this.picked = picked;
  }

  private async attach() {
    if (!this.composer || !this.picked.size) return;
    this.fetching = true;
    this.error = '';
    try {
      const files: File[] = [];
      for (const e of this.picked.values()) {
        const r = await fetchWithTimeout(`/files/content?path=${encodeURIComponent(e.path)}&download=1`, {}, 10 * 60 * 1000);
        if (!r.ok) throw new Error(`${e.name}: ${r.status}`);
        const blob = await r.blob();
        files.push(new File([blob], e.name, { type: blob.type || 'application/octet-stream' }));
      }
      this.composer.attachFiles(files);
      this.fetching = false;
      this.open = false;
    } catch (err) {
      console.error('files: attach failed', err);
      this.error = this.t('files.attachFailed', 'Could not fetch a file from the folder');
      this.fetching = false;
    }
  }

  private renderChildren(path: string, depth: number): TemplateResult | typeof nothing {
    const l = this.listings.get(path);
    if (!l || l.state === 'loading') {
      return html`<div class="row muted" style="--depth: ${depth}">${this.t('files.loading', 'Loading…')}</div>`;
    }
    if (l.state === 'error') {
      return html`<div class="row muted" style="--depth: ${depth}">${this.t('files.loadFailed', 'Could not load this folder')}</div>`;
    }
    return html`${l.entries.map((e) => {
      const isOpen = e.isDir && this.expanded.has(e.path);
      const isPicked = this.picked.has(e.path);
      return html`
        <div class="row ${isPicked ? 'picked' : ''}" style="--depth: ${depth}" title=${e.name}
             role=${e.isDir ? 'treeitem' : 'option'} aria-selected=${e.isDir ? nothing : String(isPicked)}
             @click=${() => (e.isDir ? this.toggleDir(e) : this.togglePick(e))}>
          <span class="twisty">${e.isDir ? renderIcon(isOpen ? 'caretDown' : 'caretRight') : isPicked ? renderIcon('check') : nothing}</span>
          <span class="icon">${renderIcon(e.isDir ? (isOpen ? 'folderOpen' : 'folder') : 'file')}</span>
          <span class="name">${e.name}</span>
          ${e.isDir ? nothing : html`<span class="size">${formatSize(e.size, this.i18nStore)}</span>`}
        </div>
        ${isOpen ? this.renderChildren(e.path, depth + 1) : nothing}
      `;
    })}`;
  }

  render() {
    const n = this.picked.size;
    return html`
      <alps-icon-btn icon="folder" title=${this.t('files.attachFromFiles', 'Attach from Files')} @click=${() => this.show()}></alps-icon-btn>
      ${this.open ? html`
        <ui-modal .heading=${this.t('files.attachFromFiles', 'Attach from Files')} width="560px"
                  .dismissible=${!this.fetching} @cancel=${() => this.close()}>
          <div class="tree" role="tree">${this.renderChildren('/', 0)}</div>
          ${this.error ? html`<p class="error-text">${this.error}</p>` : nothing}
          <div slot="actions" class="actions">
            <alps-button variant="text" ?disabled=${this.fetching} @click=${() => this.close()}>${this.t('general.cancel', 'Cancel')}</alps-button>
            <alps-button variant="normal" ?disabled=${!n || this.fetching} @click=${() => void this.attach()}>
              ${this.fetching ? this.t('files.fetching', 'Fetching…') : `${this.t('files.attach', 'Attach')}${n ? ` (${n})` : ''}`}
            </alps-button>
          </div>
        </ui-modal>
      ` : nothing}
    `;
  }

  static styles = [motionStyles, css`
    :host { display: contents; }
    .tree {
      height: min(50vh, 420px);
      overflow: auto;
      border: 1px solid var(--border-color, #e5e7eb);
      border-radius: var(--radius-sm, 4px);
      font-size: 13px;
      padding-block: 4px;
      user-select: none;
    }
    .row {
      display: flex;
      align-items: center;
      gap: 4px;
      height: 24px;
      padding-inline: calc(6px + var(--depth, 0) * 14px) 8px;
      cursor: pointer;
      white-space: nowrap;
    }
    .row:hover { background: var(--hover-color, rgba(0, 0, 0, 0.05)); }
    .row.picked { background: color-mix(in srgb, var(--accent-color, #005a9e) 14%, transparent); }
    .row.muted { color: var(--text-muted); cursor: default; }
    .twisty, .icon {
      display: inline-flex;
      width: 16px;
      height: 16px;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      color: var(--text-secondary);
    }
    .twisty svg { width: 12px; height: 12px; }
    .icon svg { width: 16px; height: 16px; }
    .name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    .size { color: var(--text-muted); font-size: 12px; }
    .error-text { color: var(--warning, #b45309); margin: 8px 0 0; }
    .actions { display: flex; gap: 8px; justify-content: flex-end; }
  `];
}
