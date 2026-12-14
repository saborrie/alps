import{C as e,d as t,l as n,u as r,v as i,x as a,y as o}from"./lit-L0IAGrW1.js";import{t as s}from"./alps-button-B5zl7KGr.js";import{t as c}from"./decorate-B3KLIx2E.js";var l=[],u=`alps-modal-layers-changed`;function d(e){l.includes(e)||(l.push(e),window.dispatchEvent(new Event(u)))}function f(e){let t=e?l.indexOf(e):-1;t!==-1&&(l.splice(t,1),window.dispatchEvent(new Event(u)))}function p(){return l.findLast(e=>e.isConnected&&(!(e instanceof HTMLDialogElement)||e.open))}var m=class extends i{constructor(...e){super(...e),this.heading=``,this.isDanger=!1,this.dismissible=!1,this.width=`400px`,this.bodyDescribes=!1,this.ownHeader=!1,this._handleEscape=e=>{this.dismissible||e.preventDefault()},this._handleDialogClose=()=>{let e=this.shadowRoot?.querySelector(`dialog`);!this.dismissible&&this.isConnected&&e&&!e.open?e.showModal():(f(e),this.dispatchEvent(new CustomEvent(`cancel`,{bubbles:!0,composed:!0})))}}static{this.styles=[s,e`
    .modal-dialog {
      position: fixed;
      inset: 0;
      margin: 0;
      padding: 0;
      border: none;
      background: transparent;
      width: 100vw;
      height: 100vh;
      max-width: none;
      max-height: none;
      align-items: center;
      justify-content: center;
    }

    /* Only while open: a display of its own overrides the closed dialog's
       display: none, and a closed one went on drawing its card over the
       page, outside the top layer and with nothing behind it made inert. */
    .modal-dialog[open] {
      display: flex;
    }

    .modal-dialog:modal { overscroll-behavior: contain; }

    .modal-dialog::backdrop {
      overflow: hidden;
      overscroll-behavior: contain;
      background: var(--modal-backdrop, rgba(255, 255, 255, 0.8));
    }

    .modal-card {
      width: var(--modal-width, 400px);
      background: var(--bg-primary, #ffffff);
      padding: 24px;
      border-radius: var(--raised-radius, 8px);
      max-width: 100%;
      border: var(--raised-border-width, 1px) solid var(--raised-border-color, var(--border-color, #e5e7eb));
      box-shadow: var(--raised-shadow, 0 8px 24px -6px rgba(0,0,0,0.15));
      font-family: inherit;
    }
    .modal-title {
      margin-top: 0;
      margin-bottom: 12px;
      font-size: 16px;
      font-weight: 500;
      color: var(--text-primary, #111827);
    }
    .modal-title.danger {
      color: var(--error, #ef4444);
    }
    .modal-body {
      margin-bottom: 24px;
      color: var(--text-secondary, #4b5563);
      line-height: 1.5;
      font-size: 14px;
    }
    .modal-actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 8px;
      align-items: center;
    }
  `]}firstUpdated(){let e=this.shadowRoot?.querySelector(`.modal-dialog`);e&&!e.open&&(e.showModal(),d(e))}close(){this.shadowRoot?.querySelector(`dialog`)?.close()}disconnectedCallback(){super.disconnectedCallback(),f(this.shadowRoot?.querySelector(`dialog`))}_handleOverlayClick(e){this.dismissible?e.target===e.currentTarget&&(e.preventDefault(),e.stopPropagation(),this.dispatchEvent(new CustomEvent(`cancel`,{bubbles:!0,composed:!0}))):e.stopPropagation()}_handleHeaderChange(e){this.ownHeader=e.target.assignedElements().length>0}render(){return a`
      <dialog class="modal-dialog" part="dialog"
        aria-labelledby=${this.heading&&!this.ownHeader?`modal-title`:o}
        aria-label=${this.heading&&this.ownHeader?this.heading:o}
        aria-describedby=${this.bodyDescribes?`modal-body`:o}
        @pointerdown=${this._handleOverlayClick} @cancel=${this._handleEscape} @close=${this._handleDialogClose}>
        <div class="modal-card" part="card" style="--modal-width: ${this.width}" @pointerdown=${e=>e.stopPropagation()}>
          <slot name="header" @slotchange=${this._handleHeaderChange}>
            ${this.heading?a`<h3 id="modal-title" class="modal-title ${this.isDanger?`danger`:``}">${this.heading}</h3>`:``}
          </slot>
          <div class="modal-body" id="modal-body">
            <slot></slot>
          </div>
          <div class="modal-actions">
            <slot name="actions"></slot>
          </div>
        </div>
      </dialog>
    `}};c([r({type:String})],m.prototype,`heading`,void 0),c([r({type:Boolean})],m.prototype,`isDanger`,void 0),c([r({type:Boolean})],m.prototype,`dismissible`,void 0),c([r({type:String})],m.prototype,`width`,void 0),c([r({type:Boolean})],m.prototype,`bodyDescribes`,void 0),c([n()],m.prototype,`ownHeader`,void 0),m=c([t(`ui-modal`)],m);export{p as i,f as n,d as r,u as t};