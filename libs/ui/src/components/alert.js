import { AJFElement, node } from '../internal/element.js';
export class Alert extends AJFElement {
  static observedAttributes = ['disabled'];
  render() {
    const content = node('aside');
    content.setAttribute('role', 'status');
    content.append(node('slot'));
    this.paint(
      ':host{display:block}aside{background:var(--ajf-tint);color:var(--ajf-ink);border-inline-start:4px solid var(--ajf-accent);padding:1rem;border-radius:6px}',
      content,
    );
  }
}
