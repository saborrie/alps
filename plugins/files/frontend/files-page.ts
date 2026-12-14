import { html, css, LitElement, nothing, type TemplateResult } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { consume } from '@lit/context';
import { i18nContext, I18nStore } from '../../../frontend/src/store/i18n-store';
import { settingsContext, SettingsStore } from '../../../frontend/src/store/settings-store';
import { fetchWithTimeout } from '../../../frontend/src/utils/fetch-utils';
import { formatSize, renderIcon } from '../../../frontend/src/utils/ui';
import { motionStyles } from '../../../frontend/src/utils/motion';
import { endBoot, isBooting } from '../../../frontend/src/utils/boot-splash';
import { announcePageReady } from '../../../frontend/src/utils/page-ready';
import { isSettingsHash } from '../../../frontend/src/utils/routes';
import '../../../frontend/src/components/app-header';
import '../../../frontend/src/components/alps-icon-btn';
import '../../../frontend/src/components/ui-prompt';
import '../../../frontend/src/components/ui-confirm';
import '../../../frontend/src/components/ui-modal';
import '../../../frontend/src/components/alps-button';
import { PREVIEW_SANDBOX, docxDocument, markdownDocument, type PreviewTheme } from './file-preview';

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
const MARKDOWN = new Set(['md', 'markdown']);
const TEXT = new Set(['txt', 'log', 'csv', 'tsv', 'json', 'xml', 'yml', 'yaml', 'ini', 'conf', 'toml', 'html', 'htm', 'css', 'js', 'ts', 'py', 'sh', 'eml', 'vcf', 'ics']);
const DOCX = new Set(['docx']);
/** Bigger than this, a text or Word file is offered as a download instead. */
const PREVIEW_MAX = { text: 4 << 20, docx: 30 << 20 };

/** The Office application that opens a file, by extension, as the server's officeApps. */
const OFFICE: Record<string, 'Word' | 'Excel' | 'PowerPoint'> = {
  doc: 'Word', docx: 'Word', docm: 'Word', dot: 'Word', dotx: 'Word', rtf: 'Word', odt: 'Word',
  xls: 'Excel', xlsx: 'Excel', xlsm: 'Excel', xlt: 'Excel', xltx: 'Excel', ods: 'Excel',
  ppt: 'PowerPoint', pptx: 'PowerPoint', pptm: 'PowerPoint', pps: 'PowerPoint', ppsx: 'PowerPoint', odp: 'PowerPoint',
};

/** Where a drag of the tree's own rows carries the dragged path. */
const ROW_DRAG = 'application/x-alps-files-path';

/** Whether path is at or below dir. */
const within = (path: string, dir: string) => path === dir || path.startsWith(dir + '/');
/** path with its leading `from` swapped for `to`, for what a move took along. */
const moved = (path: string, from: string, to: string) => (within(path, from) ? to + path.slice(from.length) : path);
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
  if (TEXT.has(e)) return 'fileCode';
  return 'file';
}


/** The tree's width limits, and where the width and open folders are kept. */
const TREE_MIN = 180;
const TREE_MAX = 640;
const widthKey = (user: string) => `alps_files_tree_width_${user}`;
const expandedKey = (user: string) => `alps_files_expanded_${user}`;

/** `#/files/<path>`, each segment encoded; `#/files` when no file is open. */
const FILES_ROUTE = /^#\/files(?:\/(.*))?$/;
const hashFor = (path: string) =>
  '#/files' + (path === '/' ? '' : path.split('/').map(encodeURIComponent).join('/'));
function pathFromHash(hash: string): string | null {
  const m = FILES_ROUTE.exec(hash);
  if (!m) return null;
  if (!m[1]) return '/';
  try {
    return '/' + m[1].split('/').filter(Boolean).map(decodeURIComponent).join('/');
  } catch {
    return '/';
  }
}
const parentOf = (path: string) => path.slice(0, path.lastIndexOf('/')) || '/';

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}
function writeStored(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the setting just isn't kept */
  }
}

