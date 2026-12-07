import { AJFElement, node } from '../internal/element.js';
export class TextArea extends AJFElement {
  static observedAttributes = ['label', 'disabled', 'value'];
  attributeChangedCallback(name) {
    const field = this.shadowRoot.querySelector('input,textarea');
    if (!field) return;
    if (name === 'disabled') field.disabled = this.hasAttribute('disabled');
    if (name === 'value') field.value = this.getAttribute('value') ?? '';
    if (name === 'label')
      field.labels[0].firstChild.textContent = this.getAttribute('label') || 'Text Area';
  }
  get value() {
    return this.shadowRoot.querySelector('textarea')?.value ?? '';
  }
  set value(next) {
    this.setAttribute('value', next);
    const field = this.shadowRoot.querySelector('textarea');
    if (field) field.value = next;
  }
  render() {
    const field = node('textarea');
    field.rows = 3;
    field.value = this.getAttribute('value') || '';
    field.disabled = this.hasAttribute('disabled');
    const label = node('label', this.getAttribute('label') || 'Text Area');
    label.append(field);
    field.oninput = () => this.emit('ajf-change', { value: field.value });
    this.paint(
      'label{display:grid;gap:.5rem;font-weight:600}textarea{width:100%;padding:.65rem;border:1px solid var(--ajf-line);border-radius:8px;background:var(--ajf-surface,#fff)}',
      label,
    );
  }
}
