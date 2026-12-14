import{C as e,d as t,l as n,m as r,v as i,x as a,y as o}from"./lit-L0IAGrW1.js";import{a as s,h as c,n as l,t as u,x as d}from"./alps-button-dBF-7l2-.js";import{p as f}from"./settings-store-BeuFZr9h.js";import{i as p}from"./fetch-utils-B4msEjMH.js";import{c as m,f as h,l as g,r as _}from"./index-Cvsl4R6d.js";var v=(e,t=!1)=>`/files/content?path=${encodeURIComponent(e)}${t?`&download=1`:``}`,y=e=>e.slice(e.lastIndexOf(`.`)+1).toLowerCase(),b=new Set([`png`,`jpg`,`jpeg`,`gif`,`webp`]),x=new Set([`pdf`,`txt`,`log`,`csv`,`md`,`markdown`]),S=new Set([`mp3`,`ogg`,`mp4`,`webm`]);function C(e){let t=y(e);return b.has(t)||t===`svg`||t===`heic`?`image`:t===`pdf`?`filePdf`:[`doc`,`docx`,`odt`,`rtf`].includes(t)?`fileDoc`:[`xls`,`xlsx`,`ods`,`csv`].includes(t)?`fileXls`:[`ppt`,`pptx`,`odp`].includes(t)?`filePpt`:[`zip`,`7z`,`gz`,`tar`,`rar`].includes(t)?`fileArchive`:[`mp3`,`ogg`,`wav`,`m4a`].includes(t)?`fileAudio`:[`mp4`,`webm`,`mov`,`avi`].includes(t)?`fileVideo`:[`txt`,`md`,`markdown`,`log`].includes(t)?`fileText`:`file`}var w=180,T=640,E=e=>`alps_files_tree_width_${e}`,D=e=>`alps_files_expanded_${e}`,O=/^#\/files(?:\/(.*))?$/,k=e=>`#/files`+(e===`/`?``:e.split(`/`).map(encodeURIComponent).join(`/`));function A(e){let t=O.exec(e);if(!t)return null;if(!t[1])return`/`;try{return`/`+t[1].split(`/`).filter(Boolean).map(decodeURIComponent).join(`/`)}catch{return`/`}}var j=e=>e.slice(0,e.lastIndexOf(`/`))||`/`;function M(e,t){try{let n=localStorage.getItem(e);return n===null?t:JSON.parse(n)}catch{return t}}function N(e,t){try{localStorage.setItem(e,JSON.stringify(t))}catch{}}var P=class extends i{constructor(...e){super(...e),this.pageReady=!1,this.listings=new Map,this.expanded=new Set([`/`]),this.openFile=null,this.focused=``,this.treeWidth=300,this.dragging=!1,this.isMobile=window.innerWidth<=768,this.newFolderIn=null,this.newFolderError=``,this.replaceAsk=null,this.status=null,this.dropTarget=null,this.uploading=!1,this.notConfigured=!1,this.restoredFor=``,this.pushedFile=!1,this.onResize=()=>{this.isMobile=window.innerWidth<=768},this.onHashChange=async()=>{let e=window.location.hash;if(h(e))return;let t=A(e);if(t===null)return;if(t===`/`){this.openFile=null,this.pushedFile=!1;return}if(this.openFile?.path===t)return;let n=new Set(this.expanded),r=j(t),i=[];for(;r!==`/`;)i.unshift(r),r=j(r);i.forEach(e=>n.add(e)),this.expanded=n,this.saveExpanded();for(let e of[`/`,...i])await this.listing(e);let a=this.listings.get(j(t)),o=a?.state===`ready`?a.entries.find(e=>e.path===t&&!e.isDir):void 0;A(window.location.hash)===t&&(this.openFile=o??null,o&&(this.focused=o.path,await this.updateComplete,this.focusedRow()?.scrollIntoView({block:`nearest`})))}}get username(){return this.settingsStore?.getState().loginUsername||``}connectedCallback(){super.connectedCallback(),window.addEventListener(`hashchange`,this.onHashChange),window.addEventListener(`resize`,this.onResize),this.restoreFor(this.username),this.listings.has(`/`)||this.load(`/`),this.onHashChange()}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(`hashchange`,this.onHashChange),window.removeEventListener(`resize`,this.onResize)}restoreFor(e){if(!e||e===this.restoredFor)return;this.restoredFor=e,this.treeWidth=Math.min(T,Math.max(w,M(E(e),300)));let t=M(D(e),[]);this.expanded=new Set([`/`,...t]);for(let e of t)this.listings.has(e)||this.load(e)}saveExpanded(){this.username&&N(D(this.username),[...this.expanded].filter(e=>e!==`/`))}t(e,t){let n=this.i18nStore?.t(e);return n&&n!==e?n:t}async load(e){this.listings=new Map(this.listings).set(e,{state:`loading`});let t={state:`error`};try{let n=await p(`/files/list?path=${encodeURIComponent(e)}`);if(n.ok&&(t={state:`ready`,entries:(await n.json()).entries}),n.status===404&&e===`/`){let e=await n.json().catch(()=>({}));this.notConfigured=e?.error===`files_not_configured`}else e===`/`&&(this.notConfigured=!1);if(n.status===404&&e!==`/`){let n=new Map(this.listings);n.delete(e),this.listings=n;let r=new Set(this.expanded);return r.delete(e),this.expanded=r,this.saveExpanded(),t}}catch(e){console.error(`files: listing failed`,e)}return this.listings=new Map(this.listings).set(e,t),e===`/`&&!this.pageReady&&(this.pageReady=!0,_(this),g()&&m()),t}async listing(e){let t=this.listings.get(e);return t&&t.state===`ready`?t:this.load(e)}open(e){this.focused=e.path,this.openFile?.path!==e.path&&(this.openFile=e,this.isMobile||!this.pushedFile?(window.location.hash=k(e.path),this.pushedFile=!0):history.replaceState(history.state,``,k(e.path)))}back(){this.pushedFile?history.back():window.location.hash=`#/files`}toggle(e,t){let n=new Set(this.expanded);if(!(t??!n.has(e.path)))n.delete(e.path);else{n.add(e.path);let t=this.listings.get(e.path);t&&t.state!==`error`||this.load(e.path)}this.expanded=n,this.focused=e.path,this.saveExpanded()}visibleRows(){let e=[],t=n=>{let r=this.listings.get(n);if(r?.state===`ready`)for(let i of r.entries)e.push({entry:i,parent:n}),i.isDir&&this.expanded.has(i.path)&&t(i.path)};return t(`/`),e}focusedRow(){return this.renderRoot.querySelector(`.row.focused`)}onTreeKey(e){let t=this.visibleRows();if(!t.length)return;let n=t.findIndex(e=>e.entry.path===this.focused),r=n>=0?t[n]:null,i=e=>{let n=t[Math.max(0,Math.min(t.length-1,e))];this.focused=n.entry.path};switch(e.key){case`ArrowDown`:i(n+1);break;case`ArrowUp`:i(n<0?0:n-1);break;case`Home`:i(0);break;case`End`:i(t.length-1);break;case`ArrowRight`:if(!r){i(0);break}r.entry.isDir&&!this.expanded.has(r.entry.path)?this.toggle(r.entry,!0):r.entry.isDir&&t[n+1]?.parent===r.entry.path&&i(n+1);break;case`ArrowLeft`:if(!r)break;r.entry.isDir&&this.expanded.has(r.entry.path)?this.toggle(r.entry,!1):r.parent!==`/`&&(this.focused=r.parent);break;case`Enter`:case` `:if(!r)break;r.entry.isDir?this.toggle(r.entry):this.open(r.entry);break;default:return}e.preventDefault(),this.updateComplete.then(()=>this.focusedRow()?.scrollIntoView({block:`nearest`}))}targetDir(){let e=this.visibleRows().find(e=>e.entry.path===this.focused);return e?e.entry.isDir?e.entry.path:e.parent:`/`}dirLabel(e){return e===`/`?this.t(`files.teamFolder`,`Team folder`):e.slice(e.lastIndexOf(`/`)+1)}async refresh(e){e!==`/`&&(this.expanded=new Set(this.expanded).add(e),this.saveExpanded()),await this.load(e)}pickFiles(){let e=this.renderRoot.querySelector(`input.picker`);e&&(e.dataset.dir=this.targetDir(),e.value=``,e.click())}onPicked(e){let t=e.target,n=Array.from(t.files??[]);n.length&&this.upload(t.dataset.dir||`/`,n)}async upload(e,t,n=!1){this.replaceAsk=null,this.uploading=!0;let r=t.length;this.status={text:this.t(`files.uploading`,`Uploading…`)+` ${r===1?t[0].name:r+` files`}`};let i=new FormData;for(let e of t)i.append(`file`,e,e.name);try{let a=await p(`/files/upload?path=${encodeURIComponent(e)}${n?`&overwrite=1`:``}`,{method:`POST`,body:i},18e5);if(a.status===409){let{name:n}=await a.json();this.status=null,this.replaceAsk={dir:e,files:t,name:n},await this.refresh(e);return}if(!a.ok){let e=(await a.json().catch(()=>({})))?.error;this.status={text:`${this.t(`files.uploadFailed`,`Upload failed`)}${e?`: `+e:``}`,error:!0};return}await this.refresh(e),this.status={text:`${this.t(`files.uploaded`,`Uploaded to`)} ${this.dirLabel(e)}: ${r===1?t[0].name:r+` files`}`}}catch(e){console.error(`files: upload failed`,e),this.status={text:this.t(`files.uploadFailed`,`Upload failed`),error:!0}}finally{this.uploading=!1}}async createFolder(e){let t=this.newFolderIn??`/`;this.newFolderError=``;let n=await p(`/files/folder`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({path:t,name:e.trim()})}).catch(()=>null);if(!n||!n.ok){this.newFolderError=n?.status===409?this.t(`files.folderExists`,`Something with that name is already there`):n?.status===400?this.t(`files.badName`,`That name cannot be used`):this.t(`files.folderFailed`,`Could not create the folder`);return}let r=await n.json();this.newFolderIn=null,await this.refresh(t),this.focused=r.path,this.status={text:`${this.t(`files.folderCreated`,`Created folder`)} ${r.name}`}}dropDirFor(e){if(!e.dataTransfer||!Array.from(e.dataTransfer.types).includes(`Files`))return null;let t=e.composedPath().find(e=>e instanceof HTMLElement&&e.dataset?.path!==void 0);return t?t.dataset.dir===`true`?t.dataset.path:j(t.dataset.path):`/`}onDragOver(e){let t=this.dropDirFor(e);t!==null&&(e.preventDefault(),e.dataTransfer.dropEffect=`copy`,this.dropTarget!==t&&(this.dropTarget=t))}onDrop(e){let t=this.dropDirFor(e);if(this.dropTarget=null,t===null)return;e.preventDefault();let n=Array.from(e.dataTransfer.files);n.length&&this.upload(t,n)}startDrag(e){e.preventDefault();let t=e.currentTarget;t.setPointerCapture(e.pointerId);let n=e.clientX,r=this.treeWidth,i=getComputedStyle(this).direction===`rtl`?-1:1;this.dragging=!0;let a=e=>{this.treeWidth=Math.min(T,Math.max(w,r+(e.clientX-n)*i))},o=()=>{this.dragging=!1,t.removeEventListener(`pointermove`,a),t.removeEventListener(`pointerup`,o),t.removeEventListener(`pointercancel`,o),this.username&&N(E(this.username),this.treeWidth)};t.addEventListener(`pointermove`,a),t.addEventListener(`pointerup`,o),t.addEventListener(`pointercancel`,o)}onDividerKey(e){let t=e.key===`ArrowLeft`?-16:e.key===`ArrowRight`?16:0;t&&(e.preventDefault(),this.treeWidth=Math.min(T,Math.max(w,this.treeWidth+t)),this.username&&N(E(this.username),this.treeWidth))}renderChildren(e,t){let n=this.listings.get(e),r=`--depth: ${t}`;return!n||n.state===`loading`?a`<div class="row muted" style=${r}>${this.t(`files.loading`,`Loading…`)}</div>`:n.state===`error`?a`<div class="row error" style=${r}>${this.t(`files.loadFailed`,`Could not load this folder`)}</div>`:n.entries.length?a`${n.entries.map(e=>this.renderEntry(e,t))}`:t===0?a`<div class="row muted" style=${r}>${this.t(`files.empty`,`Empty folder`)}</div>`:o}renderEntry(e,t){let n=e.isDir&&this.expanded.has(e.path),r=[`row`,e.path===this.focused?`focused`:``,this.openFile?.path===e.path?`active`:``,e.isDir&&this.dropTarget===e.path?`drop`:``].join(` `);return a`
      <div
        class=${r}
        data-path=${e.path}
        data-dir=${String(e.isDir)}
        role="treeitem"
        aria-level=${t+1}
        aria-expanded=${e.isDir?String(n):o}
        aria-selected=${this.openFile?.path===e.path?`true`:`false`}
        title=${e.name}
        style="--depth: ${t}"
        @click=${()=>e.isDir?this.toggle(e):this.open(e)}
      >
        <span class="twisty">${e.isDir?d(n?`caretDown`:`caretRight`):o}</span>
        <span class="icon">${d(e.isDir?n?`folderOpen`:`folder`:C(e.name))}</span>
        <span class="name">${e.name}</span>
      </div>
      ${n?this.renderChildren(e.path,t+1):o}
    `}renderViewer(){let e=this.openFile;if(!e)return a`<div class="placeholder">${this.t(`files.selectFile`,`Select a file to view it here`)}</div>`;let t=y(e.name),n;return n=b.has(t)?a`<div class="image-wrap"><img src=${v(e.path)} alt=${e.name} /></div>`:x.has(t)?t===`pdf`?a`<iframe src=${v(e.path)} title=${e.name}></iframe>`:a`<iframe src=${v(e.path)} title=${e.name} sandbox="allow-downloads"></iframe>`:S.has(t)?t===`mp3`||t===`ogg`?a`<div class="image-wrap"><audio controls src=${v(e.path)}></audio></div>`:a`<div class="image-wrap"><video controls src=${v(e.path)}></video></div>`:a`<div class="placeholder">
        <span class="big-icon">${d(C(e.name))}</span>
        <div>${this.t(`files.noPreview`,`No preview for this kind of file`)}</div>
        <a class="download big" href=${v(e.path,!0)} download=${e.name}>
          ${d(`downloadSimple`)}<span>${this.t(`files.download`,`Download`)}</span>
        </a>
      </div>`,a`
      <div class="viewer-bar">
        ${this.isMobile?a`<alps-icon-btn class="back" icon="arrowLeft" title=${this.t(`files.back`,`Back to files`)} @click=${()=>this.back()}></alps-icon-btn>`:a`<span class="icon">${d(C(e.name))}</span>`}
        <span class="viewer-path" title=${e.path}>
          ${this.isMobile?e.name:e.path.slice(1).split(`/`).join(` › `)}
        </span>
        <span class="muted size">${c(e.size,this.i18nStore)}</span>
        <a class="download" href=${v(e.path,!0)} download=${e.name} title=${this.t(`files.download`,`Download`)}>
          ${d(`downloadSimple`)}<span class="download-label">${this.t(`files.download`,`Download`)}</span>
        </a>
      </div>
      ${n}
    `}render(){this.restoreFor(this.username);let e=this.isMobile&&!!this.openFile;return a`
      <app-header currentTab="files" .username=${this.username} .isMobile=${this.isMobile}></app-header>
      <div class="layout ${this.isMobile?`mobile`:``} ${e?`reading`:``} ${this.dragging?`dragging`:``}"
           style=${this.isMobile?``:`--tree-width: ${this.treeWidth}px`}>
        <nav class="tree" role="tree" tabindex="0" aria-label=${this.t(`navigation.files`,`Files`)}
             @keydown=${this.onTreeKey}
             @focus=${()=>{this.focused||=this.visibleRows()[0]?.entry.path??``}}
             @dragover=${this.onDragOver}
             @dragleave=${e=>{e.target===e.currentTarget&&(this.dropTarget=null)}}
             @drop=${this.onDrop}>
          <div class="tree-heading ${this.dropTarget===`/`?`drop`:``}">
            <span class="heading-label">${this.t(`files.teamFolder`,`Team folder`)}</span>
            <alps-icon-btn icon="folderPlus" title=${`${this.t(`files.newFolder`,`New folder`)} (${this.dirLabel(this.targetDir())})`}
              @click=${e=>{e.stopPropagation(),this.newFolderError=``,this.newFolderIn=this.targetDir()}}></alps-icon-btn>
            <alps-icon-btn class="upload-btn" icon="downloadSimple" ?disabled=${this.uploading}
              title=${`${this.t(`files.upload`,`Upload files`)} (${this.dirLabel(this.targetDir())})`}
              @click=${e=>{e.stopPropagation(),this.pickFiles()}}></alps-icon-btn>
          </div>
          ${this.notConfigured?a`<div class="not-configured">
            <p>${this.t(`files.notConfigured`,`No folder is set up yet.`)}</p>
            <a href="#/settings/files">${this.t(`files.setUp`,`Set up Files`)}</a>
          </div>`:this.renderChildren(`/`,0)}
          <div class="tree-spacer"></div>
        </nav>
        <input class="picker" type="file" multiple hidden @change=${this.onPicked} />
        ${this.isMobile?o:a`
          <div class="divider ${this.dragging?`dragging`:``}" role="separator" aria-orientation="vertical"
               aria-valuemin=${w} aria-valuemax=${T} aria-valuenow=${this.treeWidth} tabindex="0"
               aria-label=${this.t(`files.resize`,`Resize the folder list`)}
               @pointerdown=${this.startDrag} @keydown=${this.onDividerKey}
               @dblclick=${()=>{this.treeWidth=300,this.username&&N(E(this.username),300)}}></div>
        `}
        <main class="viewer">${this.renderViewer()}</main>
      </div>
      ${this.status?a`<div class="files-toast ${this.status.error?`error`:``}" role="status">
        <span>${this.status.text}</span>
        ${this.uploading?o:a`<alps-icon-btn icon="x" title=${this.t(`files.dismiss`,`Dismiss`)} @click=${()=>this.status=null}></alps-icon-btn>`}
      </div>`:o}
      ${this.newFolderIn===null?o:a`<ui-prompt
          heading=${`${this.t(`files.newFolder`,`New folder`)} · ${this.dirLabel(this.newFolderIn)}`}
          confirmText=${this.t(`files.create`,`Create`)}
          .fields=${[{id:`name`,label:this.t(`files.folderName`,`Folder name`),autofocus:!0}]}
          .errors=${this.newFolderError?{name:this.newFolderError}:{}}
          @submit=${e=>void this.createFolder(String(e.detail.name??``))}
          @cancel=${()=>this.newFolderIn=null}></ui-prompt>`}
      ${this.replaceAsk?a`<ui-confirm
          heading=${this.t(`files.replaceHeading`,`Replace file?`)}
          message=${`"${this.replaceAsk.name}" ${this.t(`files.replaceMessage`,`is already in this folder. Replace it with the one you are uploading?`)}`}
          confirmText=${this.t(`files.replace`,`Replace`)}
          isDanger
          @confirm=${()=>{let e=this.replaceAsk;this.upload(e.dir,e.files,!0)}}
          @cancel=${()=>this.replaceAsk=null}></ui-confirm>`:o}
    `}static{this.styles=[l,e`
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
  `]}};u([r({context:s})],P.prototype,`i18nStore`,void 0),u([r({context:f})],P.prototype,`settingsStore`,void 0),u([n()],P.prototype,`listings`,void 0),u([n()],P.prototype,`expanded`,void 0),u([n()],P.prototype,`openFile`,void 0),u([n()],P.prototype,`focused`,void 0),u([n()],P.prototype,`treeWidth`,void 0),u([n()],P.prototype,`dragging`,void 0),u([n()],P.prototype,`isMobile`,void 0),u([n()],P.prototype,`newFolderIn`,void 0),u([n()],P.prototype,`newFolderError`,void 0),u([n()],P.prototype,`replaceAsk`,void 0),u([n()],P.prototype,`status`,void 0),u([n()],P.prototype,`dropTarget`,void 0),u([n()],P.prototype,`uploading`,void 0),u([n()],P.prototype,`notConfigured`,void 0),P=u([t(`files-page`)],P);export{P as FilesPage};