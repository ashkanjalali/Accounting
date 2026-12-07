import { AJFElement, node } from '../internal/element.js';
import {
  parts,
  monthLabel,
  faNumber,
  firstOfMonth,
  adjacentMonth,
  shiftDay,
  isoDay,
  parseCivil,
} from '../internal/jalali.js';

export class PersianDateTime extends AJFElement {
  static observedAttributes = ['value', 'disabled', 'label'];
  constructor() {
    super();
    const now = new Date();
    this.month = firstOfMonth(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    this.time = '00:00';
  }
  get value() {
    return this.getAttribute('value') || '';
  }
  set value(next) {
    if (parseCivil(next)) this.setAttribute('value', next);
    else this.removeAttribute('value');
  }
  attributeChangedCallback(name, old, next) {
    if (name === 'value') {
      const selection = parseCivil(next);
      if (selection) {
        this.month = firstOfMonth(selection.stamp);
        this.time = selection.time;
      }
    }
    super.attributeChangedCallback();
  }
  commit(stamp) {
    this.value = isoDay(stamp) + 'T' + this.time;
    this.emit('ajf-change', { value: this.value, jalali: parts(stamp) });
  }
  render() {
    const selected = parseCivil(this.value);
    const box = node('fieldset');
    box.dir = 'rtl';
    box.lang = 'fa';
    box.disabled = this.hasAttribute('disabled');
    box.append(node('legend', this.getAttribute('label') || 'تاریخ و زمان'));
    const top = node('div');
    top.className = 'month';
    const title = node('strong', monthLabel.format(this.month));
    title.setAttribute('aria-live', 'polite');
    const nav = (direction, label, symbol) => {
      const b = node('button', symbol);
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.onclick = () => {
        this.month = adjacentMonth(this.month, direction);
        this.render();
        this.shadowRoot.querySelector('[aria-label="' + label + '"]').focus();
      };
      return b;
    };
    top.append(nav(-1, 'ماه قبل', '‹'), title, nav(1, 'ماه بعد', '›'));
    const days = node('div');
    days.className = 'days';
    for (const weekday of ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']) days.append(node('small', weekday));
    const offset = (new Date(this.month).getUTCDay() + 1) % 7;
    for (let i = 0; i < offset; i++) days.append(node('span'));
    const stop = adjacentMonth(this.month, 1);
    for (let d = this.month; d < stop; d = shiftDay(d, 1)) {
      const day = parts(d).day,
        b = node('button', faNumber.format(day));
      b.type = 'button';
      b.dataset.day = String(day);
      b.setAttribute('aria-pressed', String(selected?.stamp === d));
      b.setAttribute('aria-label', faNumber.format(day) + ' ' + title.textContent);
      b.onclick = () => {
        this.commit(d);
        this.shadowRoot.querySelector('[data-day="' + day + '"]').focus();
      };
      days.append(b);
    }
    const label = node('label', 'ساعت');
    const time = node('input');
    time.type = 'time';
    time.value = this.time;
    time.dir = 'ltr';
    time.onchange = () => {
      if (!time.value) {
        time.value = this.time;
        return;
      }
      this.time = time.value;
      if (selected) {
        this.commit(selected.stamp);
        this.shadowRoot.querySelector('input').focus();
      }
    };
    label.append(time);
    box.append(top, days, label);
    this.paint(
      'fieldset{margin:0;padding:1rem;min-width:0;border:1px solid var(--ajf-line);border-radius:16px;background:var(--ajf-surface)}legend{font-weight:700;padding-inline:.4rem}.month,label{display:flex;align-items:center;justify-content:space-between;gap:.5rem}.days{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin:.7rem 0;text-align:center}.days button{border:0;padding:.28rem .12rem;background:transparent}.days button:hover{background:var(--ajf-tint)}.days button[aria-pressed=true]{background:var(--ajf-accent);color:white}small{color:var(--ajf-muted)}input{border:1px solid var(--ajf-line);border-radius:6px;padding:.3rem}',
      box,
    );
  }
}
