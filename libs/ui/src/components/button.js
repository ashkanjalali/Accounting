import { AJFElement, node } from '../internal/element.js';
export class Button extends AJFElement {
  static observedAttributes = ['disabled'];
  render() {
    const content = node('button');
    content.type = 'button';
    content.disabled = this.hasAttribute('disabled');
    content.append(node('slot'));
    this.paint(
      ':host{display:inline-block}button{background:var(--ajf-accent,#204ed3);color:white;border:0;font-weight:600;padding:.65rem 1rem}',
      content,
    );
  }
}
