import { AJFElement, node } from '../internal/element.js';

export class Grid extends AJFElement {
  static observedAttributes = ['label'];
  #rows = [];
  #columns = [];
  set rows(value) {
    this.#rows = value ?? [];
    if (this.isConnected) this.render();
  }
  get rows() {
    return this.#rows;
  }
  set columns(value) {
    this.#columns = value ?? [];
    if (this.isConnected) this.render();
  }
  get columns() {
    return this.#columns;
  }
  render() {
    const table = node('table');
    const caption = table.createCaption();
    caption.textContent = this.getAttribute('label') || 'Records';
    const head = table.createTHead().insertRow();
    for (const column of this.columns) {
      const th = node('th', column.label);
      th.scope = 'col';
      head.append(th);
    }
    const body = table.createTBody();
    for (const row of this.rows) {
      const tr = body.insertRow();
      for (const column of this.columns) tr.insertCell().textContent = row[column.key] ?? '';
    }
    if (!this.rows.length) {
      const td = body.insertRow().insertCell();
      td.colSpan = Math.max(1, this.columns.length);
      td.textContent = 'No records';
    }
    this.paint(
      ':host{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:.92rem}caption{text-align:start;font-weight:700;margin-bottom:.6rem}td,th{padding:.75rem;text-align:start;border-bottom:1px solid var(--ajf-line)}th{background:var(--ajf-tint)}',
      table,
    );
  }
}
