import { AJFElement, node } from '../internal/element.js';
export class Breadcrumbs extends AJFElement {
  static observedAttributes = ['label'];
  render() {
    const view = node('nav');
    view.setAttribute('role', 'navigation');
    view.setAttribute('aria-label', this.getAttribute('label') || 'breadcrumbs');
    view.append(node('slot'));
    this.paint(
      'nav{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap}::slotted(a){color:var(--ajf-accent)}',
      view,
    );
  }
}
