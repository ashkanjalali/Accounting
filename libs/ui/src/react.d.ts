import type { DetailedHTMLProps, HTMLAttributes } from 'react';
import type { Choice, GridColumn } from './index.js';
type Props<T extends HTMLElement> = DetailedHTMLProps<HTMLAttributes<T>, T> & {
  label?: string;
  value?: string | number;
  page?: number;
  pages?: number;
  max?: number | string;
  min?: number | string;
  step?: number | string;
  placeholder?: string;
  disabled?: boolean;
  open?: boolean;
  checked?: boolean;
  trigger?: string;
  options?: Choice[];
  columns?: GridColumn[];
  rows?: Record<string, unknown>[];
  'onajf-page'?: (event: CustomEvent<{ page: number }>) => void;
  'onajf-change'?: (event: CustomEvent<{ value: string | boolean }>) => void;
  'onajf-file'?: (event: CustomEvent<{ file: File }>) => void;
};
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'ajf-search-field': Props<HTMLElementTagNameMap['ajf-search-field']>;
      'ajf-number-field': Props<HTMLElementTagNameMap['ajf-number-field']>;
      'ajf-email-field': Props<HTMLElementTagNameMap['ajf-email-field']>;
      'ajf-password-field': Props<HTMLElementTagNameMap['ajf-password-field']>;
      'ajf-time-field': Props<HTMLElementTagNameMap['ajf-time-field']>;
      'ajf-range': Props<HTMLElementTagNameMap['ajf-range']>;
      'ajf-switch': Props<HTMLElementTagNameMap['ajf-switch']>;
      'ajf-empty-state': Props<HTMLElementTagNameMap['ajf-empty-state']>;
      'ajf-breadcrumbs': Props<HTMLElementTagNameMap['ajf-breadcrumbs']>;
      'ajf-spinner': Props<HTMLElementTagNameMap['ajf-spinner']>;
      'ajf-avatar': Props<HTMLElementTagNameMap['ajf-avatar']>;
      'ajf-skeleton': Props<HTMLElementTagNameMap['ajf-skeleton']>;
      'ajf-drawer': Props<HTMLElementTagNameMap['ajf-drawer']>;
      'ajf-tabs': Props<HTMLElementTagNameMap['ajf-tabs']>;
      'ajf-multi-select': Omit<
        Props<HTMLElementTagNameMap['ajf-multi-select']>,
        'value' | 'onajf-change'
      > & {
        value?: string[];
        'onajf-change'?: (event: CustomEvent<{ value: string[] }>) => void;
      };
      'ajf-toast': Props<HTMLElementTagNameMap['ajf-toast']>;
      'ajf-theme-picker': Props<HTMLElementTagNameMap['ajf-theme-picker']>;
      'ajf-persian-date-time': Props<HTMLElementTagNameMap['ajf-persian-date-time']>;

      'ajf-accordion': Props<HTMLElementTagNameMap['ajf-accordion']>;
      'ajf-alert': Props<HTMLElementTagNameMap['ajf-alert']>;
      'ajf-badge': Props<HTMLElementTagNameMap['ajf-badge']>;
      'ajf-button': Props<HTMLElementTagNameMap['ajf-button']>;
      'ajf-card': Props<HTMLElementTagNameMap['ajf-card']>;
      'ajf-checkbox': Props<HTMLElementTagNameMap['ajf-checkbox']>;
      'ajf-date-field': Props<HTMLElementTagNameMap['ajf-date-field']>;
      'ajf-dialog': Props<HTMLElementTagNameMap['ajf-dialog']>;
      'ajf-dropdown': Props<HTMLElementTagNameMap['ajf-dropdown']>;
      'ajf-grid': Props<HTMLElementTagNameMap['ajf-grid']>;
      'ajf-image-upload': Props<HTMLElementTagNameMap['ajf-image-upload']>;
      'ajf-pagination': Props<HTMLElementTagNameMap['ajf-pagination']>;
      'ajf-progress': Props<HTMLElementTagNameMap['ajf-progress']>;
      'ajf-scroll-area': Props<HTMLElementTagNameMap['ajf-scroll-area']>;
      'ajf-text-area': Props<HTMLElementTagNameMap['ajf-text-area']>;
      'ajf-text-field': Props<HTMLElementTagNameMap['ajf-text-field']>;
    }
  }
}
