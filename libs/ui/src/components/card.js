import { AJFElement, node } from '../internal/element.js';
export class Card extends AJFElement {
  static observedAttributes = ['disabled'];
  render() {
    const content = node('article');

    content.append(node('slot'));
    this.paint(
      ':host{display:block}article{padding:1.3rem;background:var(--ajf-surface,#fff);border:1px solid var(--ajf-line);border-radius:14px}',
      content,
    );
  }
}