/**
 * The Files tab: a dense folder tree on the left, the open file on the right,
 * as an editor's explorer. Clicking a folder only opens or closes it; only a
 * file replaces what the right side shows. On a phone the two are levels, as
 * in Messages: the tree, then the file with a back arrow.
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
  @state() private treeWidth = 300;
  @state() private dragging = false;
  @state() private isMobile = window.innerWidth <= 768;
  /** The folder a New folder prompt is open for. */
  @state() private newFolderIn: string | null = null;
  @state() private newFolderError = '';
  /** An upload that met a name already taken, waiting on Replace or Cancel. */
  @state() private replaceAsk: { dir: string; files: File[]; name: string } | null = null;
  /** A line under the tree: what an upload or a new folder did. */
  @state() private status: { text: string; error?: boolean } | null = null;
  /** The folder a drag is over, lit as the drop's target. */
  @state() private dropTarget: string | null = null;
  @state() private uploading = false;
  /** The row menu: for which entry, and where (fixed, in px). */
  @state() private menu: { entry: Entry; x: number; y: number } | null = null;
  @state() private renameOf: Entry | null = null;
  @state() private renameError = '';
  /** Move to…: what moves, and the folder picked for it. */
  @state() private moveOf: Entry | null = null;
  @state() private moveTo = '/';
  @state() private moveOpen = new Set<string>(['/']);
  @state() private moveError = '';
  @state() private deleteOf: Entry | null = null;
  @state() private busy = false;
  /** A row of the tree being dragged, to drop on a folder. */
  @state() private draggingPath: string | null = null;
  /** The open file's preview, when one is built here rather than by the browser. */
  @state() private preview:
    | { path: string; kind: 'text' | 'markdown' | 'docx'; state: 'loading' | 'error' | 'big' }
    | { path: string; kind: 'text' | 'markdown' | 'docx'; state: 'ready'; text?: string; srcdoc?: string; etag: string }
    | null = null;
  /** The file being edited: the version it was opened at, and whether it has changed since. */
  @state() private editing: {
    path: string; kind: 'text' | 'markdown'; etag: string; original: string; dirty: boolean; saving: boolean;
  } | null = null;
  /** Markdown's preview beside the editor (on a phone, instead of it). */
  @state() private editPreview = false;
  @state() private editPreviewDoc = '';
  /** A save refused because someone else saved first. */
  @state() private conflictAsk = false;
  /** Leaving the editor with changes not saved: what to do if they are dropped. */
  @state() private discardAsk: (() => void) | null = null;
  /** The user has no folder: neither a default nor one of their own. */
  @state() private notConfigured = false;

  /** Whose width and open folders were read in; see restoreFor. */
  private restoredFor = '';
  /** Whether the open file's address was pushed by this page, so Back can pop it. */
  private pushedFile = false;

  get username() {
    return this.settingsStore?.getState().loginUsername || '';
  }

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener('hashchange', this.onHashChange);
    window.addEventListener('resize', this.onResize);
    window.addEventListener('pointerdown', this.onOutsidePointer, true);
    window.addEventListener('beforeunload', this.onBeforeUnload);
    window.addEventListener('keydown', this.onSaveKey);
    this.restoreFor(this.username);
    if (!this.listings.has('/')) void this.load('/');
    void this.onHashChange();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener('hashchange', this.onHashChange);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pointerdown', this.onOutsidePointer, true);
    window.removeEventListener('beforeunload', this.onBeforeUnload);
    window.removeEventListener('keydown', this.onSaveKey);
  }

  /** Ctrl+S / ⌘S saves wherever the focus is while a file is being edited. */
  private onSaveKey = (ev: KeyboardEvent) => {
    if (!this.editing || !(ev.ctrlKey || ev.metaKey) || ev.altKey || ev.key.toLowerCase() !== 's') return;
    ev.preventDefault();
    void this.save();
  };

  private onBeforeUnload = (ev: BeforeUnloadEvent) => {
    if (this.editing?.dirty) ev.preventDefault();
  };

  private onOutsidePointer = (ev: PointerEvent) => {
    if (!this.menu) return;
    const menu = this.renderRoot.querySelector('.menu');
    if (menu && ev.composedPath().includes(menu)) return;
    this.menu = null;
  };

  private restoreFor(user: string) {
    if (!user || user === this.restoredFor) return;
    this.restoredFor = user;
    this.treeWidth = Math.min(TREE_MAX, Math.max(TREE_MIN, readStored(widthKey(user), 300)));
    const open = readStored<string[]>(expandedKey(user), []);
    this.expanded = new Set(['/', ...open]);
    for (const p of open) if (!this.listings.has(p)) void this.load(p);
  }

  private saveExpanded() {
    if (this.username) writeStored(expandedKey(this.username), [...this.expanded].filter((p) => p !== '/'));
  }

  private onResize = () => {
    this.isMobile = window.innerWidth <= 768;
  };

  private t(key: string, fallback: string) {
    const v = this.i18nStore?.t(key);
    return v && v !== key ? v : fallback;
  }

  private async load(path: string): Promise<Listing> {
    this.listings = new Map(this.listings).set(path, { state: 'loading' });
    let next: Listing = { state: 'error' };
    try {
      const r = await fetchWithTimeout(`/files/list?path=${encodeURIComponent(path)}`);
      if (r.ok) next = { state: 'ready', entries: (await r.json()).entries as Entry[] };
      if (r.status === 404 && path === '/') {
        const body = await r.json().catch(() => ({}));
        this.notConfigured = body?.error === 'files_not_configured';
      } else if (path === '/') {
        this.notConfigured = false;
      }
      if (r.status === 404 && path !== '/') {
        // A remembered folder that has gone: forget it instead of showing an error.
        const listings = new Map(this.listings);
        listings.delete(path);
        this.listings = listings;
        const expanded = new Set(this.expanded);
        expanded.delete(path);
        this.expanded = expanded;
        this.saveExpanded();
        return next;
      }
    } catch (e) {
      console.error('files: listing failed', e);
    }
    this.listings = new Map(this.listings).set(path, next);
    if (path === '/' && !this.pageReady) {
      this.pageReady = true;
      announcePageReady(this);
      if (isBooting()) endBoot();
    }
    return next;
  }

  /** A folder's listing, read now if it was never read or failed. */
  private async listing(path: string): Promise<Listing> {
    const l = this.listings.get(path);
    if (l && l.state === 'ready') return l;
    return this.load(path);
  }

  // ---- the address: #/files/<path of the open file> ----

  private onHashChange = async () => {
    const hash = window.location.hash;
    if (isSettingsHash(hash)) return;
    const path = pathFromHash(hash);
    if (path === null) return; // another page's address
    if (this.editing && this.editing.path !== path) {
      if (this.editing.dirty) {
        // Stay on the file being edited until the changes are dealt with.
        const target = window.location.hash;
        history.replaceState(history.state, '', hashFor(this.editing.path));
        this.discardAsk = () => { window.location.hash = target; };
        return;
      }
      this.editing = null;
    }
    if (path === '/') {
      this.openFile = null;
      this.pushedFile = false;
      return;
    }
    if (this.openFile?.path === path) return;
    // Open every folder above the file, then find the file in its folder.
    const expanded = new Set(this.expanded);
    let dir = parentOf(path);
    const chain: string[] = [];
    while (dir !== '/') {
      chain.unshift(dir);
      dir = parentOf(dir);
    }
    chain.forEach((d) => expanded.add(d));
    this.expanded = expanded;
    this.saveExpanded();
    for (const d of ['/', ...chain]) await this.listing(d);
    const l = this.listings.get(parentOf(path));
    const entry = l?.state === 'ready' ? l.entries.find((e) => e.path === path && !e.isDir) : undefined;
    if (pathFromHash(window.location.hash) !== path) return; // moved on meanwhile
    this.openFile = entry ?? null;
    if (entry) void this.loadPreview(entry);
    if (entry) {
      this.focused = entry.path;
      await this.updateComplete;
      this.focusedRow()?.scrollIntoView({ block: 'nearest' });
    }
  };

  private open(file: Entry) {
    this.focused = file.path;
    if (this.openFile?.path === file.path) return;
    if (this.editing?.dirty) {
      this.discardAsk = () => this.open(file);
      return;
    }
    this.editing = null;
    this.openFile = file;
    void this.loadPreview(file);
    // Desktop swaps the file in place; a phone moves to it, so Back returns.
    if (this.isMobile || !this.pushedFile) {
      window.location.hash = hashFor(file.path);
      this.pushedFile = true;
    } else {
      history.replaceState(history.state, '', hashFor(file.path));
    }
  }

  private back() {
    if (this.editing?.dirty) {
      this.discardAsk = () => this.back();
      return;
    }
    this.editing = null;
    if (this.pushedFile) {
      history.back();
    } else {
      window.location.hash = '#/files';
    }
  }

  // ---- the tree ----

  private toggle(dir: Entry, force?: boolean) {
    const expanded = new Set(this.expanded);
    const willOpen = force ?? !expanded.has(dir.path);
    if (!willOpen) {
      expanded.delete(dir.path);
    } else {
      expanded.add(dir.path);
      const l = this.listings.get(dir.path);
      if (!l || l.state === 'error') void this.load(dir.path);
    }
    this.expanded = expanded;
    this.focused = dir.path;
    this.saveExpanded();
  }

  /** The rows on screen, top to bottom, with each one's parent folder. */
  private visibleRows(): { entry: Entry; parent: string }[] {
    const out: { entry: Entry; parent: string }[] = [];
    const walk = (path: string) => {
      const l = this.listings.get(path);
      if (l?.state !== 'ready') return;
      for (const e of l.entries) {
        out.push({ entry: e, parent: path });
        if (e.isDir && this.expanded.has(e.path)) walk(e.path);
      }
    };
    walk('/');
    return out;
  }

  private focusedRow(): HTMLElement | null {
    return this.renderRoot.querySelector('.row.focused');
  }

  private onTreeKey(ev: KeyboardEvent) {
    const rows = this.visibleRows();
    if (!rows.length) return;
    let i = rows.findIndex((r) => r.entry.path === this.focused);
    const cur = i >= 0 ? rows[i] : null;
    const go = (j: number) => {
      const r = rows[Math.max(0, Math.min(rows.length - 1, j))];
      this.focused = r.entry.path;
    };
    switch (ev.key) {
      case 'ArrowDown': go(i + 1); break;
      case 'ArrowUp': go(i < 0 ? 0 : i - 1); break;
      case 'Home': go(0); break;
      case 'End': go(rows.length - 1); break;
      case 'ArrowRight':
        if (!cur) { go(0); break; }
        if (cur.entry.isDir && !this.expanded.has(cur.entry.path)) this.toggle(cur.entry, true);
        else if (cur.entry.isDir && rows[i + 1]?.parent === cur.entry.path) go(i + 1);
        break;
      case 'ArrowLeft':
        if (!cur) break;
        if (cur.entry.isDir && this.expanded.has(cur.entry.path)) this.toggle(cur.entry, false);
        else if (cur.parent !== '/') this.focused = cur.parent;
        break;
      case 'F2':
        if (cur) this.askRename(cur.entry);
        break;
      case 'Delete':
        if (cur) this.deleteOf = cur.entry;
        break;
      case 'ContextMenu':
        if (cur) this.openMenuAtRow(cur.entry);
        break;
      case 'F10':
        if (!ev.shiftKey || !cur) return;
        this.openMenuAtRow(cur.entry);
        break;
      case 'Enter':
      case ' ':
        if (!cur) break;
        if (cur.entry.isDir) this.toggle(cur.entry);
        else this.open(cur.entry);
        break;
      default:
        return;
    }
    ev.preventDefault();
    void this.updateComplete.then(() => this.focusedRow()?.scrollIntoView({ block: 'nearest' }));
  }

  // ---- upload and new folder ----

  /** Where an upload or a new folder goes: the focused folder, or the focused file's folder. */
  private targetDir(): string {
    const rows = this.visibleRows();
    const r = rows.find((x) => x.entry.path === this.focused);
    if (!r) return '/';
    return r.entry.isDir ? r.entry.path : r.parent;
  }

  private dirLabel(dir: string) {
    return dir === '/' ? this.t('files.teamFolder', 'Team folder') : dir.slice(dir.lastIndexOf('/') + 1);
  }

  /** Shows a folder's fresh contents, opened. */
  private async refresh(dir: string) {
    if (dir !== '/') {
      this.expanded = new Set(this.expanded).add(dir);
      this.saveExpanded();
    }
    await this.load(dir);
  }

  private pickFiles() {
    const input = this.renderRoot.querySelector<HTMLInputElement>('input.picker');
    if (!input) return;
    input.dataset.dir = this.targetDir();
    input.value = '';
    input.click();
  }

  private onPicked(ev: Event) {
    const input = ev.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    if (files.length) void this.upload(input.dataset.dir || '/', files);
  }

  private async upload(dir: string, files: File[], overwrite = false) {
    this.replaceAsk = null;
    this.uploading = true;
    const n = files.length;
    this.status = { text: this.t('files.uploading', 'Uploading…') + ` ${n === 1 ? files[0].name : n + ' files'}` };
    const body = new FormData();
    for (const f of files) body.append('file', f, f.name);
    try {
      const r = await fetchWithTimeout(
        `/files/upload?path=${encodeURIComponent(dir)}${overwrite ? '&overwrite=1' : ''}`,
        { method: 'POST', body },
        30 * 60 * 1000,
      );
      if (r.status === 409) {
        const { name } = await r.json();
        this.status = null;
        this.replaceAsk = { dir, files, name };
        await this.refresh(dir); // files before the clash were saved
        return;
      }
      if (!r.ok) {
        const msg = (await r.json().catch(() => ({})))?.error;
        this.status = { text: `${this.t('files.uploadFailed', 'Upload failed')}${msg ? ': ' + msg : ''}`, error: true };
        return;
      }
      await this.refresh(dir);
      this.status = { text: `${this.t('files.uploaded', 'Uploaded to')} ${this.dirLabel(dir)}: ${n === 1 ? files[0].name : n + ' files'}` };
    } catch (e) {
      console.error('files: upload failed', e);
      this.status = { text: this.t('files.uploadFailed', 'Upload failed'), error: true };
    } finally {
      this.uploading = false;
    }
  }

  private async createFolder(name: string) {
    const dir = this.newFolderIn ?? '/';
    this.newFolderError = '';
    const r = await fetchWithTimeout('/files/folder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: dir, name: name.trim() }),
    }).catch(() => null);
    if (!r || !r.ok) {
      this.newFolderError = r?.status === 409
        ? this.t('files.folderExists', 'Something with that name is already there')
        : r?.status === 400
          ? this.t('files.badName', 'That name cannot be used')
          : this.t('files.folderFailed', 'Could not create the folder');
      return;
    }
    const made = (await r.json()) as Entry;
    this.newFolderIn = null;
    await this.refresh(dir);
    this.focused = made.path;
    this.status = { text: `${this.t('files.folderCreated', 'Created folder')} ${made.name}` };
  }

  // Dropping files: a folder row takes them, a file row gives them to its folder,
  // the space below the rows gives them to the team folder.
  // A row of the tree dragged onto a folder moves there.
  private dropDirFor(ev: DragEvent): string | null {
    const types = Array.from(ev.dataTransfer?.types ?? []);
    const row = types.includes(ROW_DRAG) && this.draggingPath;
    if (!row && !types.includes('Files')) return null;
    const rowEl = (ev.composedPath() as HTMLElement[]).find((el) => el instanceof HTMLElement && el.dataset?.path !== undefined);
    const dir = !rowEl ? '/' : rowEl.dataset.dir === 'true' ? rowEl.dataset.path! : parentOf(rowEl.dataset.path!);
    // Not into itself, nor where it already is.
    if (row && (within(dir, this.draggingPath!) || parentOf(this.draggingPath!) === dir)) return null;
    return dir;
  }

  private onDragOver(ev: DragEvent) {
    const dir = this.dropDirFor(ev);
    if (dir === null) {
      if (this.dropTarget !== null) this.dropTarget = null;
      return;
    }
    ev.preventDefault();
    ev.dataTransfer!.dropEffect = this.draggingPath ? 'move' : 'copy';
    if (this.dropTarget !== dir) this.dropTarget = dir;
  }

  private onDrop(ev: DragEvent) {
    const dir = this.dropDirFor(ev);
    this.dropTarget = null;
    if (dir === null) return;
    ev.preventDefault();
    if (this.draggingPath) {
      const entry = this.entryAt(this.draggingPath);
      this.draggingPath = null;
      if (entry) void this.move(entry, dir, entry.name);
      return;
    }
    const files = Array.from(ev.dataTransfer!.files);
    if (files.length) void this.upload(dir, files);
  }

  private onRowDragStart(ev: DragEvent, e: Entry) {
    if (!ev.dataTransfer) return;
    ev.dataTransfer.setData(ROW_DRAG, e.path);
    ev.dataTransfer.effectAllowed = 'move';
    this.draggingPath = e.path;
    this.menu = null;
  }

  // ---- rename, move and delete ----

  /** The entry at path, from the listing of its folder. */
  private entryAt(path: string): Entry | undefined {
    const l = this.listings.get(parentOf(path));
    return l?.state === 'ready' ? l.entries.find((e) => e.path === path) : undefined;
  }

  private openMenuAtRow(e: Entry) {
    const row = this.renderRoot.querySelector<HTMLElement>(`.row[data-path="${CSS.escape(e.path)}"]`);
    const r = row?.getBoundingClientRect();
    this.openMenu(e, r ? r.left + 24 : 40, r ? r.bottom : 80);
  }

  private openMenu(e: Entry, x: number, y: number) {
    this.focused = e.path;
    // Kept on screen: the menu is about 180 by 120.
    this.menu = { entry: e, x: Math.min(x, window.innerWidth - 190), y: Math.min(y, window.innerHeight - 130) };
    void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>('.menu button')?.focus());
  }

  private closeMenu() {
    this.menu = null;
    this.renderRoot.querySelector<HTMLElement>('.tree')?.focus();
  }

  private onMenuKey(ev: KeyboardEvent) {
    const items = Array.from(this.renderRoot.querySelectorAll<HTMLElement>('.menu button'));
    const i = items.indexOf(this.shadowRoot?.activeElement as HTMLElement);
    if (ev.key === 'Escape') this.closeMenu();
    else if (ev.key === 'ArrowDown') items[(i + 1) % items.length]?.focus();
    else if (ev.key === 'ArrowUp') items[(i - 1 + items.length) % items.length]?.focus();
    else if (ev.key === 'Tab') this.menu = null;
    else return;
    if (ev.key !== 'Tab') ev.preventDefault();
  }

  private askRename(e: Entry) {
    this.menu = null;
    this.renameError = '';
    this.renameOf = e;
  }

  private askMove(e: Entry) {
    this.menu = null;
    this.moveError = '';
    this.moveTo = parentOf(e.path);
    // The picker opens where the entry is.
    const open = new Set<string>(['/']);
    for (let d = parentOf(e.path); d !== '/'; d = parentOf(d)) open.add(d);
    this.moveOpen = open;
    this.moveOf = e;
    // Others share the folder: what the picker shows is read fresh.
    for (const d of open) void this.load(d);
  }

  private askDelete(e: Entry) {
    this.menu = null;
    this.deleteOf = e;
  }

  /** Renames (same folder, new name) or moves (new folder, same name). */
  private async move(e: Entry, toDir: string, name: string): Promise<boolean> {
    const to = (toDir === '/' ? '' : toDir) + '/' + name;
    if (to === e.path) return true;
    this.busy = true;
    try {
      const r = await fetchWithTimeout('/files/move', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: e.path, toDir, name }),
      }).catch(() => null);
      if (!r || !r.ok) {
        const msg = r?.status === 409
          ? this.t('files.nameTaken', 'Something with that name is already there')
          : r?.status === 400
            ? this.t('files.badName', 'That name cannot be used')
            : this.t('files.moveFailed', 'Could not move it');
        if (this.renameOf) this.renameError = msg;
        else if (this.moveOf) this.moveError = msg;
        else this.status = { text: `${e.name}: ${msg}`, error: true };
        return false;
      }
      this.relocate(e, to);
      const from = parentOf(e.path);
      await this.load(from);
      if (toDir !== from) await this.refresh(toDir);
      this.focused = to;
      this.status = {
        text: toDir === from
          ? `${this.t('files.renamed', 'Renamed to')} ${name}`
          : `${this.t('files.movedTo', 'Moved to')} ${this.dirLabel(toDir)}: ${name}`,
      };
      return true;
    } finally {
      this.busy = false;
    }
  }

  /** Points what the page remembers about a moved entry, and all in it, at its new path. */
  private relocate(e: Entry, to: string) {
    const from = e.path;
    const listings = new Map(this.listings);
    for (const key of [...listings.keys()]) if (within(key, from)) listings.delete(key);
    this.listings = listings;
    if (e.isDir) {
      this.expanded = new Set([...this.expanded].map((p) => moved(p, from, to)));
      this.saveExpanded();
      for (const p of this.expanded) if (within(p, to)) void this.load(p);
    }
    const f = this.openFile;
    if (f && within(f.path, from)) {
      const path = moved(f.path, from, to);
      this.openFile = { ...f, path, name: path.slice(path.lastIndexOf('/') + 1) };
      if (this.preview && within(this.preview.path, from)) this.preview = { ...this.preview, path };
      if (this.editing && within(this.editing.path, from)) this.editing = { ...this.editing, path };
      history.replaceState(history.state, '', hashFor(path));
    }
  }

  private async deleteEntry(e: Entry) {
    this.busy = true;
    try {
      const r = await fetchWithTimeout('/files/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: e.path }),
      }).catch(() => null);
      this.deleteOf = null;
      if (!r || !r.ok) {
        this.status = { text: `${e.name}: ${this.t('files.deleteFailed', 'Could not delete it')}`, error: true };
        return;
      }
      const listings = new Map(this.listings);
      for (const key of [...listings.keys()]) if (within(key, e.path)) listings.delete(key);
      this.listings = listings;
      this.expanded = new Set([...this.expanded].filter((p) => !within(p, e.path)));
      this.saveExpanded();
      if (this.openFile && within(this.openFile.path, e.path)) {
        this.openFile = null;
        this.preview = null;
        this.editing = null;
        history.replaceState(history.state, '', '#/files');
        this.pushedFile = false;
      }
      await this.load(parentOf(e.path));
      this.focused = parentOf(e.path) === '/' ? '' : parentOf(e.path);
      this.status = { text: `${this.t('files.deleted', 'Deleted')} ${e.name}` };
    } finally {
      this.busy = false;
    }
  }

  // ---- previews built here ----

  private previewTheme(): PreviewTheme {
    const cs = getComputedStyle(this);
    const v = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
    const bg = v('--bg-primary', '#ffffff');
    // Dark when the background is: its luminance from the computed colour.
    const probe = document.createElement('span');
    probe.style.color = bg;
    this.renderRoot.appendChild(probe);
    const rgb = getComputedStyle(probe).color.match(/\d+(\.\d+)?/g)?.map(Number) ?? [255, 255, 255];
    probe.remove();
    const dark = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255 < 0.5;
    return {
      bg,
      fg: v('--text-primary', dark ? '#e5e7eb' : '#111827'),
      muted: v('--text-secondary', dark ? '#9ca3af' : '#4b5563'),
      border: v('--border-color', dark ? '#374151' : '#e5e7eb'),
      accent: v('--accent-color', dark ? '#7ab8ff' : '#005a9e'),
      dark,
    };
  }

  private async loadPreview(f: Entry) {
    const e = ext(f.name);
    const kind = MARKDOWN.has(e) ? 'markdown' : TEXT.has(e) ? 'text' : DOCX.has(e) ? 'docx' : null;
    if (!kind) {
      this.preview = null;
      return;
    }
    if (f.size > (kind === 'docx' ? PREVIEW_MAX.docx : PREVIEW_MAX.text)) {
      this.preview = { path: f.path, kind, state: 'big' };
      return;
    }
    this.preview = { path: f.path, kind, state: 'loading' };
    const still = () => this.preview?.path === f.path;
    try {
      const r = await fetchWithTimeout(contentUrl(f.path, true), {}, 120 * 1000);
      if (!r.ok) throw new Error(String(r.status));
      const etag = r.headers.get('X-Files-ETag') ?? '';
      if (kind === 'docx') {
        const blob = await r.blob();
        const srcdoc = await docxDocument(blob, this.previewTheme());
        if (still()) this.preview = { path: f.path, kind, state: 'ready', srcdoc, etag };
      } else {
        const text = await r.text();
        const srcdoc = kind === 'markdown' ? await markdownDocument(text, this.previewTheme()) : undefined;
        if (still()) this.preview = { path: f.path, kind, state: 'ready', text, srcdoc, etag };
      }
    } catch (err) {
      console.error('files: preview failed', err);
      if (still()) this.preview = { path: f.path, kind, state: 'error' };
    }
  }

  // ---- the divider ----

  private startDrag(ev: PointerEvent) {
    ev.preventDefault();
    const handle = ev.currentTarget as HTMLElement;
    handle.setPointerCapture(ev.pointerId);
    const startX = ev.clientX;
    const startW = this.treeWidth;
    const rtl = getComputedStyle(this).direction === 'rtl' ? -1 : 1;
    this.dragging = true;
    const move = (e: PointerEvent) => {
      this.treeWidth = Math.min(TREE_MAX, Math.max(TREE_MIN, startW + (e.clientX - startX) * rtl));
    };
    const up = () => {
      this.dragging = false;
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
      if (this.username) writeStored(widthKey(this.username), this.treeWidth);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  }

  private onDividerKey(ev: KeyboardEvent) {
    const step = ev.key === 'ArrowLeft' ? -16 : ev.key === 'ArrowRight' ? 16 : 0;
    if (!step) return;
    ev.preventDefault();
    this.treeWidth = Math.min(TREE_MAX, Math.max(TREE_MIN, this.treeWidth + step));
    if (this.username) writeStored(widthKey(this.username), this.treeWidth);
  }

  // ---- editing text ----

  private editor(): (HTMLElement & { getValue(): string; reset(t: string): void; focus(): void }) | null {
    return this.renderRoot.querySelector('files-text-editor');
  }

  private async startEdit() {
    const p = this.preview;
    if (!p || p.state !== 'ready' || p.kind === 'docx' || !this.openFile) return;
    await import('./text-editor');
    this.editing = { path: p.path, kind: p.kind, etag: p.etag, original: p.text ?? '', dirty: false, saving: false };
    this.editPreview = false;
    await this.updateComplete;
    this.editor()?.focus();
  }

  private onEditorChange() {
    const ed = this.editing;
    if (!ed) return;
    const dirty = this.editor()?.getValue() !== ed.original;
    if (dirty !== ed.dirty) this.editing = { ...ed, dirty };
    if (this.editPreview) this.schedulePreview();
  }

  private previewTimer: ReturnType<typeof setTimeout> | undefined;
  private schedulePreview() {
    clearTimeout(this.previewTimer);
    this.previewTimer = setTimeout(() => void this.renderEditPreview(), 300);
  }

  private async renderEditPreview() {
    const text = this.editor()?.getValue() ?? this.editing?.original ?? '';
    this.editPreviewDoc = await markdownDocument(text, this.previewTheme());
  }

  private toggleEditPreview() {
    this.editPreview = !this.editPreview;
    if (this.editPreview) void this.renderEditPreview();
  }

  /** Leaves the editor, asking first when there are changes. */
  private stopEdit() {
    if (this.editing?.dirty) {
      this.discardAsk = () => this.stopEdit();
      return;
    }
    this.editing = null;
  }

  private async save() {
    const ed = this.editing;
    const text = this.editor()?.getValue();
    if (!ed || ed.saving || text === undefined) return;
    this.editing = { ...ed, saving: true };
    try {
      const r = await fetchWithTimeout(`/files/save?path=${encodeURIComponent(ed.path)}&etag=${encodeURIComponent(ed.etag)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        body: text,
      }, 120 * 1000).catch(() => null);
      if (r?.status === 409) {
        this.conflictAsk = true;
        return;
      }
      if (!r || !r.ok) {
        this.status = { text: this.t('files.saveFailed', 'Could not save. Your changes are still here.'), error: true };
        return;
      }
      const { etag, size } = await r.json();
      await this.afterSave(ed.path, text, etag, size);
      this.status = { text: `${this.t('files.saved', 'Saved')} ${this.openFile?.name ?? ''}` };
    } finally {
      if (this.editing) this.editing = { ...this.editing, saving: false };
    }
  }

  /** The page's copy of a saved file: the editor's new starting point, its preview and its row. */
  private async afterSave(path: string, text: string, etag: string, size: number) {
    if (this.editing?.path === path) {
      const now = this.editor()?.getValue();
      this.editing = { ...this.editing, etag, original: text, dirty: now !== undefined && now !== text };
    }
    if (this.openFile?.path === path) this.openFile = { ...this.openFile, size };
    const kind = this.preview?.kind;
    if (this.preview?.path === path && (kind === 'markdown' || kind === 'text')) {
      const srcdoc = kind === 'markdown' ? await markdownDocument(text, this.previewTheme()) : undefined;
      this.preview = { path, kind, state: 'ready', text, srcdoc, etag };
    }
    void this.load(parentOf(path));
  }

  /** Someone saved first: keep their version, and save these changes beside it as a copy. */
  private async saveCopy() {
    this.conflictAsk = false;
    const ed = this.editing;
    const text = this.editor()?.getValue();
    if (!ed || text === undefined) return;
    const dir = parentOf(ed.path);
    const name = ed.path.slice(ed.path.lastIndexOf('/') + 1);
    const dot = name.lastIndexOf('.');
    const [stem, extn] = dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ''];
    const label = this.t('files.yourCopy', 'your copy');
    for (let n = 1; n <= 20; n++) {
      const copy = `${stem} (${label}${n > 1 ? ' ' + n : ''})${extn}`;
      const path = (dir === '/' ? '' : dir) + '/' + copy;
      const r = await fetchWithTimeout(`/files/save?path=${encodeURIComponent(path)}&create=1`, {
        method: 'POST', headers: { 'Content-Type': 'text/plain; charset=utf-8' }, body: text,
      }, 120 * 1000).catch(() => null);
      if (r?.status === 409) continue;
      if (!r || !r.ok) break;
      const { etag, size } = await r.json();
      // Go on editing the copy; the other version stays as they saved it.
      this.editing = { ...ed, path, etag, original: text, dirty: false, saving: false };
      await this.load(dir);
      const entry = this.entryAt(path) ?? { name: copy, path, isDir: false, size, modTime: new Date().toISOString() };
      this.openFile = entry;
      this.preview = { path, kind: ed.kind, state: 'ready', text, etag,
        srcdoc: ed.kind === 'markdown' ? await markdownDocument(text, this.previewTheme()) : undefined };
      this.focused = path;
      history.replaceState(history.state, '', hashFor(path));
      this.status = { text: `${this.t('files.savedCopy', 'Saved as')} ${copy}` };
      return;
    }
    this.status = { text: this.t('files.saveFailed', 'Could not save. Your changes are still here.'), error: true };
  }

  // ---- rendering ----

  private renderChildren(path: string, depth: number): TemplateResult | typeof nothing {
    const l = this.listings.get(path);
    const pad = `--depth: ${depth}`;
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
    const classes = ['row', e.path === this.focused ? 'focused' : '', this.openFile?.path === e.path ? 'active' : '',
      e.isDir && this.dropTarget === e.path ? 'drop' : ''].join(' ');
    return html`
      <div
        class=${classes}
        data-path=${e.path}
        data-dir=${String(e.isDir)}
        role="treeitem"
        aria-level=${depth + 1}
        aria-expanded=${e.isDir ? String(open) : nothing}
        aria-selected=${this.openFile?.path === e.path ? 'true' : 'false'}
        title=${e.name}
        style="--depth: ${depth}"
        draggable=${this.isMobile ? 'false' : 'true'}
        @dragstart=${(ev: DragEvent) => this.onRowDragStart(ev, e)}
        @dragend=${() => { this.draggingPath = null; this.dropTarget = null; }}
        @contextmenu=${(ev: MouseEvent) => { ev.preventDefault(); this.openMenu(e, ev.clientX, ev.clientY); }}
        @click=${() => (e.isDir ? this.toggle(e) : this.open(e))}
      >
        <span class="twisty">${e.isDir ? renderIcon(open ? 'caretDown' : 'caretRight') : nothing}</span>
        <span class="icon">${renderIcon(e.isDir ? (open ? 'folderOpen' : 'folder') : fileIcon(e.name))}</span>
        <span class="name">${e.name}</span>
        <button class="more" tabindex="-1" title=${this.t('files.actions', 'More actions')} aria-label=${this.t('files.actions', 'More actions')}
          @click=${(ev: MouseEvent) => {
            ev.stopPropagation();
            const r = (ev.currentTarget as HTMLElement).getBoundingClientRect();
            this.openMenu(e, r.left, r.bottom);
          }}>${renderIcon('dotsThreeVertical')}</button>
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
    } else if (e === 'pdf') {
      // A sandboxed frame cannot show a PDF; the file is served with a CSP instead.
      body = html`<iframe src=${contentUrl(f.path)} title=${f.name}></iframe>`;
    } else if (this.editing?.path === f.path) {
      body = this.renderEditor(f);
    } else if (this.preview?.path === f.path) {
      body = this.renderPreview(f);
    } else if (MEDIA.has(e)) {
      body = e === 'mp3' || e === 'ogg'
        ? html`<div class="image-wrap"><audio controls src=${contentUrl(f.path)}></audio></div>`
        : html`<div class="image-wrap"><video controls src=${contentUrl(f.path)}></video></div>`;
    } else {
      body = html`<div class="placeholder">
        <span class="big-icon">${renderIcon(fileIcon(f.name))}</span>
        <div>${this.t('files.noPreview', 'No preview for this kind of file')}</div>
        <a class="download big" href=${contentUrl(f.path, true)} download=${f.name}>
          ${renderIcon('downloadSimple')}<span>${this.t('files.download', 'Download')}</span>
        </a>
      </div>`;
    }
    return html`
      <div class="viewer-bar">
        ${this.isMobile
          ? html`<alps-icon-btn class="back" icon="arrowLeft" title=${this.t('files.back', 'Back to files')} @click=${() => this.back()}></alps-icon-btn>`
          : html`<span class="icon">${renderIcon(fileIcon(f.name))}</span>`}
        <span class="viewer-path" title=${f.path}>
          ${this.isMobile ? f.name : f.path.slice(1).split('/').join(' › ')}
        </span>
        <span class="muted size">${formatSize(f.size, this.i18nStore)}</span>
        ${this.renderEditButtons(f)}
        ${this.renderOfficeButton(f)}
        <a class="download" href=${contentUrl(f.path, true)} download=${f.name} title=${this.t('files.download', 'Download')}>
          ${renderIcon('downloadSimple')}<span class="download-label">${this.t('files.download', 'Download')}</span>
        </a>
      </div>
      ${body}
    `;
  }

  /** Hands the file to Word, Excel or PowerPoint through a link of its own (see office.go). */
  private async openInOffice(f: Entry) {
    const r = await fetchWithTimeout('/files/office', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: f.path }),
    }).catch(() => null);
    if (!r || !r.ok) {
      this.status = { text: this.t('files.officeFailed', 'Could not open it in Office'), error: true };
      return;
    }
    const { url, app } = await r.json();
    window.location.href = `${app}:ofe|u|${window.location.origin}${url}`;
    this.status = { text: this.t('files.officeOpening', 'Opening in Office… If nothing happens, Office may not be installed on this device.') };
  }

  private renderOfficeButton(f: Entry): TemplateResult | typeof nothing {
    const app = OFFICE[ext(f.name)];
    if (!app) return nothing;
    const label = `${this.t('files.openIn', 'Open in')} ${app}`;
    return html`<button class="bar-btn" @click=${() => void this.openInOffice(f)} title=${label}>
      ${renderIcon('arrowBendUpRight')}<span class="download-label">${label}</span></button>`;
  }

  private renderEditButtons(f: Entry): TemplateResult | typeof nothing {
    const ed = this.editing;
    if (ed?.path === f.path) {
      return html`
        ${ed.kind === 'markdown' ? html`<alps-icon-btn icon="eye" ?active=${this.editPreview}
            title=${this.t('files.showPreview', 'Show preview')} @click=${() => this.toggleEditPreview()}></alps-icon-btn>` : nothing}
        <alps-button variant="text" class="edit-btn" @click=${() => this.stopEdit()}>${this.t('files.doneEditing', 'Close')}</alps-button>
        <alps-button variant="normal" class="edit-btn" ?disabled=${!ed.dirty || ed.saving} @click=${() => void this.save()}>
          ${ed.saving ? this.t('files.saving', 'Saving…') : ed.dirty ? this.t('files.save', 'Save') : this.t('files.savedShort', 'Saved')}
        </alps-button>`;
    }
    const p = this.preview;
    if (p?.path === f.path && p.state === 'ready' && p.kind !== 'docx' && p.etag) {
      return html`<button class="bar-btn" @click=${() => void this.startEdit()} title=${this.t('files.edit', 'Edit')}>
        ${renderIcon('pen')}<span class="download-label">${this.t('files.edit', 'Edit')}</span></button>`;
    }
    return nothing;
  }

  private renderEditor(f: Entry): TemplateResult {
    const ed = this.editing!;
    const side = ed.kind === 'markdown' && this.editPreview;
    return html`<div class="edit-area ${side ? 'with-preview' : ''}">
      <files-text-editor class="edit-pane" .value=${ed.original} language=${ed.kind} ?mono=${ed.kind === 'text'}
        @change=${() => this.onEditorChange()}></files-text-editor>
      ${side ? html`<iframe class="edit-preview" title=${f.name} sandbox=${PREVIEW_SANDBOX} .srcdoc=${this.editPreviewDoc}></iframe>` : nothing}
    </div>`;
  }

  private renderPreview(f: Entry): TemplateResult {
    const p = this.preview!;
    if (p.state === 'loading') return html`<div class="placeholder">${this.t('files.loading', 'Loading…')}</div>`;
    if (p.state === 'error' || p.state === 'big') {
      return html`<div class="placeholder">
        <span class="big-icon">${renderIcon(fileIcon(f.name))}</span>
        <div>${p.state === 'big' ? this.t('files.tooBig', 'Too big to preview') : this.t('files.previewFailed', 'Could not show this file')}</div>
        <a class="download big" href=${contentUrl(f.path, true)} download=${f.name}>
          ${renderIcon('downloadSimple')}<span>${this.t('files.download', 'Download')}</span>
        </a>
      </div>`;
    }
    if (p.state !== 'ready') return html``;
    if (p.kind === 'text') return html`<pre class="text-view">${p.text ?? ''}</pre>`;
    return html`<iframe class="doc-view" title=${f.name} sandbox=${PREVIEW_SANDBOX} .srcdoc=${p.srcdoc ?? ''}></iframe>`;
  }

  private renderMenu(): TemplateResult | typeof nothing {
    const m = this.menu;
    if (!m) return nothing;
    return html`<div class="menu ${this.isMobile ? 'touch' : ''}" role="menu" style="--x: ${m.x}px; --y: ${m.y}px" @keydown=${this.onMenuKey}>
      <button role="menuitem" @click=${() => this.askRename(m.entry)}>
        ${renderIcon('pen')}<span>${this.t('files.rename', 'Rename')}</span><kbd>F2</kbd></button>
      <button role="menuitem" @click=${() => this.askMove(m.entry)}>
        ${renderIcon('folder')}<span>${this.t('files.moveTo', 'Move to…')}</span></button>
      <button role="menuitem" class="danger" @click=${() => this.askDelete(m.entry)}>
        ${renderIcon('trash')}<span>${this.t('files.delete', 'Delete')}</span><kbd>Del</kbd></button>
    </div>`;
  }

  private renderMoveFolders(path: string, depth: number): TemplateResult | typeof nothing {
    const l = this.listings.get(path);
    if (!l || l.state === 'loading') return html`<div class="row muted" style="--depth: ${depth}">${this.t('files.loading', 'Loading…')}</div>`;
    if (l.state === 'error') return html`<div class="row error" style="--depth: ${depth}">${this.t('files.loadFailed', 'Could not load this folder')}</div>`;
    const src = this.moveOf!;
    return html`${l.entries.filter((d) => d.isDir).map((d) => {
      const open = this.moveOpen.has(d.path);
      const barred = within(d.path, src.path);
      return html`
        <div class="row ${this.moveTo === d.path ? 'active' : ''} ${barred ? 'muted' : ''}" style="--depth: ${depth}" role="treeitem"
             aria-selected=${String(this.moveTo === d.path)} aria-disabled=${String(barred)}
             @click=${() => { if (!barred) this.moveTo = d.path; }}>
          <span class="twisty" @click=${(ev: Event) => {
            ev.stopPropagation();
            const s = new Set(this.moveOpen);
            if (open) s.delete(d.path);
            else { s.add(d.path); void this.load(d.path); }
            this.moveOpen = s;
          }}>${barred ? nothing : renderIcon(open ? 'caretDown' : 'caretRight')}</span>
          <span class="icon">${renderIcon(open ? 'folderOpen' : 'folder')}</span>
          <span class="name">${d.name}</span>
        </div>
        ${open && !barred ? this.renderMoveFolders(d.path, depth + 1) : nothing}`;
    })}`;
  }

  private renderDialogs(): TemplateResult {
    const mv = this.moveOf;
    return html`
      ${this.renameOf ? html`<ui-prompt
          heading=${`${this.t('files.rename', 'Rename')} · ${this.renameOf.name}`}
          confirmText=${this.t('files.rename', 'Rename')}
          .fields=${[{ id: 'name', label: this.t('files.newName', 'New name'), value: this.renameOf.name, autofocus: true }]}
          .errors=${this.renameError ? { name: this.renameError } : {}}
          @submit=${async (ev: CustomEvent) => {
            const e = this.renameOf!;
            if (await this.move(e, parentOf(e.path), String(ev.detail.name ?? '').trim())) this.renameOf = null;
          }}
          @cancel=${() => (this.renameOf = null)}></ui-prompt>` : nothing}
      ${mv ? html`<ui-modal .heading=${`${this.t('files.move', 'Move')} “${mv.name}”`} width="480px" .dismissible=${!this.busy}
            @cancel=${() => (this.moveOf = null)}>
          <div class="move-tree" role="tree">
            <div class="row ${this.moveTo === '/' ? 'active' : ''}" role="treeitem"
                 aria-selected=${String(this.moveTo === '/')} @click=${() => (this.moveTo = '/')}>
              <span class="twisty"></span><span class="icon">${renderIcon('folderOpen')}</span>
              <span class="name">${this.t('files.teamFolder', 'Team folder')}</span>
            </div>
            ${this.renderMoveFolders('/', 1)}
          </div>
          ${this.moveError ? html`<p class="dialog-error">${this.moveError}</p>` : nothing}
          <div slot="actions" class="dialog-actions">
            <alps-button variant="text" ?disabled=${this.busy} @click=${() => (this.moveOf = null)}>${this.t('general.cancel', 'Cancel')}</alps-button>
            <alps-button variant="normal" ?disabled=${this.busy || this.moveTo === parentOf(mv.path)}
              @click=${async () => { if (await this.move(mv, this.moveTo, mv.name)) this.moveOf = null; }}>
              ${this.t('files.moveHere', 'Move here')}</alps-button>
          </div>
        </ui-modal>` : nothing}
      ${this.conflictAsk ? html`<ui-confirm
          heading=${this.t('files.conflictHeading', 'Someone else changed this file')}
          message=${this.t('files.conflictMessage', 'It was saved by someone else after you opened it, so your changes have not been saved over theirs. Save yours as a copy beside it?')}
          confirmText=${this.t('files.saveCopy', 'Save as a copy')}
          @confirm=${() => void this.saveCopy()}
          @cancel=${() => (this.conflictAsk = false)}></ui-confirm>` : nothing}
      ${this.discardAsk ? html`<ui-confirm
          heading=${this.t('files.discardHeading', 'Discard your changes?')}
          message=${this.t('files.discardMessage', 'The changes to this file have not been saved.')}
          confirmText=${this.t('files.discard', 'Discard')}
          isDanger
          @confirm=${() => {
            const then = this.discardAsk!;
            this.discardAsk = null;
            if (this.editing) this.editing = { ...this.editing, dirty: false };
            this.editing = null;
            then();
          }}
          @cancel=${() => (this.discardAsk = null)}></ui-confirm>` : nothing}
      ${this.deleteOf ? html`<ui-confirm
          heading=${`${this.t('files.delete', 'Delete')} ${this.deleteOf.name}?`}
          message=${this.deleteOf.isDir
            ? this.t('files.deleteFolderMessage', 'The folder and everything in it will be deleted for everyone who uses this folder.')
            : this.t('files.deleteFileMessage', 'The file will be deleted for everyone who uses this folder.')}
          confirmText=${this.t('files.delete', 'Delete')}
          isDanger
          @confirm=${() => void this.deleteEntry(this.deleteOf!)}
          @cancel=${() => (this.deleteOf = null)}></ui-confirm>` : nothing}
    `;
  }

  render() {
    this.restoreFor(this.username);
    const reading = this.isMobile && !!this.openFile;
    return html`
      <app-header currentTab="files" .username=${this.username} .isMobile=${this.isMobile}></app-header>
      <div class="layout ${this.isMobile ? 'mobile' : ''} ${reading ? 'reading' : ''} ${this.dragging ? 'dragging' : ''}"
           style=${this.isMobile ? '' : `--tree-width: ${this.treeWidth}px`}>
        <nav class="tree" role="tree" tabindex="0" aria-label=${this.t('navigation.files', 'Files')}
             @keydown=${this.onTreeKey}
             @focus=${() => { if (!this.focused) this.focused = this.visibleRows()[0]?.entry.path ?? ''; }}
             @dragover=${this.onDragOver}
             @dragleave=${(e: DragEvent) => { if (e.target === e.currentTarget) this.dropTarget = null; }}
             @drop=${this.onDrop}>
          <div class="tree-heading ${this.dropTarget === '/' ? 'drop' : ''}">
            <span class="heading-label">${this.t('files.teamFolder', 'Team folder')}</span>
            <alps-icon-btn icon="folderPlus" title=${`${this.t('files.newFolder', 'New folder')} (${this.dirLabel(this.targetDir())})`}
              @click=${(e: Event) => { e.stopPropagation(); this.newFolderError = ''; this.newFolderIn = this.targetDir(); }}></alps-icon-btn>
            <alps-icon-btn class="upload-btn" icon="downloadSimple" ?disabled=${this.uploading}
              title=${`${this.t('files.upload', 'Upload files')} (${this.dirLabel(this.targetDir())})`}
              @click=${(e: Event) => { e.stopPropagation(); this.pickFiles(); }}></alps-icon-btn>
          </div>
          ${this.notConfigured ? html`<div class="not-configured">
            <p>${this.t('files.notConfigured', 'No folder is set up yet.')}</p>
            <a href="#/settings/files">${this.t('files.setUp', 'Set up Files')}</a>
          </div>` : this.renderChildren('/', 0)}
          <div class="tree-spacer"></div>
        </nav>
        <input class="picker" type="file" multiple hidden @change=${this.onPicked} />
        ${this.isMobile ? nothing : html`
          <div class="divider ${this.dragging ? 'dragging' : ''}" role="separator" aria-orientation="vertical"
               aria-valuemin=${TREE_MIN} aria-valuemax=${TREE_MAX} aria-valuenow=${this.treeWidth} tabindex="0"
               aria-label=${this.t('files.resize', 'Resize the folder list')}
               @pointerdown=${this.startDrag} @keydown=${this.onDividerKey}
               @dblclick=${() => { this.treeWidth = 300; if (this.username) writeStored(widthKey(this.username), 300); }}></div>
        `}
        <main class="viewer">${this.renderViewer()}</main>
      </div>
      ${this.status ? html`<div class="files-toast ${this.status.error ? 'error' : ''}" role="status">
        <span>${this.status.text}</span>
        ${this.uploading ? nothing : html`<alps-icon-btn icon="x" title=${this.t('files.dismiss', 'Dismiss')} @click=${() => (this.status = null)}></alps-icon-btn>`}
      </div>` : nothing}
      ${this.newFolderIn !== null ? html`<ui-prompt
          heading=${`${this.t('files.newFolder', 'New folder')} · ${this.dirLabel(this.newFolderIn)}`}
          confirmText=${this.t('files.create', 'Create')}
          .fields=${[{ id: 'name', label: this.t('files.folderName', 'Folder name'), autofocus: true }]}
          .errors=${this.newFolderError ? { name: this.newFolderError } : {}}
          @submit=${(e: CustomEvent) => void this.createFolder(String(e.detail.name ?? ''))}
          @cancel=${() => (this.newFolderIn = null)}></ui-prompt>` : nothing}
      ${this.replaceAsk ? html`<ui-confirm
          heading=${this.t('files.replaceHeading', 'Replace file?')}
          message=${`"${this.replaceAsk.name}" ${this.t('files.replaceMessage', 'is already in this folder. Replace it with the one you are uploading?')}`}
          confirmText=${this.t('files.replace', 'Replace')}
          isDanger
          @confirm=${() => { const a = this.replaceAsk!; void this.upload(a.dir, a.files, true); }}
          @cancel=${() => (this.replaceAsk = null)}></ui-confirm>` : nothing}
      ${this.renderMenu()}
      ${this.renderDialogs()}
    `;
  }

  static styles = [motionStyles, css`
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
      width: var(--tree-width, 300px);
      flex-shrink: 0;
      overflow: auto;
      border-inline-end: var(--pane-border-width, 1px) solid var(--border-color, #e5e7eb);
      background: var(--pane-bg, var(--bg-primary, #fff));
      font-size: 13px;
      padding-block: 4px;
      user-select: none;
    }
    .tree-heading {
      display: flex;
      align-items: center;
      gap: 2px;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--text-muted);
      padding: 2px 4px 2px 12px;
      min-height: 30px;
    }
    .heading-label { flex: 1; }
    .upload-btn { transform: rotate(180deg); }
    .tree-spacer { min-height: 48px; }
    .not-configured { padding: 12px; color: var(--text-secondary); }
    .not-configured a { color: var(--accent-color, #005a9e); }
    .row.drop, .tree-heading.drop {
      background: color-mix(in srgb, var(--accent-color, #005a9e) 22%, transparent);
    }
    .files-toast {
      position: fixed;
      inset-block-end: 16px;
      inset-inline-start: 16px;
      display: flex;
      align-items: center;
      gap: 8px;
      max-width: min(480px, calc(100vw - 32px));
      padding: 6px 6px 6px 14px;
      border-radius: var(--radius-md, 8px);
      background: var(--toast-bg, #1f2937);
      color: var(--toast-text, #fff);
      border: 1px solid var(--toast-border, transparent);
      box-shadow: var(--shadow-md);
      font-size: 13px;
      z-index: 50;
    }
    .files-toast.error { border-color: var(--warning, #b45309); }
    .row {
      padding-inline-start: calc(8px + var(--depth, 0) * 12px);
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
    .tree:focus { outline: none; }
    .tree:focus-visible { outline: 2px solid var(--accent-color, #005a9e); outline-offset: -2px; }
    .tree:focus-visible .row.focused {
      outline-color: var(--accent-color, #005a9e);
    }
    .row.focused { outline-color: transparent; }
    .tree:focus-within .row.focused {
      outline: 1px solid color-mix(in srgb, var(--accent-color, #005a9e) 60%, transparent);
    }
    /* The divider: a 4px handle over the tree's edge, lit while hovered or dragged. */
    .divider {
      width: 6px;
      margin-inline: -3px;
      flex-shrink: 0;
      cursor: col-resize;
      position: relative;
      z-index: 5;
      touch-action: none;
    }
    .divider::after {
      content: '';
      position: absolute;
      inset-block: 0;
      inset-inline-start: 2px;
      width: 2px;
      background: transparent;
      transition: background 0.15s;
    }
    .divider:hover::after, .divider.dragging::after, .divider:focus-visible::after {
      background: var(--accent-color, #005a9e);
    }
    .divider:focus { outline: none; }
    .divider:focus-visible { outline: 2px solid var(--accent-color, #005a9e); }
    .layout.dragging { cursor: col-resize; user-select: none; }
    .layout.dragging iframe { pointer-events: none; }
    /* A phone: the tree, or the open file, never both. */
    .layout.mobile .tree {
      width: 100%;
      border-inline-end: 0;
      font-size: 15px;
    }
    .layout.mobile .row { height: 36px; }
    .layout.mobile .viewer { display: none; }
    .layout.mobile.reading .tree { display: none; }
    .layout.mobile.reading .viewer { display: flex; }
    .layout.mobile .download-label { display: none; }
    .layout.mobile .viewer-bar { padding-inline: 4px 12px; height: 44px; }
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
    .download.big {
      padding: 8px 14px;
      border: 1px solid var(--border-color, #e5e7eb);
      border-radius: var(--btn-radius, 6px);
    }

    /* The row's menu button: on the row under the pointer or focused; always on a phone. */
    .more {
      display: none;
      margin-inline-start: auto;
      flex-shrink: 0;
      width: 22px;
      height: 20px;
      padding: 0;
      border: 0;
      border-radius: var(--radius-sm, 4px);
      background: transparent;
      color: var(--text-secondary);
      cursor: pointer;
      align-items: center;
      justify-content: center;
    }
    .more svg { width: 14px; height: 14px; }
    .more:hover { background: var(--hover-color, rgba(0, 0, 0, 0.08)); }
    .row:hover .more, .row.focused .more, .layout.mobile .more { display: inline-flex; }
    .layout.mobile .more { width: 36px; height: 32px; }
    .layout.mobile .more svg { width: 18px; height: 18px; }

    .menu {
      position: fixed;
      inset-inline-start: var(--x);
      top: var(--y);
      z-index: 50;
      min-width: 180px;
      padding: 4px;
      display: flex;
      flex-direction: column;
      background: var(--bg-primary, #fff);
      border: 1px solid var(--border-color, #e5e7eb);
      border-radius: var(--radius-md, 8px);
      box-shadow: var(--raised-shadow, 0 6px 24px rgba(0, 0, 0, 0.16));
      font-size: 13px;
    }
    .menu button {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 7px 10px;
      border: 0;
      border-radius: var(--radius-sm, 4px);
      background: transparent;
      color: inherit;
      font: inherit;
      text-align: start;
      cursor: pointer;
    }
    .menu button span { flex: 1; }
    .menu button svg { width: 16px; height: 16px; color: var(--text-secondary); }
    .menu button:hover, .menu button:focus { background: var(--hover-color, rgba(0, 0, 0, 0.06)); outline: none; }
    .menu button:focus-visible { outline: 2px solid var(--accent-color, #005a9e); outline-offset: -2px; }
    .menu button.danger, .menu button.danger svg { color: var(--danger-color, #c62828); }
    .menu kbd { font: 11px ui-monospace, monospace; color: var(--text-muted); }
    .menu.touch kbd { display: none; }
    .menu.touch button { padding: 11px 12px; }

    .text-view {
      flex: 1;
      margin: 0;
      padding: 16px 20px;
      overflow: auto;
      font: 13px/1.5 ui-monospace, SFMono-Regular, Menlo, monospace;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      tab-size: 4;
    }

    .move-tree {
      height: min(50vh, 380px);
      overflow: auto;
      border: 1px solid var(--border-color, #e5e7eb);
      border-radius: var(--radius-md, 6px);
      padding-block: 4px;
      font-size: 13px;
      user-select: none;
    }
    .move-tree .row .twisty { cursor: pointer; }
    .dialog-error { color: var(--danger-color, #c62828); margin: 8px 0 0; }
    .dialog-actions { display: flex; gap: 8px; justify-content: flex-end; }

    .bar-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 8px;
      border: 0;
      border-radius: var(--radius-sm, 4px);
      background: transparent;
      color: var(--accent-color, #005a9e);
      font: inherit;
      font-size: 13px;
      cursor: pointer;
    }
    .bar-btn svg { width: 16px; height: 16px; }
    .bar-btn:hover { background: var(--hover-color, rgba(0, 0, 0, 0.06)); }
    .bar-btn:focus-visible { outline: 2px solid var(--accent-color, #005a9e); outline-offset: 1px; }
    .edit-btn { flex-shrink: 0; }
    .edit-area { flex: 1; display: flex; min-height: 0; }
    .edit-pane { flex: 1; min-width: 0; }
    .edit-area.with-preview .edit-pane { border-inline-end: 1px solid var(--border-color, #e5e7eb); }
    .edit-preview { flex: 1; min-width: 0; border: 0; }
    .layout.mobile .edit-area.with-preview .edit-pane { display: none; }
  `];
}
