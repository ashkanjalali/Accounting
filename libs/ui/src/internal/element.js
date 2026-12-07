import { licenseStatus, observeLicense, stopObservingLicense } from '../license/runtime.js';
export function node(tag, text) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  return element;
}

export class AJFElement extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }
  #refresh = () => this.render();
  disconnectedCallback() {
    stopObservingLicense(this.#refresh);
  }
  connectedCallback() {
    observeLicense(this.#refresh);
    this.render();
  }
  attributeChangedCallback() {
    if (this.isConnected) this.render();
  }

  paint(css, ...children) {
    const status = licenseStatus();
    if (status !== 'active') {
      const notice = node(
        'span',
        'AJF Framework license ' + status + '. Contact Ashkan Jalali Farahani for renewal.',
      );
      notice.setAttribute('role', 'status');
      this.shadowRoot.replaceChildren(notice);
      return;
    }
    const style = node(
      'style',
      `
      :host{display:block;color:var(--ajf-ink,#102342);font:inherit}
      *,*::before,*::after{box-sizing:border-box}
      input,button,select,textarea{font:inherit;color:inherit}
      button,select,input[type=file]{cursor:pointer}
      button{border:1px solid var(--ajf-line,#d3dff2);border-radius:8px;background:var(--ajf-surface,#fff);padding:.45rem .8rem}
      button:disabled{opacity:.5;cursor:default}
      :focus-visible{outline:3px solid var(--ajf-focus,#3267ee);outline-offset:2px}
      ` + css,
    );
    this.shadowRoot.replaceChildren(style, ...children);
  }
  emit(type, detail) {
    this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
  }
}
