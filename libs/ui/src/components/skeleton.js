import { AJFElement, node } from '../internal/element.js';
export class Skeleton extends AJFElement {
  static observedAttributes = ['label'];
  render() {
    const view = node('div');
    view.setAttribute('role', 'status');
    view.setAttribute('aria-label', this.getAttribute('label') || 'skeleton');
    view.append(node('i'), node('i'), node('i'));
    this.paint(
      'div{display:grid;gap:.45rem}i{display:block;height:.75rem;background:var(--ajf-line);border-radius:1rem}i:last-child{width:60%}',
      view,
    );
  }
}
