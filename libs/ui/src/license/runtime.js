import { verifyLicense, statusAt } from './status.js';

let grant = null;
let timer;
const changed = new EventTarget();
let lastStatus;

function refresh() {
  clearTimeout(timer);
  const status = statusAt(grant);
  if (status !== lastStatus) {
    lastStatus = status;
    changed.dispatchEvent(new Event('change'));
  }
  if (status === 'active' || status === 'pending') {
    const boundary = Date.parse(status === 'active' ? grant.expiresAt : grant.validFrom);
    timer = setTimeout(refresh, Math.max(1, Math.min(boundary - Date.now(), 2147483647)));
  }
}

export function applyAJFLicense(token) {
  grant = verifyLicense(token) ? token.payload : null;
  refresh();
  return statusAt(grant);
}
export function licenseStatus() {
  return statusAt(grant);
}
export function observeLicense(callback) {
  changed.addEventListener('change', callback);
}
export function stopObservingLicense(callback) {
  changed.removeEventListener('change', callback);
}
export function startLicenseClock() {
  document.addEventListener('visibilitychange', refresh);
  refresh();
}
