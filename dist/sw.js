/* Versioned files stay available to older, still-open practice windows.
 * Update the SHA-256 for each changed text resource, including the page,
 * and bump its cache version and URL on both sides of a release.
 */
const PREFIX = 'icu-study-offline-';
const CACHE_NAME = PREFIX + 'v10';
const APP_RELEASE = '2026.12.03.3';
const definitions = [
  ['/', 'html', 'af3a13d64523de74c4ee52d5a3ff43c86631da201b3aff280332366208a795c7'],
  ['/recall-topics.js?v=1', 'js', '05b10119ab337c59557f2786018c4c0fa046cd00afbfb95f856791826be20bde'],
  ['/app.js?v=13', 'js', '42f2db382b02555e0565055882c86665519625326e9e40cc9b712d22b2af78ce'],
  ['/install.js?v=8', 'js', '5cdf365f2daf945be68b96efa2ab458c195e5d760dcc83879b5e2e02cb9ebefd'],
  ['/abbreviations.js?v=3', 'js', '03f38041a3b97ef5c699b8d735e3d3088efa7abf1be7eb100c6e206a26150caf'],
  ['/core.js?v=11', 'js', '1d25c5809b50974a868954b686d2872b5e9aa47ff0bade4698e477c1107073e7'],
  ['/style.css?v=11', 'css', '57787979665d7c8fdf55f54c2a93afe0630bba83960be10f0ae3c879710598ab'],
  ['/emergency-exams.json?v=9', 'bank', '87af5b41b261f4f309f0007ef1b553c9f8bf5d5da2cc08812e57776314b32257'],
  ['/emergency-collection.json?v=9', 'bank', '22cec706903ae7078b477a00b8ba8989b1362e7602a2b59f5edac893007c00cf'],
  ['/course-papers.json?v=9', 'bank', '73d8ff8d622087834726460780387102646b5830cd551d57abf26e5a945068fc'],
  ['/questions.json?v=9', 'bank', 'c6f71f58bdb1a4d512044e87f43876537054ef078dd66ad0853792bbbb1248df'],
  ['/past-papers.json?v=9', 'bank', 'e091780d23618f414553325a1a3377883f9ceb74773f7746a682f576f5c97121'],
  ['/focus-questions.json?v=9', 'bank', 'ade871fdca0c7e787823cd65e4cdd0c6ab9b8b1c92438ab1c47a765662573863'],
  ['/manifest.json', 'manifest', 'a0f3c7c724c51619a76c2db8af3b9d36ca35d6c8fff247b370d0163305b6f2a3'],
  ['/icon.svg', 'svg', 'd998dba2a4e68ea3c77d7cf8a18a2195e4897c6c3c5985888376ee9ecabeb995'],
  ['/icons/icon-192.png', 'image'], ['/icons/icon-512.png', 'image'],
  ['/icons/icon-maskable-512.png', 'image'], ['/icons/apple-touch-icon.png', 'image'],
];
const assets = definitions.map(([path, kind, hash]) => ({url:new URL(path, self.location.origin).href, kind, hash}));
const byURL = new Map(assets.map(asset => [asset.url, asset]));
const banks = assets.filter(asset => asset.kind === 'bank');
const shell = assets.filter(asset => ['html', 'css', 'js'].includes(asset.kind));
const extras = assets.filter(asset => ['manifest','svg','image'].includes(asset.kind));
const verified = new Map();
const transfers = new Map();

