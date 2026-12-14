import{C as e,d as t,u as n,v as r}from"./lit-L0IAGrW1.js";import{_ as i,a,c as o,d as s,f as c,g as l,h as u,i as d,l as f,m as p,n as m,o as h,p as g,r as _,s as v,t as y,u as b,v as x}from"./code-editor-CT_4UIaA.js";import{t as S}from"./decorate-B3KLIx2E.js";var C=o.define([{tag:s.heading1,fontWeight:`700`,fontSize:`1.25em`},{tag:s.heading2,fontWeight:`700`,fontSize:`1.12em`},{tag:[s.heading3,s.heading4,s.heading5,s.heading6],fontWeight:`700`},{tag:s.strong,fontWeight:`700`},{tag:s.emphasis,fontStyle:`italic`},{tag:s.strikethrough,textDecoration:`line-through`},{tag:[s.link,s.url],color:`var(--accent-color, #005a9e)`},{tag:s.monospace,fontFamily:`ui-monospace, SFMono-Regular, Menlo, monospace`},{tag:[s.processingInstruction,s.meta,s.contentSeparator],color:`var(--text-muted, #6b7280)`},{tag:s.quote,color:`var(--text-secondary, #4b5563)`}]),w=class extends r{constructor(...e){super(...e),this.value=``,this.language=`text`,this.placeholder=``,this.mono=!1,this.view=null}getValue(){return this.view?.state.doc.toString()??this.value}reset(e){this.value=e,this.view?.setState(this.makeState(e))}focus(){this.view?.focus()}makeState(e){let t=[u(),a(),g(),p(),m(),c.lineWrapping,x.tabSize.of(4),l.of([{key:`Mod-s`,preventDefault:!0,run:()=>(this.dispatchEvent(new CustomEvent(`save`)),!0)},...d,...h,..._,v]),c.updateListener.of(e=>{e.docChanged&&this.dispatchEvent(new CustomEvent(`change`))}),c.contentAttributes.of({spellcheck:`true`,autocorrect:`on`,autocapitalize:`sentences`})];return t.push(c.theme({"&.cm-focused":{outline:`none`},".cm-cursor, .cm-dropCursor":{borderLeft:`2px solid var(--accent-color, #1d4ed8)`,marginLeft:`-1px`},".cm-content":{caretColor:`var(--accent-color, #1d4ed8)`},".cm-scroller":this.mono?{fontFamily:`ui-monospace, SFMono-Regular, Menlo, monospace`,fontSize:`13px`,lineHeight:`1.5`}:{fontFamily:`Inter, system-ui, sans-serif`,fontSize:`15px`,lineHeight:`1.6`}})),this.placeholder&&t.push(i(this.placeholder)),this.language===`markdown`&&t.push(y(),b(C),b(f,{fallback:!0})),x.create({doc:e,extensions:t})}firstUpdated(){this.view=new c({state:this.makeState(this.value),parent:this.renderRoot,root:this.shadowRoot})}updated(e){this.view&&(e.has(`language`)||e.has(`placeholder`)||e.has(`mono`))&&this.view.setState(this.makeState(this.getValue()))}disconnectedCallback(){super.disconnectedCallback(),this.view?.destroy(),this.view=null}render(){return null}static{this.styles=e`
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
  `}};S([n({type:String})],w.prototype,`value`,void 0),S([n({type:String})],w.prototype,`language`,void 0),S([n({type:String})],w.prototype,`placeholder`,void 0),S([n({type:Boolean,reflect:!0})],w.prototype,`mono`,void 0),w=S([t(`files-text-editor`)],w);export{w as FilesTextEditor};