import { AJFElement, node } from '../internal/element.js';
export class Checkbox extends AJFElement {
  static observedAttributes = ['label', 'disabled', 'checked'];
  attributeChangedCallback(name) {
    const field = this.shadowRoot.querySelector('input,textarea');
    if (!field) return;
    if (name === 'disabled') field.disabled = this.hasAttribute('disabled');
    if (name === 'checked') field.checked = this.hasAttribute('checked');
    if (name === 'label')
      field.labels[0].firstChild.textContent = this.getAttribute('label') || 'Checkbox';
  }
  get checked() {
    return this.shadowRoot.querySelector('input')?.checked ?? false;
  }
  set checked(next) {
    this.toggleAttribute('checked', Boolean(next));
    const field = this.shadowRoot.querySelector('input');
    if (field) field.checked = next;
  }
  render() {
    const field = node('input');
    field.type = 'checkbox';
    field.checked = this.hasAttribute('checked');
    field.disabled = this.hasAttribute('disabled');
    const label = node('label', this.getAttribute('label') || 'Checkbox');
    label.append(field);
    field.onchange = () => this.emit('ajf-change', { value: field.checked });
    this.paint(
      'label{display:flex;align-items:center;gap:.5rem;font-weight:600}input{accent-color:var(--ajf-accent)}',
      label,
    );
  }
}
