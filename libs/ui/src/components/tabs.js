import { AJFElement, node } from '../internal/element.js';
export class Tabs extends AJFElement {
  static observedAttributes = ['value'];
  get value() {
    return this.getAttribute('value') ?? '';
  }
  set value(v) {
    this.setAttribute('value', v);
  }
  connectedCallback() {
    super.connectedCallback();
    this.watch = new MutationObserver(() => this.render());
    this.watch.observe(this, { childList: true });
  }
  disconnectedCallback() {
    this.watch?.disconnect();
    super.disconnectedCallback();
  }
  render() {
    const items = [...this.children].filter((el) => el.hasAttribute('data-title'));
    const current = items.findIndex((el) => el.getAttribute('data-title') === this.value);
    const selected = Math.max(0, current);
    const bar = node('div');
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', this.getAttribute('label') || 'Tabs');
    const slots = [];
    const activate = (i) => {
      this.value = items[i].getAttribute('data-title');
      this.emit('ajf-change', { value: this.value });
      this.shadowRoot.querySelector('[aria-selected=true]').focus();
    };
    items.forEach((element, i) => {
      const name = 'panel-' + i;
      element.slot = name;
      const button = node('button', element.getAttribute('data-title'));
      button.id = 'tab-' + i;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-controls', name);
      button.setAttribute('aria-selected', String(i === selected));
      button.tabIndex = i === selected ? 0 : -1;
      button.onclick = () => activate(i);
      button.onkeydown = (e) => {
        const index = {
          ArrowRight: (i + 1) % items.length,
          ArrowLeft: (i + items.length - 1) % items.length,
          Home: 0,
          End: items.length - 1,
        }[e.key];
        if (index !== undefined) {
          e.preventDefault();
          activate(index);
        }
      };
      bar.append(button);
      const panel = node('section');
      panel.id = name;
      panel.hidden = i !== selected;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', button.id);
      const slot = node('slot');
      slot.name = name;
      panel.append(slot);
      slots.push(panel);
    });
    this.paint(
      'div{display:flex;gap:.3rem;border-bottom:1px solid var(--ajf-line)}button{border:0}button[aria-selected=true]{color:var(--ajf-accent);box-shadow:inset 0 -2px var(--ajf-accent)}section{padding:1rem 0}',
      bar,
      ...slots,
    );
  }
}
