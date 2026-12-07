import { AJFElement, node } from './element.js';
export class FormInput extends AJFElement {
  static observedAttributes = [
    'value',
    'label',
    'disabled',
    'min',
    'max',
    'step',
    'placeholder',
    'checked',
  ];
  get value() {
    return this.shadowRoot.querySelector('input')?.value ?? this.getAttribute('value') ?? '';
  }
  set value(value) {
    this.setAttribute('value', value);
  }
  get checked() {
    return this.hasAttribute('checked');
  }
  set checked(flag) {
    this.toggleAttribute('checked', flag);
  }
  attributeChangedCallback(name, old, next) {
    const field = this.shadowRoot.querySelector('input');
    if (!field || name === 'label') return super.attributeChangedCallback();
    if (name === 'value') field.value = next ?? '';
    else if (name === 'checked') field.checked = this.checked;
    else if (next === null) field.removeAttribute(name);
    else field.setAttribute(name, next);
  }
  render() {
    const input = node('input');
    input.type = this.kind;
    for (const attr of ['min', 'max', 'step', 'placeholder', 'disabled'])
      if (this.hasAttribute(attr)) input.setAttribute(attr, this.getAttribute(attr));
    if (this.hasAttribute('value')) input.value = this.getAttribute('value');
    if (this.kind === 'range' && !this.hasAttribute('min')) input.min = '0';
    const label = node('label', this.getAttribute('label') || this.kind);
    if (this.kind === 'checkbox') {
      input.setAttribute('role', 'switch');
      input.checked = this.checked;
    }
    const output = node('output', input.value);
    input.oninput = () => {
      if (this.kind === 'checkbox') this.checked = input.checked;
      output.textContent = input.value;
      this.emit('ajf-change', { value: this.kind === 'checkbox' ? input.checked : input.value });
    };
    label.append(input);
    if (this.kind === 'range') label.append(output);
    this.paint(
      'label{display:grid;gap:.45rem;font-weight:600}input{font:inherit;min-width:0;width:100%;padding:.55rem;border:1px solid var(--ajf-line);border-radius:8px;accent-color:var(--ajf-accent)}input[type=checkbox]{width:2.4rem;height:1.3rem;appearance:none;border-radius:20px;background:var(--ajf-line);position:relative}input[type=checkbox]:before{content:"";position:absolute;inset-block-start:2px;inset-inline-start:2px;width:.9rem;height:.9rem;border-radius:50%;background:white}input:checked{background:var(--ajf-accent)}input:checked:before{inset-inline-start:1.2rem}output{color:var(--ajf-muted);font-size:.85rem}',
      label,
    );
  }
}
