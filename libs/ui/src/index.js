import { SearchField } from './components/search-field.js';
import { NumberField } from './components/number-field.js';
import { EmailField } from './components/email-field.js';
import { PasswordField } from './components/password-field.js';
import { TimeField } from './components/time-field.js';
import { Range } from './components/range.js';
import { Switch } from './components/switch.js';
import { EmptyState } from './components/empty-state.js';
import { Breadcrumbs } from './components/breadcrumbs.js';
import { Spinner } from './components/spinner.js';
import { Avatar } from './components/avatar.js';
import { Skeleton } from './components/skeleton.js';
import { Drawer } from './components/drawer.js';
import { Tabs } from './components/tabs.js';
import { MultiSelect } from './components/multi-select.js';
import { Toast } from './components/toast.js';
import { ThemePicker } from './components/theme-picker.js';
import { PersianDateTime } from './components/persian-date-time.js';
export { applyAJFLicense } from './license/runtime.js';
import { startLicenseClock } from './license/runtime.js';
import { Accordion } from './components/accordion.js';
import { Alert } from './components/alert.js';
import { Badge } from './components/badge.js';
import { Button } from './components/button.js';
import { Card } from './components/card.js';
import { Checkbox } from './components/checkbox.js';
import { DateField } from './components/date-field.js';
import { Dialog } from './components/dialog.js';
import { Dropdown } from './components/dropdown.js';
import { Grid } from './components/grid.js';
import { ImageUpload } from './components/image-upload.js';
import { Pagination } from './components/pagination.js';
import { Progress } from './components/progress.js';
import { ScrollArea } from './components/scroll-area.js';
import { TextArea } from './components/text-area.js';
import { TextField } from './components/text-field.js';

const elements = {
  'ajf-search-field': SearchField,
  'ajf-number-field': NumberField,
  'ajf-email-field': EmailField,
  'ajf-password-field': PasswordField,
  'ajf-time-field': TimeField,
  'ajf-range': Range,
  'ajf-switch': Switch,
  'ajf-empty-state': EmptyState,
  'ajf-breadcrumbs': Breadcrumbs,
  'ajf-spinner': Spinner,
  'ajf-avatar': Avatar,
  'ajf-skeleton': Skeleton,
  'ajf-drawer': Drawer,
  'ajf-tabs': Tabs,
  'ajf-multi-select': MultiSelect,
  'ajf-toast': Toast,
  'ajf-theme-picker': ThemePicker,
  'ajf-persian-date-time': PersianDateTime,

  'ajf-accordion': Accordion,
  'ajf-alert': Alert,
  'ajf-badge': Badge,
  'ajf-button': Button,
  'ajf-card': Card,
  'ajf-checkbox': Checkbox,
  'ajf-date-field': DateField,
  'ajf-dialog': Dialog,
  'ajf-dropdown': Dropdown,
  'ajf-grid': Grid,
  'ajf-image-upload': ImageUpload,
  'ajf-pagination': Pagination,
  'ajf-progress': Progress,
  'ajf-scroll-area': ScrollArea,
  'ajf-text-area': TextArea,
  'ajf-text-field': TextField,
};

export function defineAJFElements(registry = customElements) {
  startLicenseClock();
  for (const [tag, element] of Object.entries(elements)) {
    if (!registry.get(tag)) registry.define(tag, element);
  }
}
