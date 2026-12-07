import { ed25519 } from '@noble/curves/ed25519';
import { publicKeyHex } from './release.js';

export function verifyLicense(token) {
  try {
    const { payload, signature } = token;
    if (payload.product !== 'ajf-ui' || payload.owner !== 'Ashkan Jalali Farahani') return false;
    const start = Date.parse(payload.validFrom);
    const end = Date.parse(payload.expiresAt);
    if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end) return false;
    return ed25519.verify(
      signature,
      new TextEncoder().encode(JSON.stringify(payload)),
      publicKeyHex,
    );
  } catch {
    return false;
  }
}

export function statusAt(payload, now = Date.now()) {
  if (!payload) return 'invalid';
  if (now < Date.parse(payload.validFrom)) return 'pending';
  return now < Date.parse(payload.expiresAt) ? 'active' : 'expired';
}
