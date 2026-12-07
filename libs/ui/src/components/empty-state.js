import { AJFElement, node } from '../internal/element.js';
export class EmptyState extends AJFElement {
  static observedAttributes = ['label'];
  render() {
    const view = node('section');
    view.setAttribute('role', 'status');
    view.setAttribute('aria-label', this.getAttribute('label') || 'empty state');
    view.append(node('strong', this.getAttribute('label') || 'No results'), node('slot'));
    this.paint(
      'section{display:grid;gap:.5rem;text-align:center;padding:1.5rem;background:var(--ajf-tint);border-radius:12px}',
      view,
    );
  }
}
