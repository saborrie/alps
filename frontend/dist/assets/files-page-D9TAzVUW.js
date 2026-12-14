import{C as e,d as t,l as n,m as r,v as i,x as a,y as o}from"./lit-L0IAGrW1.js";import{a as s,t as c,x as l}from"./alps-button-B-oCqtet.js";import{p as u}from"./settings-store-D_ayIsVN.js";import{i as d}from"./fetch-utils-Bwy0jcGP.js";import{c as f,l as p,r as m}from"./index-bOWRD-hV.js";var h=(e,t=!1)=>`/files/content?path=${encodeURIComponent(e)}${t?`&download=1`:``}`,g=e=>e.slice(e.lastIndexOf(`.`)+1).toLowerCase(),_=new Set([`png`,`jpg`,`jpeg`,`gif`,`webp`]),v=new Set([`pdf`,`txt`,`log`,`csv`,`md`,`markdown`]),y=new Set([`mp3`,`ogg`,`mp4`,`webm`]);function b(e){let t=g(e);return _.has(t)||t===`svg`||t===`heic`?`image`:t===`pdf`?`filePdf`:[`doc`,`docx`,`odt`,`rtf`].includes(t)?`fileDoc`:[`xls`,`xlsx`,`ods`,`csv`].includes(t)?`fileXls`:[`ppt`,`pptx`,`odp`].includes(t)?`filePpt`:[`zip`,`7z`,`gz`,`tar`,`rar`].includes(t)?`fileArchive`:[`mp3`,`ogg`,`wav`,`m4a`].includes(t)?`fileAudio`:[`mp4`,`webm`,`mov`,`avi`].includes(t)?`fileVideo`:[`txt`,`md`,`markdown`,`log`].includes(t)?`fileText`:`file`}function x(e){return e<1024?`${e} B`:e<1048576?`${(e/1024).toFixed(0)} KB`:`${(e/1024/1024).toFixed(1)} MB`}var S=class extends i{constructor(...e){super(...e),this.pageReady=!1,this.listings=new Map,this.expanded=new Set([`/`]),this.openFile=null,this.focused=``}get username(){return this.settingsStore?.getState().loginUsername||``}connectedCallback(){super.connectedCallback(),this.listings.has(`/`)||this.load(`/`)}t(e,t){let n=this.i18nStore?.t(e);return n&&n!==e?n:t}async load(e){this.listings=new Map(this.listings).set(e,{state:`loading`});let t={state:`error`};try{let n=await d(`/files/list?path=${encodeURIComponent(e)}`);n.ok&&(t={state:`ready`,entries:(await n.json()).entries})}catch(e){console.error(`files: listing failed`,e)}this.listings=new Map(this.listings).set(e,t),e===`/`&&!this.pageReady&&(this.pageReady=!0,m(this),p()&&f())}toggle(e){let t=new Set(this.expanded);if(t.has(e.path))t.delete(e.path);else{t.add(e.path);let n=this.listings.get(e.path);n&&n.state!==`error`||this.load(e.path)}this.expanded=t,this.focused=e.path}open(e){this.openFile=e,this.focused=e.path}renderChildren(e,t){let n=this.listings.get(e),r=`padding-inline-start: ${8+t*12}px`;return!n||n.state===`loading`?a`<div class="row muted" style=${r}>${this.t(`files.loading`,`Loading…`)}</div>`:n.state===`error`?a`<div class="row error" style=${r}>${this.t(`files.loadFailed`,`Could not load this folder`)}</div>`:n.entries.length?a`${n.entries.map(e=>this.renderEntry(e,t))}`:t===0?a`<div class="row muted" style=${r}>${this.t(`files.empty`,`Empty folder`)}</div>`:o}renderEntry(e,t){let n=e.isDir&&this.expanded.has(e.path),r=[`row`,e.path===this.focused?`focused`:``,this.openFile?.path===e.path?`active`:``].join(` `);return a`
      <div
        class=${r}
        role="treeitem"
        aria-expanded=${e.isDir?String(n):o}
        title=${e.name}
        style="padding-inline-start: ${8+t*12}px"
        @click=${()=>e.isDir?this.toggle(e):this.open(e)}
      >
        <span class="twisty">${e.isDir?l(n?`caretDown`:`caretRight`):o}</span>
        <span class="icon">${l(e.isDir?n?`folderOpen`:`folder`:b(e.name))}</span>
        <span class="name">${e.name}</span>
      </div>
      ${n?this.renderChildren(e.path,t+1):o}
    `}renderViewer(){let e=this.openFile;if(!e)return a`<div class="placeholder">${this.t(`files.selectFile`,`Select a file to view it here`)}</div>`;let t=g(e.name),n;return n=_.has(t)?a`<div class="image-wrap"><img src=${h(e.path)} alt=${e.name} /></div>`:v.has(t)?t===`pdf`?a`<iframe src=${h(e.path)} title=${e.name}></iframe>`:a`<iframe src=${h(e.path)} title=${e.name} sandbox="allow-downloads"></iframe>`:y.has(t)?t===`mp3`||t===`ogg`?a`<div class="image-wrap"><audio controls src=${h(e.path)}></audio></div>`:a`<div class="image-wrap"><video controls src=${h(e.path)}></video></div>`:a`<div class="placeholder">
        <span class="big-icon">${l(b(e.name))}</span>
        <div>${this.t(`files.noPreview`,`No preview for this kind of file`)}</div>
      </div>`,a`
      <div class="viewer-bar">
        <span class="icon">${l(b(e.name))}</span>
        <span class="viewer-path" title=${e.path}>${e.path.slice(1).split(`/`).join(` › `)}</span>
        <span class="muted">${x(e.size)}</span>
        <a class="download" href=${h(e.path,!0)} download=${e.name}>
          ${l(`downloadSimple`)}<span>${this.t(`files.download`,`Download`)}</span>
        </a>
      </div>
      ${n}
    `}render(){return a`
      <app-header currentTab="files" .username=${this.username}></app-header>
      <div class="layout">
        <nav class="tree" role="tree" aria-label=${this.t(`navigation.files`,`Files`)}>
          <div class="tree-heading">${this.t(`files.teamFolder`,`Team folder`)}</div>
          ${this.renderChildren(`/`,0)}
        </nav>
        <main class="viewer">${this.renderViewer()}</main>
      </div>
    `}static{this.styles=e`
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
  `}};c([r({context:s})],S.prototype,`i18nStore`,void 0),c([r({context:u})],S.prototype,`settingsStore`,void 0),c([n()],S.prototype,`listings`,void 0),c([n()],S.prototype,`expanded`,void 0),c([n()],S.prototype,`openFile`,void 0),c([n()],S.prototype,`focused`,void 0),S=c([t(`files-page`)],S);export{S as FilesPage};