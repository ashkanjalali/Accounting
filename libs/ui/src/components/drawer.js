import { AJFElement, node } from '../internal/element.js';
export class Drawer extends AJFElement {
  show() {
    this.shadowRoot.querySelector('dialog')?.showModal();
  }
  close() {
    this.shadowRoot.querySelector('dialog')?.close();
  }
  render() {
    const open = node('button', this.getAttribute('trigger') || 'Open panel'),
      close = node('button', 'Close');
    const panel = node('dialog'),
      title = node('h2', this.getAttribute('label') || 'Details');
    title.id = 'drawer-title';
    panel.setAttribute('aria-labelledby', title.id);
    panel.append(title, node('slot'), close);
    open.onclick = () => this.show();
    close.onclick = () => this.close();
    this.paint(
      'dialog{inset:0;margin:0;margin-inline-start:auto;height:100dvh;max-height:none;width:min(24rem,94vw);padding:2rem;color:var(--ajf-ink);background:var(--ajf-surface);border:1px solid var(--ajf-line)}dialog::backdrop{background:#10244688}dialog button{display:block;margin-block-start:1rem}',
      open,
      panel,
    );
  }
}
