import { html, css, LitElement, nothing, type TemplateResult } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { consume } from '@lit/context';
import { i18nContext, I18nStore } from '../../../frontend/src/store/i18n-store';
import { settingsContext, SettingsStore } from '../../../frontend/src/store/settings-store';
import { fetchWithTimeout } from '../../../frontend/src/utils/fetch-utils';
import { renderIcon } from '../../../frontend/src/utils/ui';
import { endBoot, isBooting } from '../../../frontend/src/utils/boot-splash';
import { announcePageReady } from '../../../frontend/src/utils/page-ready';
import '../../../frontend/src/components/app-header';

/** One row of a folder listing, as GET /files/list answers it. */
interface Entry {
  name: string;
  path: string;
  isDir: boolean;
  size: number;
  modTime: string;
  type?: string;
}

/** A folder's children: not read yet, being read, read, or failed. */
type Listing = { state: 'loading' } | { state: 'ready'; entries: Entry[] } | { state: 'error' };

const contentUrl = (path: string, download = false) =>
  `/files/content?path=${encodeURIComponent(path)}${download ? '&download=1' : ''}`;

const ext = (name: string) => name.slice(name.lastIndexOf('.') + 1).toLowerCase();

const IMAGE = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp']);
const FRAME = new Set(['pdf', 'txt', 'log', 'csv', 'md', 'markdown']);
const MEDIA = new Set(['mp3', 'ogg', 'mp4', 'webm']);

/** The sprite icon for a file, by its extension. */
function fileIcon(name: string): string {
  const e = ext(name);
  if (IMAGE.has(e) || e === 'svg' || e === 'heic') return 'image';
  if (e === 'pdf') return 'filePdf';
  if (['doc', 'docx', 'odt', 'rtf'].includes(e)) return 'fileDoc';
  if (['xls', 'xlsx', 'ods', 'csv'].includes(e)) return 'fileXls';
  if (['ppt', 'pptx', 'odp'].includes(e)) return 'filePpt';
  if (['zip', '7z', 'gz', 'tar', 'rar'].includes(e)) return 'fileArchive';
  if (['mp3', 'ogg', 'wav', 'm4a'].includes(e)) return 'fileAudio';
  if (['mp4', 'webm', 'mov', 'avi'].includes(e)) return 'fileVideo';
  if (['txt', 'md', 'markdown', 'log'].includes(e)) return 'fileText';
  return 'file';
}

