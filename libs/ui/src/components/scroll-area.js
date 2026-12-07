import { AJFElement, node } from '../internal/element.js';
export class ScrollArea extends AJFElement {
  render() {
    const region = node('div');
    region.tabIndex = 0;
    region.setAttribute('role', 'region');
    region.setAttribute('aria-label', this.getAttribute('label') || 'Scrollable content');
    region.append(node('slot'));
    this.paint(
      'div{overflow:auto;max-height:var(--ajf-scroll-height,11rem);scrollbar-color:var(--ajf-accent,#204ed3) var(--ajf-tint);scrollbar-width:thin;padding-inline-end:.8rem}div::-webkit-scrollbar{width:7px}div::-webkit-scrollbar-thumb{background:var(--ajf-accent);border-radius:8px}',
      region,
    );
  }
}
