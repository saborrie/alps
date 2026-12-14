import{C as e,d as t,l as n,m as r,u as i,v as a,x as o,y as s}from"./lit-L0IAGrW1.js";import{b as c,i as l,m as u,t as d}from"./alps-button-B5zl7KGr.js";import{i as f}from"./fetch-utils-DMzYTLB_.js";import"./index-zzB2bteC.js";import"./ui-modal-DtqBPs8e.js";import{t as p}from"./decorate-B3KLIx2E.js";var m=class extends a{constructor(...e){super(...e),this.open=!1,this.listings=new Map,this.expanded=new Set([`/`]),this.picked=new Map,this.fetching=!1,this.error=``}t(e,t){let n=this.i18nStore?.t(e);return n&&n!==e?n:t}show(){this.open=!0,this.picked=new Map,this.error=``,this.listings.get(`/`)?.state!==`ready`&&this.load(`/`)}close(){this.fetching||(this.open=!1)}async load(e){this.listings=new Map(this.listings).set(e,{state:`loading`});let t={state:`error`};try{let n=await f(`/files/list?path=${encodeURIComponent(e)}`);n.ok&&(t={state:`ready`,entries:(await n.json()).entries})}catch(e){console.error(`files: listing failed`,e)}this.listings=new Map(this.listings).set(e,t)}toggleDir(e){let t=new Set(this.expanded);if(t.has(e.path))t.delete(e.path);else{t.add(e.path);let n=this.listings.get(e.path);n&&n.state!==`error`||this.load(e.path)}this.expanded=t}togglePick(e){let t=new Map(this.picked);t.has(e.path)?t.delete(e.path):t.set(e.path,e),this.picked=t}async attach(){if(this.composer&&this.picked.size){this.fetching=!0,this.error=``;try{let e=[];for(let t of this.picked.values()){let n=await f(`/files/content?path=${encodeURIComponent(t.path)}&download=1`,{},6e5);if(!n.ok)throw Error(`${t.name}: ${n.status}`);let r=await n.blob();e.push(new File([r],t.name,{type:r.type||`application/octet-stream`}))}this.composer.attachFiles(e),this.fetching=!1,this.open=!1}catch(e){console.error(`files: attach failed`,e),this.error=this.t(`files.attachFailed`,`Could not fetch a file from the folder`),this.fetching=!1}}}renderChildren(e,t){let n=this.listings.get(e);return!n||n.state===`loading`?o`<div class="row muted" style="--depth: ${t}">${this.t(`files.loading`,`Loading…`)}</div>`:n.state===`error`?o`<div class="row muted" style="--depth: ${t}">${this.t(`files.loadFailed`,`Could not load this folder`)}</div>`:o`${n.entries.map(e=>{let n=e.isDir&&this.expanded.has(e.path),r=this.picked.has(e.path);return o`
        <div class="row ${r?`picked`:``}" style="--depth: ${t}" title=${e.name}
             role=${e.isDir?`treeitem`:`option`} aria-selected=${e.isDir?s:String(r)}
             @click=${()=>e.isDir?this.toggleDir(e):this.togglePick(e)}>
          <span class="twisty">${e.isDir?c(n?`caretDown`:`caretRight`):r?c(`check`):s}</span>
          <span class="icon">${c(e.isDir?n?`folderOpen`:`folder`:`file`)}</span>
          <span class="name">${e.name}</span>
          ${e.isDir?s:o`<span class="size">${u(e.size,this.i18nStore)}</span>`}
        </div>
        ${n?this.renderChildren(e.path,t+1):s}
      `})}`}render(){let e=this.picked.size;return o`
      <alps-icon-btn icon="folder" title=${this.t(`files.attachFromFiles`,`Attach from Files`)} @click=${()=>this.show()}></alps-icon-btn>
      ${this.open?o`
        <ui-modal .heading=${this.t(`files.attachFromFiles`,`Attach from Files`)} width="560px"
                  .dismissible=${!this.fetching} @cancel=${()=>this.close()}>
          <div class="tree" role="tree">${this.renderChildren(`/`,0)}</div>
          ${this.error?o`<p class="error-text">${this.error}</p>`:s}
          <div slot="actions" class="actions">
            <alps-button variant="text" ?disabled=${this.fetching} @click=${()=>this.close()}>${this.t(`general.cancel`,`Cancel`)}</alps-button>
            <alps-button variant="normal" ?disabled=${!e||this.fetching} @click=${()=>void this.attach()}>
              ${this.fetching?this.t(`files.fetching`,`Fetching…`):`${this.t(`files.attach`,`Attach`)}${e?` (${e})`:``}`}
            </alps-button>
          </div>
        </ui-modal>
      `:s}
    `}static{this.styles=[d,e`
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
  `]}};p([r({context:l})],m.prototype,`i18nStore`,void 0),p([i({attribute:!1})],m.prototype,`composer`,void 0),p([n()],m.prototype,`open`,void 0),p([n()],m.prototype,`listings`,void 0),p([n()],m.prototype,`expanded`,void 0),p([n()],m.prototype,`picked`,void 0),p([n()],m.prototype,`fetching`,void 0),p([n()],m.prototype,`error`,void 0),m=p([t(`files-attach-button`)],m);export{m as FilesAttachButton};