function assertType(response, asset) {
  if (response.status !== 200 || response.type === 'opaque' || new URL(response.url).origin !== self.location.origin)
    throw new Error('Resource unavailable');
  const type = (response.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
  const types = {html:['text/html'], js:['application/javascript','text/javascript'], css:['text/css'],
    bank:['application/json'], manifest:['application/json','application/manifest+json'], svg:['image/svg+xml'], image:['image/png','image/webp']};
  if (!types[asset.kind].includes(type)) throw new Error('Unexpected media type');
}

// A timeout measures silence between chunks. A large file may take several
// minutes while its connection is still making progress.
async function bytesFrom(response, onChunk) {
  const copy = response.clone();
  if (!onChunk || !copy.body?.getReader) return new Uint8Array(await copy.arrayBuffer());
  const reader = copy.body.getReader(), parts = [];
  let size = 0;
  while (true) {
    const {value, done} = await reader.read();
    if (done) break;
    onChunk(); parts.push(value); size += value.length;
  }
  const output = new Uint8Array(size);
  let at = 0;
  for (const part of parts) { output.set(part, at); at += part.length; }
  return output;
}

async function validate(response, asset, onChunk) {
  assertType(response, asset);
  const bytes = await bytesFrom(response, onChunk);
  if (asset.hash) {
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    const hex = Array.from(digest, n => n.toString(16).padStart(2,'0')).join('');
    if (hex === asset.hash) return;
    // Some CDN edges change HTML formatting or add their own script. The
    // page's own release and all three versioned entry points must still
    // match. Executable app resources always require their exact hashes.
    if (asset.kind === 'html') {
      const html = new TextDecoder().decode(bytes);
      if (html.match(/id=["']?app-release["']?\s*>\s*([^<\s]+)/i)?.[1] === APP_RELEASE &&
          /<script\b[^>]*\bsrc=["']?app\.js\?v=12(?:["'\s>])/i.test(html) &&
          /<script\b[^>]*\bsrc=["']?install\.js\?v=8(?:["'\s>])/i.test(html) &&
          /<link\b[^>]*\bhref=["']?style\.css\?v=10(?:["'\s>])/i.test(html)) return;
    }
    throw new Error('Resource version mismatch');
  }
  // The CDN may losslessly optimise the PNG or negotiate a WebP for the
  // same icon URL. Validate its media signature without pinning its encoding.
  const png = [137,80,78,71,13,10,26,10].every((n,i) => bytes[i] === n);
  const webp = String.fromCharCode(...bytes.slice(0,4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8,12)) === 'WEBP';
  if (asset.kind !== 'image' || bytes.length < 24 || (!png && !webp)) throw new Error('Invalid icon');
}

async function cachedAsset(asset) {
  const previous = verified.get(asset.url);
  if (previous) {
    const response = await caches.match(previous.key, {cacheName:previous.name, ignoreVary:true});
    if (response) return response;
    verified.delete(asset.url);
  }
  const names = (await caches.keys()).filter(n => n.startsWith(PREFIX)).reverse();
  for (const name of names) {
    const cache = await caches.open(name);
    // Only a SHA-verified resource may reuse a different historical query.
    const candidates = await cache.keys(asset.url, {ignoreSearch:!!asset.hash, ignoreVary:true});
    for (const key of candidates) {
      const response = await cache.match(key, {ignoreVary:true});
      if (!response) continue;
      try { await validate(response, asset); } catch { continue; }
      verified.set(asset.url, {name, key:key.url}); return response;
    }
  }
  return undefined;
}

async function download(asset, attempt) {
  const controller = new AbortController();
  let timer;
  const reset = () => { clearTimeout(timer); timer=setTimeout(() => controller.abort(), asset.kind === 'bank' ? 45000 : 20000); };
  reset();
  try {
    const url=new URL(asset.url);
    if (asset.kind === 'html' || attempt > 0) url.searchParams.set('_icu_release', APP_RELEASE);
    if (attempt > 0) url.searchParams.set('_icu_retry', String(attempt));
    const response = await fetch(url.href, {cache:'no-store', credentials:'same-origin', signal:controller.signal,
      ...(asset.kind === 'image' ? {headers:{Accept:'image/png'}} : {})});
    await validate(response, asset, reset);
    return response;
  } finally { clearTimeout(timer); }
}

async function retrieve(asset) {
  const cached = await cachedAsset(asset).catch(() => undefined);
  if (cached) return {response:cached, stored:true};
  let response;
  try { response = await download(asset,0); }
  catch { response = await download(asset,1); }
  try {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(asset.url,response.clone());
    verified.set(asset.url,{name:CACHE_NAME,key:asset.url});
    return {response, stored:true};
  } catch {
    // Quota errors must not suppress a verified response on an online page.
    return {response, stored:false};
  }
}

// Share one fetch between an online answer session and offline preparation.
function ensure(asset) {
  let pending = transfers.get(asset.url);
  if (!pending) {
    pending = retrieve(asset).finally(() => transfers.delete(asset.url));
    transfers.set(asset.url,pending);
  }
  return pending;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const results = await Promise.all(shell.map(ensure));
    if (results.some(item => !item.stored)) throw new Error('Could not save the updated page');
    await self.skipWaiting();
  })());
});
let activation;
function claimWindows() {
  return activation ||= self.clients.claim();
}
self.addEventListener('activate', event => event.waitUntil(claimWindows()));

self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const home = request.mode === 'navigate' && (url.pathname === '/' || url.pathname === '/index.html');
  const asset = byURL.get(home ? new URL('/',self.location.origin).href : url.href);
  if (asset) {
    event.respondWith(ensure(asset).then(item => item.response.clone()));
    return;
  }
  if (!url.searchParams.has('v')) return;
  event.respondWith((async () => {
    // An older open page still receives the exact URLs it originally requested.
    for (const name of (await caches.keys().catch(() => [])).filter(n => n.startsWith(PREFIX)).reverse()) {
      const cached = await caches.match(request, {cacheName:name,ignoreVary:true});
      if (cached) return cached;
    }
    return fetch(request);
  })());
});

async function offlineStatus() {
  const found = await Promise.all(banks.map(asset => cachedAsset(asset).then(Boolean,() => false)));
  const count = found.filter(Boolean).length;
  return {type:'OFFLINE_STATUS', release:APP_RELEASE, count, total:banks.length, ready:count === banks.length};
}
let preparation;
function prepareOffline() {
  if (!preparation) preparation = (async () => {
    const queue = [...banks,...extras];
    async function run() {
      while (queue.length) {
        const asset=queue.shift();
        // Verified entries persist immediately. An interruption only leaves
        // the missing files for the next preparation pass.
        try { await ensure(asset); } catch { /* Online sessions can retry this file. */ }
      }
    }
    await Promise.all([run(),run()]);
    const result = await offlineStatus();
    for (const client of await self.clients.matchAll({type:'window'})) client.postMessage(result);
    return result;
  })().finally(() => { preparation=undefined; });
  return preparation;
}

self.addEventListener('message', event => {
  if (event.data?.type === 'GET_APP_VERSION') {
    // registration.active may already point here while claim() is pending.
    // A restarted, fully activated worker has no outstanding claim to await.
    const ready = activation || (self.registration?.active?.state === 'activating' ? claimWindows() : Promise.resolve());
    event.waitUntil(ready.then(() => event.ports[0]?.postMessage({release:APP_RELEASE})));
  } else if (event.data?.type === 'PREPARE_OFFLINE' || event.data?.type === 'GET_OFFLINE_STATUS') {
    const result = event.data.type === 'PREPARE_OFFLINE' ? prepareOffline() : offlineStatus();
    event.waitUntil(result.then(state => event.ports[0]?.postMessage(state)));
  }
});
