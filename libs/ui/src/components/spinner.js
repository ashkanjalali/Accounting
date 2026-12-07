import { AJFElement, node } from '../internal/element.js';
export class Spinner extends AJFElement {
  static observedAttributes = ['label'];
  render() {
    const view = node('span');
    view.setAttribute('role', 'status');
    view.setAttribute('aria-label', this.getAttribute('label') || 'spinner');
    view.append(node('i'), node('span', this.getAttribute('label') || 'Loading'));
    this.paint(
      'span{display:inline-flex;align-items:center;gap:.6rem}i{width:1em;height:1em;border-radius:50%;border:2px solid var(--ajf-line);border-top-color:var(--ajf-accent);animation:turn .9s linear infinite}@keyframes turn{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){i{animation:none}}',
      view,
    );
  }
}
