import { AJFElement, node } from '../internal/element.js';
import { themeMenu } from '../theme.js';
export class ThemePicker extends AJFElement {
  render() {
    const label = node('label', 'Theme');
    const select = node('select');
    themeMenu(select);
    label.append(select);
    this.paint(
      'label{display:flex;align-items:center;gap:.6rem;font-size:.86rem}select{border:1px solid var(--ajf-line);border-radius:8px;padding:.4rem;background:var(--ajf-surface)}',
      label,
    );
  }
}
