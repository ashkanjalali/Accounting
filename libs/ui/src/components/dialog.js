import { AJFElement, node } from '../internal/element.js';
export class Dialog extends AJFElement {
  show() {
    this.shadowRoot.querySelector('dialog').showModal();
  }
  close() {
    this.shadowRoot.querySelector('dialog').close();
  }
  render() {
    const trigger = node('button', this.getAttribute('trigger') || 'Open dialog');
    const dialog = node('dialog');
    const title = node('h2', this.getAttribute('label') || 'Details');
    title.id = 'title';
    dialog.setAttribute('aria-labelledby', 'title');
    const close = node('button', 'Close');
    trigger.onclick = () => this.show();
    close.onclick = () => this.close();
    dialog.append(title, node('slot'), close);
    this.paint(
      'dialog{max-width:min(90vw,32rem);border:0;border-radius:16px;padding:2rem;color:inherit}dialog::backdrop{background:#152e32aa}dialog button{display:block;margin-top:1rem}',
      trigger,
      dialog,
    );
  }
}
