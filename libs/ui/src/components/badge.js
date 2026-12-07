import { AJFElement, node } from '../internal/element.js';
export class Badge extends AJFElement {
  static observedAttributes = ['disabled'];
  render() {
    const content = node('span');

    content.append(node('slot'));
    this.paint(
      ':host{display:inline-block}span{display:inline-flex;font-weight:600;font-size:.8rem;background:var(--ajf-tint);color:var(--ajf-ink);padding:.2rem .65rem;border-radius:20px}',
      content,
    );
  }
}
