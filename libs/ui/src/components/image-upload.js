import { AJFElement, node } from '../internal/element.js';

export class ImageUpload extends AJFElement {
  #preview;
  disconnectedCallback() {
    super.disconnectedCallback();
    this.release();
  }
  release() {
    if (this.#preview) URL.revokeObjectURL(this.#preview);
    this.#preview = undefined;
  }
  render() {
    const input = node('input');
    input.type = 'file';
    input.accept = 'image/png,image/jpeg,image/webp';
    const label = node('label', this.getAttribute('label') || 'Choose an image');
    const status = node('span', 'PNG, JPEG or WebP · up to 5 MB');
    status.setAttribute('role', 'status');
    const image = node('img');
    image.alt = 'Selected image preview';
    image.hidden = true;
    input.onchange = () => {
      const file = input.files[0];
      if (!file) return;
      this.release();
      image.hidden = true;
      image.removeAttribute('src');
      if (!input.accept.split(',').includes(file.type) || file.size > 5 * 1024 * 1024) {
        input.value = '';
        status.textContent = 'Choose a PNG, JPEG or WebP image up to 5 MB.';
        this.emit('ajf-error', { message: status.textContent });
        return;
      }
      this.#preview = URL.createObjectURL(file);
      image.src = this.#preview;
      image.hidden = false;
      status.textContent = file.name;
      this.emit('ajf-file', { file });
    };
    label.append(input);
    this.paint(
      'label{font-weight:600;display:grid;gap:.5rem}input{max-width:100%}span{display:block;margin-top:.6rem;font-size:.85rem}img{margin-top:1rem;max-width:100%;max-height:12rem;border-radius:8px}',
      label,
      status,
      image,
    );
  }
}
