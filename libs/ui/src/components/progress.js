import { AJFElement, node } from '../internal/element.js';
export class Progress extends AJFElement {
  static observedAttributes = ['label', 'value', 'max'];
  render() {
    const label = node('label', this.getAttribute('label') || 'Progress');
    const progress = node('progress');
    progress.max = Number(this.getAttribute('max')) || 100;
    if (this.hasAttribute('value')) progress.value = Number(this.getAttribute('value')) || 0;
    label.append(progress);
    this.paint(
      'label{display:grid;gap:.45rem}progress{width:100%;accent-color:var(--ajf-accent)}',
      label,
    );
  }
}
