import { AJFElement, node } from '../internal/element.js';
export class Accordion extends AJFElement {
  render() {
    const details = node('details');
    details.open = this.hasAttribute('open');
    details.append(node('summary', this.getAttribute('label') || 'Details'), node('slot'));
    this.paint(
      'details{border-block-end:1px solid var(--ajf-line);padding:.8rem 0}summary{cursor:pointer;font-weight:600}details[open] summary{margin-bottom:.7rem}',
      details,
    );
  }
}
