import {createPublicKey,verify} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {publicKeyHex} from './public-key.mjs';

const key = createPublicKey({format:'der',type:'spki',key:Buffer.from('302a300506032b6570032100'+publicKeyHex,'hex')});

export function authorize(token, product, now = Date.now()) {
  const {payload,signature} = token;
  if (!payload || payload.product !== product || payload.owner !== 'Ashkan Jalali Farahani' ||
      typeof signature !== 'string' || !/^[0-9a-f]{128}$/.test(signature) ||
      !verify(null,Buffer.from(JSON.stringify(payload)),key,Buffer.from(signature,'hex'))) {
    throw new Error('Unrecognized AJF license');
  }
  if (!(Date.parse(payload.validFrom) <= now && now < Date.parse(payload.expiresAt))) {
    throw new Error('AJF license outside its term');
  }
  return payload;
}
export async function readGrant(file,product) {
  const token = JSON.parse(await readFile(file,'utf8'));
  authorize(token,product);
  return token;
}
