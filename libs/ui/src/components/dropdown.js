import { AJFElement, node } from '../internal/element.js';

export class Dropdown extends AJFElement {
  static observedAttributes = ['label', 'value', 'disabled'];
  #options = [];
  set options(items) {
    this.#options = Array.isArray(items) ? items : [];
    if (this.isConnected) this.render();
  }
  get options() {
    return this.#options;
  }
  get value() {
    return this.shadowRoot.querySelector('select')?.value ?? this.getAttribute('value') ?? '';
  }
  set value(value) {
    this.setAttribute('value', value);
  }
  render() {
    const label = node('label', this.getAttribute('label') || 'Choose an option');
    const select = node('select');
    for (const item of this.options) {
      const option = node('option', item.label);
      option.value = item.value;
      select.append(option);
    }
    if (this.hasAttribute('value')) select.value = this.getAttribute('value');
    select.disabled = this.hasAttribute('disabled');
    select.onchange = () => {
      const value = select.value;
      this.value = value;
      this.shadowRoot.querySelector('select').focus();
      this.emit('ajf-change', { value });
    };
    label.append(select);
    this.paint(
      'label{display:grid;gap:.45rem;font-weight:600}select{background:var(--ajf-surface,#fff);border:1px solid var(--ajf-line);border-radius:8px;padding:.65rem;min-width:0;width:100%}',
      label,
    );
  }
}
