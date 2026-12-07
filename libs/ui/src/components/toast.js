import { AJFElement, node } from '../internal/element.js';
export class Toast extends AJFElement {
  render() {
    this.status = node('div');
    this.status.setAttribute('role', 'status');
    const items = [this.status];
    if (this.hasAttribute('trigger')) {
      const button = node('button', this.getAttribute('trigger'));
      button.onclick = () => this.show(this.getAttribute('label') || 'Saved');
      items.unshift(button);
    }
    this.paint(
      'div:not(:empty){position:fixed;inset:auto 1rem 1rem auto;z-index:1000;background:var(--ajf-ink);color:var(--ajf-surface);padding:.9rem 1.2rem;border-radius:.75rem}',
      ...items,
    );
  }
  show(message) {
    clearTimeout(this.timer);
    this.status.textContent = String(message);
    this.timer = setTimeout(() => {
      this.status.textContent = '';
    }, 4000);
  }
  disconnectedCallback() {
    clearTimeout(this.timer);
    super.disconnectedCallback();
  }
}
