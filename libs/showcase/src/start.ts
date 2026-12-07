import {applyAJFLicense,defineAJFElements} from '@ajf/ui';

/** Keep the entire AJF application closed until the deployment grants access. */
export async function startCatalog(mount: () => void, development: boolean) {
  let mounted = false;
  let locked = false;
  let expiry: ReturnType<typeof setTimeout>;
  const lock = () => {
    locked = true;
    applyAJFLicense(null);
    const main = document.createElement('main');
    const heading = document.createElement('h1');
    heading.textContent = 'AJF Framework license required';
    const contact = document.createElement('p');
    contact.textContent = 'Contact Ashkan Jalali Farahani for renewal.';
    main.append(heading,contact);
    document.body.replaceChildren(main);
  };
  async function check() {
    try {
      const url = development ? new URL('ajf-license.json',document.baseURI) : '/ajf-license.json';
      const response = await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(8000)});
      if (!response.ok) throw Error();
      const token = await response.json();
      if (locked) return;
      if (applyAJFLicense(token) !== 'active') throw Error();
      const remaining = Date.parse(token.payload.expiresAt)-Date.now();
      clearTimeout(expiry);
      expiry = setTimeout(() => { if (remaining > 2147483647) void check(); else lock(); },Math.min(remaining,2147483647));
      if (!mounted) {
        defineAJFElements();
        mount();
        const footer = document.createElement('footer');
        footer.className = 'owner';
        footer.textContent = 'AJF Framework · Owner: Ashkan Jalali Farahani';
        document.body.append(footer);
        mounted = true;
      }
    } catch { lock(); }
  }
  await check();
  // Refresh after renewal to restart the framework in a clean application shell.
  if (mounted) {
    setInterval(check,30000);
    document.addEventListener('visibilitychange',() => { if (!document.hidden) void check(); });
  }
}
