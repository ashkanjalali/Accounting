import { AJFElement, node } from '../internal/element.js';
export class Avatar extends AJFElement {
  static observedAttributes = ['label'];
  render() {
    const view = node('span');
    view.setAttribute('role', 'img');
    view.setAttribute('aria-label', this.getAttribute('label') || 'avatar');
    view.append(
      (this.getAttribute('label') || 'User')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0])
        .join('')
        .toUpperCase(),
    );
    this.paint(
      'span{display:inline-grid;place-items:center;width:2.6rem;height:2.6rem;border-radius:50%;color:var(--ajf-accent);background:var(--ajf-tint);font-weight:700}',
      view,
    );
  }
}
