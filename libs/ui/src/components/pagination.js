import { AJFElement, node } from '../internal/element.js';
import { positive, pageNumber } from '../internal/paging.js';

export class Pagination extends AJFElement {
  static observedAttributes = ['page', 'pages'];
  render() {
    const pages = positive(this.getAttribute('pages'));
    const page = pageNumber(this.getAttribute('page'), pages);
    const nav = node('nav');
    nav.setAttribute('aria-label', 'Pagination');
    const button = (label, next) => {
      const control = node('button', label);
      control.disabled = next < 1 || next > pages;
      control.onclick = () => {
        this.setAttribute('page', String(next));
        this.emit('ajf-page', { page: next });
        const buttons = [...this.shadowRoot.querySelectorAll('button')];
        (
          buttons.find((b) => b.textContent === label && !b.disabled) ??
          buttons.find((b) => !b.disabled)
        )?.focus();
      };
      return control;
    };
    const status = node('span', page + ' / ' + pages);
    status.setAttribute('aria-live', 'polite');
    nav.append(button('Previous', page - 1), status, button('Next', page + 1));
    this.paint('nav{display:flex;align-items:center;gap:1rem;flex-wrap:wrap}', nav);
  }
}
