import { Buffer } from 'node:buffer';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import { setTimeout as delay } from 'node:timers/promises';
const { fetch, WebSocket } = globalThis;
const base = process.env.CORE_BROWSER_URL;
assert.ok(
  base && /^http:\/\/127\.0\.0\.1:\d+$/u.test(base),
  'Only an isolated local stack is allowed.',
);
const output = process.env.CORE_BROWSER_OUTPUT ?? 'output/playwright/core-foundation';
await mkdir(output, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), 'orkobi-core-chrome-'));
const chrome = spawn(
  process.env.CHROME_EXECUTABLE ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  [
    '--headless=new',
    '--disable-background-networking',
    '--disable-component-update',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--no-default-browser-check',
    'about:blank',
  ],
  { stdio: ['ignore', 'ignore', 'pipe'] },
);
let stderr = '';
chrome.stderr.on('data', (bytes) => {
  stderr += bytes.toString();
});
let socket;
const pending = new Map(),
  errors = [];
let sequence = 0;
try {
  for (let i = 0; i < 100 && !stderr.includes('DevTools listening on'); i++) {
    if (chrome.exitCode !== null) throw Error('Chrome could not start.');
    await delay(100);
  }
  const address = /DevTools listening on ws:\/\/(127\.0\.0\.1:\d+)/u.exec(stderr)?.[1];
  assert.ok(address);
  const target = await (
    await fetch(`http://${address}/json/new?${encodeURIComponent(base + '/login')}`, {
      method: 'PUT',
    })
  ).json();
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(String(event.data));
    if (message.method === 'Runtime.exceptionThrown') errors.push('browser runtime exception');
    if (message.id) {
      const p = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) p.reject(Error(message.error.message));
      else p.resolve(message.result);
    }
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++sequence;
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
  async function evaluate(expression) {
    const result = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (result.exceptionDetails)
      throw Error(
        'Browser expression failed: ' +
          (result.exceptionDetails.exception?.description?.split('\n')[0] ?? 'exception'),
      );
    return result.result.value;
  }
  async function waitFor(expression) {
    for (let i = 0; i < 100; i++) {
      try {
        if (await evaluate(expression)) return;
      } catch {
        /* Navigation may replace the execution context. */
      }
      await delay(100);
    }
    throw Error('Browser condition timed out.');
  }
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source:
      "localStorage.setItem('orkobi.preferences',JSON.stringify({locale:'fr',theme:'light'}));",
  });
  await send('Page.navigate', { url: base + '/login' });
  await waitFor("!!document.querySelector('main')");
  const authenticated = await evaluate(`(async()=>{
   const call=async(path,body,csrf)=>{const r=await fetch('/api/platform/'+path,{method:'POST',headers:{'content-type':'application/json','x-orkobi-request':'1',...(csrf?{'x-csrf-token':csrf}:{})},body:JSON.stringify(body)});if(!r.ok)throw Error('fixture request failed');return r.json();};
   const login=await call('login',{email:'foundation.browser@example.org',password:'Core browser passphrase 2026!'});
   const session=await (await fetch('/api/platform/session')).json();
   const org=await call('admin/organizations',{name:'Browser Core',kind:'association',ownerId:session.user.id,locale:'fr',timezone:'Europe/Paris'},session.csrfToken);
   await call('organizations/'+org.id+'/select',{},session.csrfToken);return true;
 })()`);
  assert.equal(authenticated, true);
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send('Page.navigate', { url: base + '/modules' });
  await waitFor("document.body.innerText.includes('Aucune application installée')");
  assert.equal(await evaluate('document.documentElement.scrollWidth<=window.innerWidth'), true);
  await send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key: 'Tab',
    code: 'Tab',
    windowsVirtualKeyCode: 9,
  });
  await send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key: 'Tab',
    code: 'Tab',
    windowsVirtualKeyCode: 9,
  });
  assert.equal(await evaluate("document.activeElement.tagName!=='BODY'"), true);
  await writeFile(
    join(output, 'desktop-fr-light.png'),
    Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'),
  );
  // Persist the second preference after navigation; the first-document script sets the initial variant only.
  await evaluate(
    "localStorage.setItem('orkobi.preferences',JSON.stringify({locale:'en',theme:'dark'}));",
  );
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source:
      "localStorage.setItem('orkobi.preferences',JSON.stringify({locale:'en',theme:'dark'}));",
  });
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true,
  });
  await send('Page.navigate', { url: base + '/modules' });
  await waitFor("document.body.innerText.includes('No applications installed')");
  assert.equal(
    await evaluate(
      "document.documentElement.dataset.theme==='dark'&&document.documentElement.lang==='en'&&document.documentElement.scrollWidth<=window.innerWidth",
    ),
    true,
  );
  await writeFile(
    join(output, 'mobile-en-dark.png'),
    Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'),
  );
  await send('Page.navigate', { url: base + '/admin' });
  await waitFor("!!document.querySelector('.admin-tabs')");
  const tabs = await evaluate("document.querySelector('.admin-tabs').textContent");
  assert.ok(!/Store|Modules ERP|Business modules/u.test(tabs));
  await send('Page.navigate', { url: base + '/business/crm/contacts' });
  await waitFor("!!document.querySelector('.not-found')");
  assert.deepEqual(errors, []);
  await writeFile(
    join(output, 'result.json'),
    JSON.stringify(
      {
        passed: true,
        realCoreAndSql: true,
        checks: [
          'empty_directory',
          'desktop_fr_light',
          'mobile_en_dark',
          'keyboard_focus',
          'no_overflow',
          'no_business_or_store_tabs',
          'retired_route_not_found',
        ],
        browser: 'installed Chrome headless via CDP',
      },
      null,
      2,
    ) + '\n',
  );
  process.stdout.write(
    'Core browser: real SQL/Core/BFF, empty directory, desktop/mobile, FR/EN, themes and retired route verified.\n',
  );
} catch (error) {
  await writeFile(
    join(output, 'failure.json'),
    JSON.stringify({ message: error.message }, null, 2),
  );
  throw error;
} finally {
  socket?.close();
  chrome.kill('SIGTERM');
  await new Promise((resolve) => {
    if (chrome.exitCode !== null) return resolve();
    chrome.once('exit', resolve);
  });
  await rm(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}