function formatSize(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

/**
 * The Files tab: a dense folder tree on the left, the open file on the right,
 * as an editor's explorer. Clicking a folder only opens or closes it; only a
 * file replaces what the right side shows.
 */
@customElement('files-page')
export class FilesPage extends LitElement {
  @consume({ context: i18nContext })
  i18nStore!: I18nStore;

  @consume({ context: settingsContext })
  settingsStore!: SettingsStore;

  /** See ReadyingPage (`utils/page-ready`). */
  pageReady = false;

  @state() private listings = new Map<string, Listing>();
  @state() private expanded = new Set<string>(['/']);
  @state() private openFile: Entry | null = null;
  @state() private focused = '';

  get username() {
    return this.settingsStore?.getState().loginUsername || '';
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.listings.has('/')) void this.load('/');
  }

  private t(key: string, fallback: string) {
    const v = this.i18nStore?.t(key);
    return v && v !== key ? v : fallback;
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
    if (path === '/' && !this.pageReady) {
      this.pageReady = true;
      announcePageReady(this);
      if (isBooting()) endBoot();
    }
  }

  private toggle(dir: Entry) {
    const expanded = new Set(this.expanded);
    if (expanded.has(dir.path)) {
      expanded.delete(dir.path);
    } else {
      expanded.add(dir.path);
      const l = this.listings.get(dir.path);
      if (!l || l.state === 'error') void this.load(dir.path);
    }
    this.expanded = expanded;
    this.focused = dir.path;
  }

  private open(file: Entry) {
    this.openFile = file;
    this.focused = file.path;
  }

  private renderChildren(path: string, depth: number): TemplateResult | typeof nothing {
    const l = this.listings.get(path);
    const pad = `padding-inline-start: ${8 + depth * 12}px`;
    if (!l || l.state === 'loading') {
      return html`<div class="row muted" style=${pad}>${this.t('files.loading', 'Loading…')}</div>`;
    }
    if (l.state === 'error') {
      return html`<div class="row error" style=${pad}>${this.t('files.loadFailed', 'Could not load this folder')}</div>`;
    }
    if (!l.entries.length) {
      return depth === 0 ? html`<div class="row muted" style=${pad}>${this.t('files.empty', 'Empty folder')}</div>` : nothing;
    }
    return html`${l.entries.map((e) => this.renderEntry(e, depth))}`;
  }

  private renderEntry(e: Entry, depth: number): TemplateResult {
    const open = e.isDir && this.expanded.has(e.path);
    const classes = ['row', e.path === this.focused ? 'focused' : '', this.openFile?.path === e.path ? 'active' : ''].join(' ');
    return html`
      <div
        class=${classes}
        role="treeitem"
        aria-expanded=${e.isDir ? String(open) : nothing}
        title=${e.name}
        style="padding-inline-start: ${8 + depth * 12}px"
        @click=${() => (e.isDir ? this.toggle(e) : this.open(e))}
      >
        <span class="twisty">${e.isDir ? renderIcon(open ? 'caretDown' : 'caretRight') : nothing}</span>
        <span class="icon">${renderIcon(e.isDir ? (open ? 'folderOpen' : 'folder') : fileIcon(e.name))}</span>
        <span class="name">${e.name}</span>
      </div>
      ${open ? this.renderChildren(e.path, depth + 1) : nothing}
    `;
  }

  private renderViewer(): TemplateResult {
    const f = this.openFile;
    if (!f) {
      return html`<div class="placeholder">${this.t('files.selectFile', 'Select a file to view it here')}</div>`;
    }
    const e = ext(f.name);
    let body: TemplateResult;
    if (IMAGE.has(e)) {
      body = html`<div class="image-wrap"><img src=${contentUrl(f.path)} alt=${f.name} /></div>`;
    } else if (FRAME.has(e)) {
      // A sandboxed frame cannot show a PDF; text keeps the sandbox.
      body = e === 'pdf'
        ? html`<iframe src=${contentUrl(f.path)} title=${f.name}></iframe>`
        : html`<iframe src=${contentUrl(f.path)} title=${f.name} sandbox="allow-downloads"></iframe>`;
    } else if (MEDIA.has(e)) {
      body = e === 'mp3' || e === 'ogg'
        ? html`<div class="image-wrap"><audio controls src=${contentUrl(f.path)}></audio></div>`
        : html`<div class="image-wrap"><video controls src=${contentUrl(f.path)}></video></div>`;
    } else {
      body = html`<div class="placeholder">
        <span class="big-icon">${renderIcon(fileIcon(f.name))}</span>
        <div>${this.t('files.noPreview', 'No preview for this kind of file')}</div>
      </div>`;
    }
    return html`
      <div class="viewer-bar">
        <span class="icon">${renderIcon(fileIcon(f.name))}</span>
        <span class="viewer-path" title=${f.path}>${f.path.slice(1).split('/').join(' › ')}</span>
        <span class="muted">${formatSize(f.size)}</span>
        <a class="download" href=${contentUrl(f.path, true)} download=${f.name}>
          ${renderIcon('downloadSimple')}<span>${this.t('files.download', 'Download')}</span>
        </a>
      </div>
      ${body}
    `;
  }

  render() {
    return html`
      <app-header currentTab="files" .username=${this.username}></app-header>
      <div class="layout">
        <nav class="tree" role="tree" aria-label=${this.t('navigation.files', 'Files')}>
          <div class="tree-heading">${this.t('files.teamFolder', 'Team folder')}</div>
          ${this.renderChildren('/', 0)}
        </nav>
        <main class="viewer">${this.renderViewer()}</main>
      </div>
    `;
  }

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      height: 100vh;
      width: 100vw;
      overflow: clip;
      background: var(--bg-primary, #fff);
      color: var(--text-primary);
    }
    .layout {
      display: flex;
      flex: 1;
      min-height: 0;
    }
    .tree {
      width: 300px;
      flex-shrink: 0;
      overflow: auto;
      border-inline-end: var(--pane-border-width, 1px) solid var(--border-color, #e5e7eb);
      background: var(--pane-bg, var(--bg-primary, #fff));
      font-size: 13px;
      padding-block: 4px;
      user-select: none;
    }
    .tree-heading {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--text-muted);
      padding: 6px 12px 4px;
    }
    .row {
      display: flex;
      align-items: center;
      gap: 4px;
      height: 22px;
      padding-inline-end: 8px;
      cursor: pointer;
      white-space: nowrap;
    }
    .row:hover {
      background: var(--hover-color, rgba(0, 0, 0, 0.05));
    }
    .row.active {
      background: color-mix(in srgb, var(--accent-color, #005a9e) 14%, transparent);
    }
    .row.focused {
      outline: 1px solid color-mix(in srgb, var(--accent-color, #005a9e) 50%, transparent);
      outline-offset: -1px;
    }
    .row.muted, .muted {
      color: var(--text-muted);
      cursor: default;
    }
    .row.error {
      color: var(--warning, #b45309);
      cursor: default;
    }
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
    .name {
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .viewer {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }
    .viewer-bar {
      display: flex;
      align-items: center;
      gap: 8px;
      height: 36px;
      padding-inline: 12px;
      border-bottom: 1px solid var(--border-color, #e5e7eb);
      font-size: 13px;
    }
    .viewer-path {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .download {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      color: var(--accent-color, #005a9e);
      text-decoration: none;
    }
    .download svg { width: 16px; height: 16px; }
    iframe {
      flex: 1;
      border: 0;
      width: 100%;
      background: #fff;
    }
    .image-wrap {
      flex: 1;
      overflow: auto;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .image-wrap img, .image-wrap video {
      max-width: 100%;
      max-height: 100%;
    }
    .placeholder {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 12px;
      align-items: center;
      justify-content: center;
      color: var(--text-muted);
    }
    .big-icon svg { width: 48px; height: 48px; }
  `;
}
