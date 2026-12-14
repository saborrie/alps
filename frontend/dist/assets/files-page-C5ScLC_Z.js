const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/markdown-D_zFVEHq.js","assets/rolldown-runtime-COiEfhsA.js","assets/docx-B7sj1rkA.js","assets/text-editor-BsnLXF8M.js","assets/lit-L0IAGrW1.js","assets/code-editor-CT_4UIaA.js","assets/decorate-B3KLIx2E.js"])))=>i.map(i=>d[i]);
import{i as e}from"./rolldown-runtime-COiEfhsA.js";import{C as t,d as n,l as r,m as i,v as a,x as o,y as s}from"./lit-L0IAGrW1.js";import{b as c,i as l,m as u,o as d,t as f}from"./alps-button-CYc8xN0T.js";import{p}from"./settings-store-SFTWoKJV.js";import{i as m}from"./fetch-utils-DV3j-OTm.js";import{c as h,f as g,l as _,r as v}from"./index-DjcXRmA_.js";import"./ui-modal-9nvp10GP.js";import{t as y}from"./decorate-B3KLIx2E.js";var b=`allow-popups allow-popups-to-escape-sandbox`,x=`default-src 'none'; img-src data:; style-src 'unsafe-inline'; font-src data:`;function S(e,t,n,r){return`<!doctype html><html><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${x}">
<meta name="color-scheme" content="${n.dark?`dark`:`light`}">
<base target="_blank">
<style>
:root { color-scheme: ${n.dark?`dark`:`light`}; --bg: ${n.bg}; --fg: ${n.fg}; --muted: ${n.muted}; --border: ${n.border}; --accent: ${n.accent}; }
html, body { margin: 0; background: var(--bg); color: var(--fg); }
${r}
</style>${e}</head><body>${t}</body></html>`}var C=`
body { font: 15px/1.6 Inter, system-ui, sans-serif; padding: 24px clamp(16px, 5vw, 48px) 48px; }
main { max-width: 72ch; margin: 0 auto; }
h1, h2, h3, h4 { line-height: 1.25; margin: 1.6em 0 0.5em; text-wrap: balance; }
h1 { font-size: 1.8em; margin-top: 0.4em; }
h2 { font-size: 1.4em; padding-bottom: 0.2em; border-bottom: 1px solid var(--border); }
h3 { font-size: 1.15em; }
p, ul, ol, blockquote, pre, table { margin: 0 0 1em; }
a { color: var(--accent); }
code { font: 0.9em ui-monospace, SFMono-Regular, Menlo, monospace; background: color-mix(in srgb, var(--fg) 8%, transparent); padding: 0.1em 0.3em; border-radius: 4px; }
pre { background: color-mix(in srgb, var(--fg) 6%, transparent); padding: 12px 14px; border-radius: 6px; overflow-x: auto; }
pre code { background: none; padding: 0; }
blockquote { margin-inline: 0; padding-inline-start: 14px; border-inline-start: 3px solid var(--border); color: var(--muted); }
table { border-collapse: collapse; display: block; overflow-x: auto; }
th, td { border: 1px solid var(--border); padding: 6px 10px; text-align: start; }
th { background: color-mix(in srgb, var(--fg) 5%, transparent); }
hr { border: 0; border-top: 1px solid var(--border); margin: 2em 0; }
img { max-width: 100%; }
li + li { margin-top: 0.2em; }
li > input:first-child { margin-inline-end: 0.4em; }
`,w=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`);async function T(t,n){let{Marked:r}=await d(async()=>{let{Marked:t}=await import(`./markdown-D_zFVEHq.js`).then(t=>e(t.t()));return{Marked:t}},__vite__mapDeps([0,1]));return S(``,`<main>${new r({gfm:!0,async:!1,renderer:{html:e=>w(e.text)}}).parse(t)}</main>`,n,C)}var E=`
body { padding: 0; }
.docx-wrapper { background: var(--wrap) !important; padding: 24px 12px !important; }
.docx-wrapper > section.docx { box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25) !important; margin-bottom: 24px !important; }
@media (max-width: 860px) {
  .docx-wrapper { padding: 8px !important; }
  .docx-wrapper > section.docx { width: auto !important; min-height: 0 !important; padding: 24px 16px !important; }
}
`;async function D(e,t){let{renderAsync:n}=await d(async()=>{let{renderAsync:e}=await import(`./docx-B7sj1rkA.js`).then(e=>e.t);return{renderAsync:e}},__vite__mapDeps([2,1])),r=document.createElement(`div`),i=document.createElement(`div`);await n(e,r,i,{className:`docx`,inWrapper:!0,breakPages:!0,ignoreLastRenderedPageBreak:!0,renderHeaders:!0,renderFooters:!0,renderFootnotes:!0,renderEndnotes:!0,useBase64URL:!0,experimental:!1});let a=t.dark?`#2a2c31`:`#eef0f3`;return S(i.innerHTML,r.innerHTML,t,`:root { --wrap: ${a}; color-scheme: light; } html, body { background: var(--wrap); color: #000; }`+E)}var O=(e,t=!1)=>`/files/content?path=${encodeURIComponent(e)}${t?`&download=1`:``}`,k=e=>e.slice(e.lastIndexOf(`.`)+1).toLowerCase(),A=new Set([`png`,`jpg`,`jpeg`,`gif`,`webp`]),j=new Set([`md`,`markdown`]),M=new Set([`txt`,`log`,`csv`,`tsv`,`json`,`xml`,`yml`,`yaml`,`ini`,`conf`,`toml`,`html`,`htm`,`css`,`js`,`ts`,`py`,`sh`,`eml`,`vcf`,`ics`]),N=new Set([`docx`]),P={text:4<<20,docx:30<<20},F={doc:`Word`,docx:`Word`,docm:`Word`,dot:`Word`,dotx:`Word`,rtf:`Word`,odt:`Word`,xls:`Excel`,xlsx:`Excel`,xlsm:`Excel`,xlt:`Excel`,xltx:`Excel`,ods:`Excel`,ppt:`PowerPoint`,pptx:`PowerPoint`,pptm:`PowerPoint`,pps:`PowerPoint`,ppsx:`PowerPoint`,odp:`PowerPoint`},I=`application/x-alps-files-path`,L=(e,t)=>e===t||e.startsWith(t+`/`),R=(e,t,n)=>L(e,t)?n+e.slice(t.length):e,z=new Set([`mp3`,`ogg`,`mp4`,`webm`]);function B(e){let t=k(e);return A.has(t)||t===`svg`||t===`heic`?`image`:t===`pdf`?`filePdf`:[`doc`,`docx`,`odt`,`rtf`].includes(t)?`fileDoc`:[`xls`,`xlsx`,`ods`,`csv`].includes(t)?`fileXls`:[`ppt`,`pptx`,`odp`].includes(t)?`filePpt`:[`zip`,`7z`,`gz`,`tar`,`rar`].includes(t)?`fileArchive`:[`mp3`,`ogg`,`wav`,`m4a`].includes(t)?`fileAudio`:[`mp4`,`webm`,`mov`,`avi`].includes(t)?`fileVideo`:[`txt`,`md`,`markdown`,`log`].includes(t)?`fileText`:M.has(t)?`fileCode`:`file`}var V=180,H=640,U=e=>`alps_files_tree_width_${e}`,W=e=>`alps_files_expanded_${e}`,G=/^#\/files(?:\/(.*))?$/,K=e=>`#/files`+(e===`/`?``:e.split(`/`).map(encodeURIComponent).join(`/`));function q(e){let t=G.exec(e);if(!t)return null;if(!t[1])return`/`;try{return`/`+t[1].split(`/`).filter(Boolean).map(decodeURIComponent).join(`/`)}catch{return`/`}}var J=e=>e.slice(0,e.lastIndexOf(`/`))||`/`;function Y(e,t){try{let n=localStorage.getItem(e);return n===null?t:JSON.parse(n)}catch{return t}}function X(e,t){try{localStorage.setItem(e,JSON.stringify(t))}catch{}}var Z=class extends a{constructor(...e){super(...e),this.pageReady=!1,this.listings=new Map,this.expanded=new Set([`/`]),this.openFile=null,this.focused=``,this.treeWidth=300,this.dragging=!1,this.isMobile=window.innerWidth<=768,this.newFolderIn=null,this.newFolderError=``,this.replaceAsk=null,this.status=null,this.dropTarget=null,this.uploading=!1,this.menu=null,this.renameOf=null,this.renameError=``,this.moveOf=null,this.moveTo=`/`,this.moveOpen=new Set([`/`]),this.moveError=``,this.deleteOf=null,this.busy=!1,this.draggingPath=null,this.preview=null,this.editing=null,this.editPreview=!1,this.editPreviewDoc=``,this.conflictAsk=!1,this.discardAsk=null,this.notConfigured=!1,this.restoredFor=``,this.pushedFile=!1,this.onSaveKey=e=>{this.editing&&(e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()===`s`&&(e.preventDefault(),this.save())},this.onBeforeUnload=e=>{this.editing?.dirty&&e.preventDefault()},this.onOutsidePointer=e=>{if(!this.menu)return;let t=this.renderRoot.querySelector(`.menu`);t&&e.composedPath().includes(t)||(this.menu=null)},this.onResize=()=>{this.isMobile=window.innerWidth<=768},this.onHashChange=async()=>{let e=window.location.hash;if(g(e))return;let t=q(e);if(t===null)return;if(this.editing&&this.editing.path!==t){if(this.editing.dirty){let e=window.location.hash;history.replaceState(history.state,``,K(this.editing.path)),this.discardAsk=()=>{window.location.hash=e};return}this.editing=null}if(t===`/`){this.openFile=null,this.pushedFile=!1;return}if(this.openFile?.path===t)return;let n=new Set(this.expanded),r=J(t),i=[];for(;r!==`/`;)i.unshift(r),r=J(r);i.forEach(e=>n.add(e)),this.expanded=n,this.saveExpanded();for(let e of[`/`,...i])await this.listing(e);let a=this.listings.get(J(t)),o=a?.state===`ready`?a.entries.find(e=>e.path===t&&!e.isDir):void 0;q(window.location.hash)===t&&(this.openFile=o??null,o&&this.loadPreview(o),o&&(this.focused=o.path,await this.updateComplete,this.focusedRow()?.scrollIntoView({block:`nearest`})))}}get username(){return this.settingsStore?.getState().loginUsername||``}connectedCallback(){super.connectedCallback(),window.addEventListener(`hashchange`,this.onHashChange),window.addEventListener(`resize`,this.onResize),window.addEventListener(`pointerdown`,this.onOutsidePointer,!0),window.addEventListener(`beforeunload`,this.onBeforeUnload),window.addEventListener(`keydown`,this.onSaveKey),this.restoreFor(this.username),this.listings.has(`/`)||this.load(`/`),this.onHashChange()}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener(`hashchange`,this.onHashChange),window.removeEventListener(`resize`,this.onResize),window.removeEventListener(`pointerdown`,this.onOutsidePointer,!0),window.removeEventListener(`beforeunload`,this.onBeforeUnload),window.removeEventListener(`keydown`,this.onSaveKey)}restoreFor(e){if(!e||e===this.restoredFor)return;this.restoredFor=e,this.treeWidth=Math.min(H,Math.max(V,Y(U(e),300)));let t=Y(W(e),[]);this.expanded=new Set([`/`,...t]);for(let e of t)this.listings.has(e)||this.load(e)}saveExpanded(){this.username&&X(W(this.username),[...this.expanded].filter(e=>e!==`/`))}t(e,t){let n=this.i18nStore?.t(e);return n&&n!==e?n:t}async load(e){this.listings=new Map(this.listings).set(e,{state:`loading`});let t={state:`error`};try{let n=await m(`/files/list?path=${encodeURIComponent(e)}`);if(n.ok&&(t={state:`ready`,entries:(await n.json()).entries}),n.status===404&&e===`/`){let e=await n.json().catch(()=>({}));this.notConfigured=e?.error===`files_not_configured`}else e===`/`&&(this.notConfigured=!1);if(n.status===404&&e!==`/`){let n=new Map(this.listings);n.delete(e),this.listings=n;let r=new Set(this.expanded);return r.delete(e),this.expanded=r,this.saveExpanded(),t}}catch(e){console.error(`files: listing failed`,e)}return this.listings=new Map(this.listings).set(e,t),e===`/`&&!this.pageReady&&(this.pageReady=!0,v(this),_()&&h()),t}async listing(e){let t=this.listings.get(e);return t&&t.state===`ready`?t:this.load(e)}open(e){this.focused=e.path,this.openFile?.path!==e.path&&(this.editing?.dirty?this.discardAsk=()=>this.open(e):(this.editing=null,this.openFile=e,this.loadPreview(e),this.isMobile||!this.pushedFile?(window.location.hash=K(e.path),this.pushedFile=!0):history.replaceState(history.state,``,K(e.path))))}back(){this.editing?.dirty?this.discardAsk=()=>this.back():(this.editing=null,this.pushedFile?history.back():window.location.hash=`#/files`)}toggle(e,t){let n=new Set(this.expanded);if(!(t??!n.has(e.path)))n.delete(e.path);else{n.add(e.path);let t=this.listings.get(e.path);t&&t.state!==`error`||this.load(e.path)}this.expanded=n,this.focused=e.path,this.saveExpanded()}visibleRows(){let e=[],t=n=>{let r=this.listings.get(n);if(r?.state===`ready`)for(let i of r.entries)e.push({entry:i,parent:n}),i.isDir&&this.expanded.has(i.path)&&t(i.path)};return t(`/`),e}focusedRow(){return this.renderRoot.querySelector(`.row.focused`)}onTreeKey(e){let t=this.visibleRows();if(!t.length)return;let n=t.findIndex(e=>e.entry.path===this.focused),r=n>=0?t[n]:null,i=e=>{let n=t[Math.max(0,Math.min(t.length-1,e))];this.focused=n.entry.path};switch(e.key){case`ArrowDown`:i(n+1);break;case`ArrowUp`:i(n<0?0:n-1);break;case`Home`:i(0);break;case`End`:i(t.length-1);break;case`ArrowRight`:if(!r){i(0);break}r.entry.isDir&&!this.expanded.has(r.entry.path)?this.toggle(r.entry,!0):r.entry.isDir&&t[n+1]?.parent===r.entry.path&&i(n+1);break;case`ArrowLeft`:if(!r)break;r.entry.isDir&&this.expanded.has(r.entry.path)?this.toggle(r.entry,!1):r.parent!==`/`&&(this.focused=r.parent);break;case`F2`:r&&this.askRename(r.entry);break;case`Delete`:r&&(this.deleteOf=r.entry);break;case`ContextMenu`:r&&this.openMenuAtRow(r.entry);break;case`F10`:if(!e.shiftKey||!r)return;this.openMenuAtRow(r.entry);break;case`Enter`:case` `:if(!r)break;r.entry.isDir?this.toggle(r.entry):this.open(r.entry);break;default:return}e.preventDefault(),this.updateComplete.then(()=>this.focusedRow()?.scrollIntoView({block:`nearest`}))}targetDir(){let e=this.visibleRows().find(e=>e.entry.path===this.focused);return e?e.entry.isDir?e.entry.path:e.parent:`/`}dirLabel(e){return e===`/`?this.t(`files.teamFolder`,`Team folder`):e.slice(e.lastIndexOf(`/`)+1)}async refresh(e){e!==`/`&&(this.expanded=new Set(this.expanded).add(e),this.saveExpanded()),await this.load(e)}pickFiles(){let e=this.renderRoot.querySelector(`input.picker`);e&&(e.dataset.dir=this.targetDir(),e.value=``,e.click())}onPicked(e){let t=e.target,n=Array.from(t.files??[]);n.length&&this.upload(t.dataset.dir||`/`,n)}async upload(e,t,n=!1){this.replaceAsk=null,this.uploading=!0;let r=t.length;this.status={text:this.t(`files.uploading`,`Uploading…`)+` ${r===1?t[0].name:r+` files`}`};let i=new FormData;for(let e of t)i.append(`file`,e,e.name);try{let a=await m(`/files/upload?path=${encodeURIComponent(e)}${n?`&overwrite=1`:``}`,{method:`POST`,body:i},18e5);if(a.status===409){let{name:n}=await a.json();this.status=null,this.replaceAsk={dir:e,files:t,name:n},await this.refresh(e);return}if(!a.ok){let e=(await a.json().catch(()=>({})))?.error;this.status={text:`${this.t(`files.uploadFailed`,`Upload failed`)}${e?`: `+e:``}`,error:!0};return}await this.refresh(e),this.status={text:`${this.t(`files.uploaded`,`Uploaded to`)} ${this.dirLabel(e)}: ${r===1?t[0].name:r+` files`}`}}catch(e){console.error(`files: upload failed`,e),this.status={text:this.t(`files.uploadFailed`,`Upload failed`),error:!0}}finally{this.uploading=!1}}async createFolder(e){let t=this.newFolderIn??`/`;this.newFolderError=``;let n=await m(`/files/folder`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({path:t,name:e.trim()})}).catch(()=>null);if(!n||!n.ok){this.newFolderError=n?.status===409?this.t(`files.folderExists`,`Something with that name is already there`):n?.status===400?this.t(`files.badName`,`That name cannot be used`):this.t(`files.folderFailed`,`Could not create the folder`);return}let r=await n.json();this.newFolderIn=null,await this.refresh(t),this.focused=r.path,this.status={text:`${this.t(`files.folderCreated`,`Created folder`)} ${r.name}`}}dropDirFor(e){let t=Array.from(e.dataTransfer?.types??[]),n=t.includes(I)&&this.draggingPath;if(!n&&!t.includes(`Files`))return null;let r=e.composedPath().find(e=>e instanceof HTMLElement&&e.dataset?.path!==void 0),i=r?r.dataset.dir===`true`?r.dataset.path:J(r.dataset.path):`/`;return n&&(L(i,this.draggingPath)||J(this.draggingPath)===i)?null:i}onDragOver(e){let t=this.dropDirFor(e);t===null?this.dropTarget!==null&&(this.dropTarget=null):(e.preventDefault(),e.dataTransfer.dropEffect=this.draggingPath?`move`:`copy`,this.dropTarget!==t&&(this.dropTarget=t))}onDrop(e){let t=this.dropDirFor(e);if(this.dropTarget=null,t===null)return;if(e.preventDefault(),this.draggingPath){let e=this.entryAt(this.draggingPath);this.draggingPath=null,e&&this.move(e,t,e.name);return}let n=Array.from(e.dataTransfer.files);n.length&&this.upload(t,n)}onRowDragStart(e,t){e.dataTransfer&&(e.dataTransfer.setData(I,t.path),e.dataTransfer.effectAllowed=`move`,this.draggingPath=t.path,this.menu=null)}entryAt(e){let t=this.listings.get(J(e));return t?.state===`ready`?t.entries.find(t=>t.path===e):void 0}openMenuAtRow(e){let t=this.renderRoot.querySelector(`.row[data-path="${CSS.escape(e.path)}"]`)?.getBoundingClientRect();this.openMenu(e,t?t.left+24:40,t?t.bottom:80)}openMenu(e,t,n){this.focused=e.path,this.menu={entry:e,x:Math.min(t,window.innerWidth-190),y:Math.min(n,window.innerHeight-130)},this.updateComplete.then(()=>this.renderRoot.querySelector(`.menu button`)?.focus())}closeMenu(){this.menu=null,this.renderRoot.querySelector(`.tree`)?.focus()}onMenuKey(e){let t=Array.from(this.renderRoot.querySelectorAll(`.menu button`)),n=t.indexOf(this.shadowRoot?.activeElement);if(e.key===`Escape`)this.closeMenu();else if(e.key===`ArrowDown`)t[(n+1)%t.length]?.focus();else if(e.key===`ArrowUp`)t[(n-1+t.length)%t.length]?.focus();else if(e.key===`Tab`)this.menu=null;else return;e.key!==`Tab`&&e.preventDefault()}askRename(e){this.menu=null,this.renameError=``,this.renameOf=e}askMove(e){this.menu=null,this.moveError=``,this.moveTo=J(e.path);let t=new Set([`/`]);for(let n=J(e.path);n!==`/`;n=J(n))t.add(n);this.moveOpen=t,this.moveOf=e;for(let e of t)this.load(e)}askDelete(e){this.menu=null,this.deleteOf=e}async move(e,t,n){let r=(t===`/`?``:t)+`/`+n;if(r===e.path)return!0;this.busy=!0;try{let i=await m(`/files/move`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({path:e.path,toDir:t,name:n})}).catch(()=>null);if(!i||!i.ok){let t=i?.status===409?this.t(`files.nameTaken`,`Something with that name is already there`):i?.status===400?this.t(`files.badName`,`That name cannot be used`):this.t(`files.moveFailed`,`Could not move it`);return this.renameOf?this.renameError=t:this.moveOf?this.moveError=t:this.status={text:`${e.name}: ${t}`,error:!0},!1}this.relocate(e,r);let a=J(e.path);return await this.load(a),t!==a&&await this.refresh(t),this.focused=r,this.status={text:t===a?`${this.t(`files.renamed`,`Renamed to`)} ${n}`:`${this.t(`files.movedTo`,`Moved to`)} ${this.dirLabel(t)}: ${n}`},!0}finally{this.busy=!1}}relocate(e,t){let n=e.path,r=new Map(this.listings);for(let e of[...r.keys()])L(e,n)&&r.delete(e);if(this.listings=r,e.isDir){this.expanded=new Set([...this.expanded].map(e=>R(e,n,t))),this.saveExpanded();for(let e of this.expanded)L(e,t)&&this.load(e)}let i=this.openFile;if(i&&L(i.path,n)){let e=R(i.path,n,t);this.openFile={...i,path:e,name:e.slice(e.lastIndexOf(`/`)+1)},this.preview&&L(this.preview.path,n)&&(this.preview={...this.preview,path:e}),this.editing&&L(this.editing.path,n)&&(this.editing={...this.editing,path:e}),history.replaceState(history.state,``,K(e))}}async deleteEntry(e){this.busy=!0;try{let t=await m(`/files/delete`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({path:e.path})}).catch(()=>null);if(this.deleteOf=null,!t||!t.ok){this.status={text:`${e.name}: ${this.t(`files.deleteFailed`,`Could not delete it`)}`,error:!0};return}let n=new Map(this.listings);for(let t of[...n.keys()])L(t,e.path)&&n.delete(t);this.listings=n,this.expanded=new Set([...this.expanded].filter(t=>!L(t,e.path))),this.saveExpanded(),this.openFile&&L(this.openFile.path,e.path)&&(this.openFile=null,this.preview=null,this.editing=null,history.replaceState(history.state,``,`#/files`),this.pushedFile=!1),await this.load(J(e.path)),this.focused=J(e.path)===`/`?``:J(e.path),this.status={text:`${this.t(`files.deleted`,`Deleted`)} ${e.name}`}}finally{this.busy=!1}}previewTheme(){let e=getComputedStyle(this),t=(t,n)=>e.getPropertyValue(t).trim()||n,n=t(`--bg-primary`,`#ffffff`),r=document.createElement(`span`);r.style.color=n,this.renderRoot.appendChild(r);let i=getComputedStyle(r).color.match(/\d+(\.\d+)?/g)?.map(Number)??[255,255,255];r.remove();let a=(.2126*i[0]+.7152*i[1]+.0722*i[2])/255<.5;return{bg:n,fg:t(`--text-primary`,a?`#e5e7eb`:`#111827`),muted:t(`--text-secondary`,a?`#9ca3af`:`#4b5563`),border:t(`--border-color`,a?`#374151`:`#e5e7eb`),accent:t(`--accent-color`,a?`#7ab8ff`:`#005a9e`),dark:a}}async loadPreview(e){let t=k(e.name),n=j.has(t)?`markdown`:M.has(t)?`text`:N.has(t)?`docx`:null;if(!n){this.preview=null;return}if(e.size>(n===`docx`?P.docx:P.text)){this.preview={path:e.path,kind:n,state:`big`};return}this.preview={path:e.path,kind:n,state:`loading`};let r=()=>this.preview?.path===e.path;try{let t=await m(O(e.path,!0),{},12e4);if(!t.ok)throw Error(String(t.status));let i=t.headers.get(`X-Files-ETag`)??``;if(n===`docx`){let a=await D(await t.blob(),this.previewTheme());r()&&(this.preview={path:e.path,kind:n,state:`ready`,srcdoc:a,etag:i})}else{let a=await t.text(),o=n===`markdown`?await T(a,this.previewTheme()):void 0;r()&&(this.preview={path:e.path,kind:n,state:`ready`,text:a,srcdoc:o,etag:i})}}catch(t){console.error(`files: preview failed`,t),r()&&(this.preview={path:e.path,kind:n,state:`error`})}}startDrag(e){e.preventDefault();let t=e.currentTarget;t.setPointerCapture(e.pointerId);let n=e.clientX,r=this.treeWidth,i=getComputedStyle(this).direction===`rtl`?-1:1;this.dragging=!0;let a=e=>{this.treeWidth=Math.min(H,Math.max(V,r+(e.clientX-n)*i))},o=()=>{this.dragging=!1,t.removeEventListener(`pointermove`,a),t.removeEventListener(`pointerup`,o),t.removeEventListener(`pointercancel`,o),this.username&&X(U(this.username),this.treeWidth)};t.addEventListener(`pointermove`,a),t.addEventListener(`pointerup`,o),t.addEventListener(`pointercancel`,o)}onDividerKey(e){let t=e.key===`ArrowLeft`?-16:e.key===`ArrowRight`?16:0;t&&(e.preventDefault(),this.treeWidth=Math.min(H,Math.max(V,this.treeWidth+t)),this.username&&X(U(this.username),this.treeWidth))}editor(){return this.renderRoot.querySelector(`files-text-editor`)}async startEdit(){let e=this.preview;e&&e.state===`ready`&&e.kind!==`docx`&&this.openFile&&(await d(()=>import(`./text-editor-BsnLXF8M.js`),__vite__mapDeps([3,4,5,6])),this.editing={path:e.path,kind:e.kind,etag:e.etag,original:e.text??``,dirty:!1,saving:!1},this.editPreview=!1,await this.updateComplete,this.editor()?.focus())}onEditorChange(){let e=this.editing;if(!e)return;let t=this.editor()?.getValue()!==e.original;t!==e.dirty&&(this.editing={...e,dirty:t}),this.editPreview&&this.schedulePreview()}schedulePreview(){clearTimeout(this.previewTimer),this.previewTimer=setTimeout(()=>void this.renderEditPreview(),300)}async renderEditPreview(){let e=this.editor()?.getValue()??this.editing?.original??``;this.editPreviewDoc=await T(e,this.previewTheme())}toggleEditPreview(){this.editPreview=!this.editPreview,this.editPreview&&this.renderEditPreview()}stopEdit(){this.editing?.dirty?this.discardAsk=()=>this.stopEdit():this.editing=null}async save(){let e=this.editing,t=this.editor()?.getValue();if(e&&!e.saving&&t!==void 0){this.editing={...e,saving:!0};try{let n=await m(`/files/save?path=${encodeURIComponent(e.path)}&etag=${encodeURIComponent(e.etag)}`,{method:`POST`,headers:{"Content-Type":`text/plain; charset=utf-8`},body:t},12e4).catch(()=>null);if(n?.status===409){this.conflictAsk=!0;return}if(!n||!n.ok){this.status={text:this.t(`files.saveFailed`,`Could not save. Your changes are still here.`),error:!0};return}let{etag:r,size:i}=await n.json();await this.afterSave(e.path,t,r,i),this.status={text:`${this.t(`files.saved`,`Saved`)} ${this.openFile?.name??``}`}}finally{this.editing&&={...this.editing,saving:!1}}}}async afterSave(e,t,n,r){if(this.editing?.path===e){let e=this.editor()?.getValue();this.editing={...this.editing,etag:n,original:t,dirty:e!==void 0&&e!==t}}this.openFile?.path===e&&(this.openFile={...this.openFile,size:r});let i=this.preview?.kind;if(this.preview?.path===e&&(i===`markdown`||i===`text`)){let r=i===`markdown`?await T(t,this.previewTheme()):void 0;this.preview={path:e,kind:i,state:`ready`,text:t,srcdoc:r,etag:n}}this.load(J(e))}async saveCopy(){this.conflictAsk=!1;let e=this.editing,t=this.editor()?.getValue();if(!e||t===void 0)return;let n=J(e.path),r=e.path.slice(e.path.lastIndexOf(`/`)+1),i=r.lastIndexOf(`.`),[a,o]=i>0?[r.slice(0,i),r.slice(i)]:[r,``],s=this.t(`files.yourCopy`,`your copy`);for(let r=1;r<=20;r++){let i=`${a} (${s}${r>1?` `+r:``})${o}`,c=(n===`/`?``:n)+`/`+i,l=await m(`/files/save?path=${encodeURIComponent(c)}&create=1`,{method:`POST`,headers:{"Content-Type":`text/plain; charset=utf-8`},body:t},12e4).catch(()=>null);if(l?.status===409)continue;if(!l||!l.ok)break;let{etag:u,size:d}=await l.json();this.editing={...e,path:c,etag:u,original:t,dirty:!1,saving:!1},await this.load(n);let f=this.entryAt(c)??{name:i,path:c,isDir:!1,size:d,modTime:new Date().toISOString()};this.openFile=f,this.preview={path:c,kind:e.kind,state:`ready`,text:t,etag:u,srcdoc:e.kind===`markdown`?await T(t,this.previewTheme()):void 0},this.focused=c,history.replaceState(history.state,``,K(c)),this.status={text:`${this.t(`files.savedCopy`,`Saved as`)} ${i}`};return}this.status={text:this.t(`files.saveFailed`,`Could not save. Your changes are still here.`),error:!0}}renderChildren(e,t){let n=this.listings.get(e),r=`--depth: ${t}`;return!n||n.state===`loading`?o`<div class="row muted" style=${r}>${this.t(`files.loading`,`Loading…`)}</div>`:n.state===`error`?o`<div class="row error" style=${r}>${this.t(`files.loadFailed`,`Could not load this folder`)}</div>`:n.entries.length?o`${n.entries.map(e=>this.renderEntry(e,t))}`:t===0?o`<div class="row muted" style=${r}>${this.t(`files.empty`,`Empty folder`)}</div>`:s}renderEntry(e,t){let n=e.isDir&&this.expanded.has(e.path),r=[`row`,e.path===this.focused?`focused`:``,this.openFile?.path===e.path?`active`:``,e.isDir&&this.dropTarget===e.path?`drop`:``].join(` `);return o`
      <div
        class=${r}
        data-path=${e.path}
        data-dir=${String(e.isDir)}
        role="treeitem"
        aria-level=${t+1}
        aria-expanded=${e.isDir?String(n):s}
        aria-selected=${this.openFile?.path===e.path?`true`:`false`}
        title=${e.name}
        style="--depth: ${t}"
        draggable=${this.isMobile?`false`:`true`}
        @dragstart=${t=>this.onRowDragStart(t,e)}
        @dragend=${()=>{this.draggingPath=null,this.dropTarget=null}}
        @contextmenu=${t=>{t.preventDefault(),this.openMenu(e,t.clientX,t.clientY)}}
        @click=${()=>e.isDir?this.toggle(e):this.open(e)}
      >
        <span class="twisty">${e.isDir?c(n?`caretDown`:`caretRight`):s}</span>
        <span class="icon">${c(e.isDir?n?`folderOpen`:`folder`:B(e.name))}</span>
        <span class="name">${e.name}</span>
        <button class="more" tabindex="-1" title=${this.t(`files.actions`,`More actions`)} aria-label=${this.t(`files.actions`,`More actions`)}
          @click=${t=>{t.stopPropagation();let n=t.currentTarget.getBoundingClientRect();this.openMenu(e,n.left,n.bottom)}}>${c(`dotsThreeVertical`)}</button>
      </div>
      ${n?this.renderChildren(e.path,t+1):s}
    `}renderViewer(){let e=this.openFile;if(!e)return o`<div class="placeholder">${this.t(`files.selectFile`,`Select a file to view it here`)}</div>`;let t=k(e.name),n;return n=A.has(t)?o`<div class="image-wrap"><img src=${O(e.path)} alt=${e.name} /></div>`:t===`pdf`?o`<iframe src=${O(e.path)} title=${e.name}></iframe>`:this.editing?.path===e.path?this.renderEditor(e):this.preview?.path===e.path?this.renderPreview(e):z.has(t)?t===`mp3`||t===`ogg`?o`<div class="image-wrap"><audio controls src=${O(e.path)}></audio></div>`:o`<div class="image-wrap"><video controls src=${O(e.path)}></video></div>`:o`<div class="placeholder">
        <span class="big-icon">${c(B(e.name))}</span>
        <div>${this.t(`files.noPreview`,`No preview for this kind of file`)}</div>
        <a class="download big" href=${O(e.path,!0)} download=${e.name}>
          ${c(`downloadSimple`)}<span>${this.t(`files.download`,`Download`)}</span>
        </a>
      </div>`,o`
      <div class="viewer-bar">
        ${this.isMobile?o`<alps-icon-btn class="back" icon="arrowLeft" title=${this.t(`files.back`,`Back to files`)} @click=${()=>this.back()}></alps-icon-btn>`:o`<span class="icon">${c(B(e.name))}</span>`}
        <span class="viewer-path" title=${e.path}>
          ${this.isMobile?e.name:e.path.slice(1).split(`/`).join(` › `)}
        </span>
        <span class="muted size">${u(e.size,this.i18nStore)}</span>
        ${this.renderEditButtons(e)}
        ${this.renderOfficeButton(e)}
        <a class="download" href=${O(e.path,!0)} download=${e.name} title=${this.t(`files.download`,`Download`)}>
          ${c(`downloadSimple`)}<span class="download-label">${this.t(`files.download`,`Download`)}</span>
        </a>
      </div>
      ${n}
    `}async openInOffice(e){let t=await m(`/files/office`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({path:e.path})}).catch(()=>null);if(!t||!t.ok){this.status={text:this.t(`files.officeFailed`,`Could not open it in Office`),error:!0};return}let{url:n,app:r}=await t.json();window.location.href=`${r}:ofe|u|${window.location.origin}${n}`,this.status={text:this.t(`files.officeOpening`,`Opening in Office… If nothing happens, Office may not be installed on this device.`)}}renderOfficeButton(e){let t=F[k(e.name)];if(!t)return s;let n=`${this.t(`files.openIn`,`Open in`)} ${t}`;return o`<button class="bar-btn" @click=${()=>void this.openInOffice(e)} title=${n}>
      ${c(`arrowBendUpRight`)}<span class="download-label">${n}</span></button>`}renderEditButtons(e){let t=this.editing;if(t?.path===e.path)return o`
        ${t.kind===`markdown`?o`<alps-icon-btn icon="eye" ?active=${this.editPreview}
            title=${this.t(`files.showPreview`,`Show preview`)} @click=${()=>this.toggleEditPreview()}></alps-icon-btn>`:s}
        <alps-button variant="text" class="edit-btn" @click=${()=>this.stopEdit()}>${this.t(`files.doneEditing`,`Close`)}</alps-button>
        <alps-button variant="normal" class="edit-btn" ?disabled=${!t.dirty||t.saving} @click=${()=>void this.save()}>
          ${t.saving?this.t(`files.saving`,`Saving…`):t.dirty?this.t(`files.save`,`Save`):this.t(`files.savedShort`,`Saved`)}
        </alps-button>`;let n=this.preview;return n?.path===e.path&&n.state===`ready`&&n.kind!==`docx`&&n.etag?o`<button class="bar-btn" @click=${()=>void this.startEdit()} title=${this.t(`files.edit`,`Edit`)}>
        ${c(`pen`)}<span class="download-label">${this.t(`files.edit`,`Edit`)}</span></button>`:s}renderEditor(e){let t=this.editing,n=t.kind===`markdown`&&this.editPreview;return o`<div class="edit-area ${n?`with-preview`:``}">
      <files-text-editor class="edit-pane" .value=${t.original} language=${t.kind} ?mono=${t.kind===`text`}
        @change=${()=>this.onEditorChange()}></files-text-editor>
      ${n?o`<iframe class="edit-preview" title=${e.name} sandbox=${b} .srcdoc=${this.editPreviewDoc}></iframe>`:s}
    </div>`}renderPreview(e){let t=this.preview;return t.state===`loading`?o`<div class="placeholder">${this.t(`files.loading`,`Loading…`)}</div>`:t.state===`error`||t.state===`big`?o`<div class="placeholder">
        <span class="big-icon">${c(B(e.name))}</span>
        <div>${t.state===`big`?this.t(`files.tooBig`,`Too big to preview`):this.t(`files.previewFailed`,`Could not show this file`)}</div>
        <a class="download big" href=${O(e.path,!0)} download=${e.name}>
          ${c(`downloadSimple`)}<span>${this.t(`files.download`,`Download`)}</span>
        </a>
      </div>`:t.state===`ready`?t.kind===`text`?o`<pre class="text-view">${t.text??``}</pre>`:o`<iframe class="doc-view" title=${e.name} sandbox=${b} .srcdoc=${t.srcdoc??``}></iframe>`:o``}renderMenu(){let e=this.menu;return e?o`<div class="menu ${this.isMobile?`touch`:``}" role="menu" style="--x: ${e.x}px; --y: ${e.y}px" @keydown=${this.onMenuKey}>
      <button role="menuitem" @click=${()=>this.askRename(e.entry)}>
        ${c(`pen`)}<span>${this.t(`files.rename`,`Rename`)}</span><kbd>F2</kbd></button>
      <button role="menuitem" @click=${()=>this.askMove(e.entry)}>
        ${c(`folder`)}<span>${this.t(`files.moveTo`,`Move to…`)}</span></button>
      <button role="menuitem" class="danger" @click=${()=>this.askDelete(e.entry)}>
        ${c(`trash`)}<span>${this.t(`files.delete`,`Delete`)}</span><kbd>Del</kbd></button>
    </div>`:s}renderMoveFolders(e,t){let n=this.listings.get(e);if(!n||n.state===`loading`)return o`<div class="row muted" style="--depth: ${t}">${this.t(`files.loading`,`Loading…`)}</div>`;if(n.state===`error`)return o`<div class="row error" style="--depth: ${t}">${this.t(`files.loadFailed`,`Could not load this folder`)}</div>`;let r=this.moveOf;return o`${n.entries.filter(e=>e.isDir).map(e=>{let n=this.moveOpen.has(e.path),i=L(e.path,r.path);return o`
        <div class="row ${this.moveTo===e.path?`active`:``} ${i?`muted`:``}" style="--depth: ${t}" role="treeitem"
             aria-selected=${String(this.moveTo===e.path)} aria-disabled=${String(i)}
             @click=${()=>{i||(this.moveTo=e.path)}}>
          <span class="twisty" @click=${t=>{t.stopPropagation();let r=new Set(this.moveOpen);n?r.delete(e.path):(r.add(e.path),this.load(e.path)),this.moveOpen=r}}>${i?s:c(n?`caretDown`:`caretRight`)}</span>
          <span class="icon">${c(n?`folderOpen`:`folder`)}</span>
          <span class="name">${e.name}</span>
        </div>
        ${n&&!i?this.renderMoveFolders(e.path,t+1):s}`})}`}renderDialogs(){let e=this.moveOf;return o`
      ${this.renameOf?o`<ui-prompt
          heading=${`${this.t(`files.rename`,`Rename`)} · ${this.renameOf.name}`}
          confirmText=${this.t(`files.rename`,`Rename`)}
          .fields=${[{id:`name`,label:this.t(`files.newName`,`New name`),value:this.renameOf.name,autofocus:!0}]}
          .errors=${this.renameError?{name:this.renameError}:{}}
          @submit=${async e=>{let t=this.renameOf;await this.move(t,J(t.path),String(e.detail.name??``).trim())&&(this.renameOf=null)}}
          @cancel=${()=>this.renameOf=null}></ui-prompt>`:s}
      ${e?o`<ui-modal .heading=${`${this.t(`files.move`,`Move`)} “${e.name}”`} width="480px" .dismissible=${!this.busy}
            @cancel=${()=>this.moveOf=null}>
          <div class="move-tree" role="tree">
            <div class="row ${this.moveTo===`/`?`active`:``}" role="treeitem"
                 aria-selected=${String(this.moveTo===`/`)} @click=${()=>this.moveTo=`/`}>
              <span class="twisty"></span><span class="icon">${c(`folderOpen`)}</span>
              <span class="name">${this.t(`files.teamFolder`,`Team folder`)}</span>
            </div>
            ${this.renderMoveFolders(`/`,1)}
          </div>
          ${this.moveError?o`<p class="dialog-error">${this.moveError}</p>`:s}
          <div slot="actions" class="dialog-actions">
            <alps-button variant="text" ?disabled=${this.busy} @click=${()=>this.moveOf=null}>${this.t(`general.cancel`,`Cancel`)}</alps-button>
            <alps-button variant="normal" ?disabled=${this.busy||this.moveTo===J(e.path)}
              @click=${async()=>{await this.move(e,this.moveTo,e.name)&&(this.moveOf=null)}}>
              ${this.t(`files.moveHere`,`Move here`)}</alps-button>
          </div>
        </ui-modal>`:s}
      ${this.conflictAsk?o`<ui-confirm
          heading=${this.t(`files.conflictHeading`,`Someone else changed this file`)}
          message=${this.t(`files.conflictMessage`,`It was saved by someone else after you opened it, so your changes have not been saved over theirs. Save yours as a copy beside it?`)}
          confirmText=${this.t(`files.saveCopy`,`Save as a copy`)}
          @confirm=${()=>void this.saveCopy()}
          @cancel=${()=>this.conflictAsk=!1}></ui-confirm>`:s}
      ${this.discardAsk?o`<ui-confirm
          heading=${this.t(`files.discardHeading`,`Discard your changes?`)}
          message=${this.t(`files.discardMessage`,`The changes to this file have not been saved.`)}
          confirmText=${this.t(`files.discard`,`Discard`)}
          isDanger
          @confirm=${()=>{let e=this.discardAsk;this.discardAsk=null,this.editing&&={...this.editing,dirty:!1},this.editing=null,e()}}
          @cancel=${()=>this.discardAsk=null}></ui-confirm>`:s}
      ${this.deleteOf?o`<ui-confirm
          heading=${`${this.t(`files.delete`,`Delete`)} ${this.deleteOf.name}?`}
          message=${this.deleteOf.isDir?this.t(`files.deleteFolderMessage`,`The folder and everything in it will be deleted for everyone who uses this folder.`):this.t(`files.deleteFileMessage`,`The file will be deleted for everyone who uses this folder.`)}
          confirmText=${this.t(`files.delete`,`Delete`)}
          isDanger
          @confirm=${()=>void this.deleteEntry(this.deleteOf)}
          @cancel=${()=>this.deleteOf=null}></ui-confirm>`:s}
    `}render(){this.restoreFor(this.username);let e=this.isMobile&&!!this.openFile;return o`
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
          ${this.notConfigured?o`<div class="not-configured">
            <p>${this.t(`files.notConfigured`,`No folder is set up yet.`)}</p>
            <a href="#/settings/files">${this.t(`files.setUp`,`Set up Files`)}</a>
          </div>`:this.renderChildren(`/`,0)}
          <div class="tree-spacer"></div>
        </nav>
        <input class="picker" type="file" multiple hidden @change=${this.onPicked} />
        ${this.isMobile?s:o`
          <div class="divider ${this.dragging?`dragging`:``}" role="separator" aria-orientation="vertical"
               aria-valuemin=${V} aria-valuemax=${H} aria-valuenow=${this.treeWidth} tabindex="0"
               aria-label=${this.t(`files.resize`,`Resize the folder list`)}
               @pointerdown=${this.startDrag} @keydown=${this.onDividerKey}
               @dblclick=${()=>{this.treeWidth=300,this.username&&X(U(this.username),300)}}></div>
        `}
        <main class="viewer">${this.renderViewer()}</main>
      </div>
      ${this.status?o`<div class="files-toast ${this.status.error?`error`:``}" role="status">
        <span>${this.status.text}</span>
        ${this.uploading?s:o`<alps-icon-btn icon="x" title=${this.t(`files.dismiss`,`Dismiss`)} @click=${()=>this.status=null}></alps-icon-btn>`}
      </div>`:s}
      ${this.newFolderIn===null?s:o`<ui-prompt
          heading=${`${this.t(`files.newFolder`,`New folder`)} · ${this.dirLabel(this.newFolderIn)}`}
          confirmText=${this.t(`files.create`,`Create`)}
          .fields=${[{id:`name`,label:this.t(`files.folderName`,`Folder name`),autofocus:!0}]}
          .errors=${this.newFolderError?{name:this.newFolderError}:{}}
          @submit=${e=>void this.createFolder(String(e.detail.name??``))}
          @cancel=${()=>this.newFolderIn=null}></ui-prompt>`}
      ${this.replaceAsk?o`<ui-confirm
          heading=${this.t(`files.replaceHeading`,`Replace file?`)}
          message=${`"${this.replaceAsk.name}" ${this.t(`files.replaceMessage`,`is already in this folder. Replace it with the one you are uploading?`)}`}
          confirmText=${this.t(`files.replace`,`Replace`)}
          isDanger
          @confirm=${()=>{let e=this.replaceAsk;this.upload(e.dir,e.files,!0)}}
          @cancel=${()=>this.replaceAsk=null}></ui-confirm>`:s}
      ${this.renderMenu()}
      ${this.renderDialogs()}
    `}static{this.styles=[f,t`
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
  `]}};y([i({context:l})],Z.prototype,`i18nStore`,void 0),y([i({context:p})],Z.prototype,`settingsStore`,void 0),y([r()],Z.prototype,`listings`,void 0),y([r()],Z.prototype,`expanded`,void 0),y([r()],Z.prototype,`openFile`,void 0),y([r()],Z.prototype,`focused`,void 0),y([r()],Z.prototype,`treeWidth`,void 0),y([r()],Z.prototype,`dragging`,void 0),y([r()],Z.prototype,`isMobile`,void 0),y([r()],Z.prototype,`newFolderIn`,void 0),y([r()],Z.prototype,`newFolderError`,void 0),y([r()],Z.prototype,`replaceAsk`,void 0),y([r()],Z.prototype,`status`,void 0),y([r()],Z.prototype,`dropTarget`,void 0),y([r()],Z.prototype,`uploading`,void 0),y([r()],Z.prototype,`menu`,void 0),y([r()],Z.prototype,`renameOf`,void 0),y([r()],Z.prototype,`renameError`,void 0),y([r()],Z.prototype,`moveOf`,void 0),y([r()],Z.prototype,`moveTo`,void 0),y([r()],Z.prototype,`moveOpen`,void 0),y([r()],Z.prototype,`moveError`,void 0),y([r()],Z.prototype,`deleteOf`,void 0),y([r()],Z.prototype,`busy`,void 0),y([r()],Z.prototype,`draggingPath`,void 0),y([r()],Z.prototype,`preview`,void 0),y([r()],Z.prototype,`editing`,void 0),y([r()],Z.prototype,`editPreview`,void 0),y([r()],Z.prototype,`editPreviewDoc`,void 0),y([r()],Z.prototype,`conflictAsk`,void 0),y([r()],Z.prototype,`discardAsk`,void 0),y([r()],Z.prototype,`notConfigured`,void 0),Z=y([n(`files-page`)],Z);export{Z as FilesPage};