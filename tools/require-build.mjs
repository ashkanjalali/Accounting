import {readGrant} from '../deploy/gateway/license.mjs';
await Promise.all([
  readGrant(new URL('../deploy/public/ajf-license.json',import.meta.url),'ajf-ui'),
  readGrant(new URL('../owner-local/build-grant.json',import.meta.url),'ajf-ui-build')
]).catch(() => { throw new Error('AJF build denied. Active runtime and owner build grants are required.'); });
