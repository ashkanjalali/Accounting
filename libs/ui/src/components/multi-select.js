import { AJFElement, node } from '../internal/element.js';
export class MultiSelect extends AJFElement {
  #options = [];
  #value = [];
  get options() {
    return this.#options;
  }
  set options(v) {
    this.#options = Array.isArray(v) ? v : [];
    if (this.isConnected) this.render();
  }
  get value() {
    return [...this.#value];
  }
  set value(v) {
    this.#value = Array.isArray(v) ? [...v] : [];
    if (this.isConnected) this.render();
  }
  render() {
    const field = node('fieldset');
    field.append(node('legend', this.getAttribute('label') || 'Select options'));
    for (const item of this.options) {
      const label = node('label'),
        input = node('input');
      input.type = 'checkbox';
      input.value = item.value;
      input.checked = this.#value.includes(item.value);
      input.onchange = () => {
        this.#value = [...field.querySelectorAll('input:checked')].map((el) => el.value);
        this.emit('ajf-change', { value: this.value });
      };
      label.append(input, ' ' + item.label);
      field.append(label);
    }
    this.paint(
      'fieldset{display:grid;gap:.4rem;border:1px solid var(--ajf-line);border-radius:8px}input{accent-color:var(--ajf-accent)}',
      field,
    );
  }
}
