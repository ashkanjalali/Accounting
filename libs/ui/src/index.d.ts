export interface GridColumn {
  key: string;
  label: string;
}
export interface Choice {
  value: string;
  label: string;
}
export interface GridElement extends HTMLElement {
  columns: GridColumn[];
  rows: Record<string, unknown>[];
}
export interface DropdownElement extends HTMLElement {
  options: Choice[];
  value: string;
}
export declare function defineAJFElements(registry?: CustomElementRegistry): void;
declare global {
  interface HTMLElementTagNameMap {
    'ajf-search-field': HTMLElement & { value: string; checked: boolean };
    'ajf-number-field': HTMLElement & { value: string; checked: boolean };
    'ajf-email-field': HTMLElement & { value: string; checked: boolean };
    'ajf-password-field': HTMLElement & { value: string; checked: boolean };
    'ajf-time-field': HTMLElement & { value: string; checked: boolean };
    'ajf-range': HTMLElement & { value: string; checked: boolean };
    'ajf-switch': HTMLElement & { value: string; checked: boolean };
    'ajf-empty-state': HTMLElement;
    'ajf-breadcrumbs': HTMLElement;
    'ajf-spinner': HTMLElement;
    'ajf-avatar': HTMLElement;
    'ajf-skeleton': HTMLElement;
    'ajf-drawer': HTMLElement & { show(): void; close(): void };
    'ajf-tabs': HTMLElement & { value: string };
    'ajf-multi-select': HTMLElement & { options: Choice[]; value: string[] };
    'ajf-toast': HTMLElement & { show(message: string): void };
    'ajf-theme-picker': HTMLElement;
    'ajf-persian-date-time': HTMLElement & { value: string };

    'ajf-accordion': HTMLElement;
    'ajf-alert': HTMLElement;
    'ajf-badge': HTMLElement;
    'ajf-button': HTMLElement;
    'ajf-card': HTMLElement;
    'ajf-checkbox': HTMLElement & { checked: boolean };
    'ajf-date-field': HTMLElement & { value: string };
    'ajf-dialog': HTMLElement & { show(): void; close(): void };
    'ajf-dropdown': DropdownElement;
    'ajf-grid': GridElement;
    'ajf-image-upload': HTMLElement;
    'ajf-pagination': HTMLElement;
    'ajf-progress': HTMLElement;
    'ajf-scroll-area': HTMLElement;
    'ajf-text-area': HTMLElement & { value: string };
    'ajf-text-field': HTMLElement & { value: string };
  }
}

export declare function applyAJFLicense(
  token: unknown,
): 'active' | 'pending' | 'expired' | 'invalid';
