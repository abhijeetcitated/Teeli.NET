#!/usr/bin/env node
// Submit every URL in teeli.net's sitemap to IndexNow (Bing, Yandex, Seznam, Naver and others share submissions).
// Protocol: https://www.indexnow.org/documentation — key = 8–128 hex chars, served as https://teeli.net/<key>.txt
// containing the key; POST JSON { host, key, keyLocation, urlList } (up to 10,000 URLs per post) to /indexnow.
//
// Usage: node scripts/indexnow-submit.mjs            dry run: fetch the sitemap + key file and print what would be sent
//        node scripts/indexnow-submit.mjs --submit   actually POST to https://api.indexnow.org/indexnow
//        SITE=https://teeli.net (default) — run only against production, after the deploy that serves the key file.
// Node 22+ built-ins only.

const KEY = '6ea908e4da0ec6bcf7170bb35e3a5073';
const SITE = (process.env.SITE ?? 'https://teeli.net').replace(/\/+$/, '');
const HOST = new URL(SITE).host;
const KEY_LOCATION = `${SITE}/${KEY}.txt`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const SUBMIT = process.argv.includes('--submit');
const MAX_PER_POST = 10000;

const RESPONSES = {
  200: 'URL submitted successfully',
  202: 'URL received. IndexNow key validation pending.',
  400: 'Invalid format',
  403: 'Key not valid (key not found, or file found but key not in the file)',
  422: "URLs don't belong to the host, or the key does not match the protocol schema",
  429: 'Too Many Requests (potential spam)',
};

async function main() {
  const keyFile = await fetch(KEY_LOCATION);
  const keyText = (await keyFile.text()).trim();
  if (keyFile.status !== 200 || keyText !== KEY) {
    throw new Error(`key file ${KEY_LOCATION} answered HTTP ${keyFile.status} with "${keyText.slice(0, 40)}"; deploy it first`);
  }
  const sitemap = await (await fetch(`${SITE}/sitemap.xml`)).text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc.trim()).filter((loc) => new URL(loc).host === HOST);
  if (urls.length === 0) throw new Error('sitemap has no URLs on this host');
  console.log(`${urls.length} sitemap URLs on ${HOST}; key file OK (${KEY_LOCATION})`);

  for (let i = 0; i < urls.length; i += MAX_PER_POST) {
    const urlList = urls.slice(i, i + MAX_PER_POST);
    const body = { host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList };
    if (!SUBMIT) {
      console.log(`dry run: would POST ${urlList.length} URLs to ${ENDPOINT}`);
      urlList.forEach((url) => console.log(`  ${url}`));
      continue;
    }
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(body),
    });
    console.log(`POST ${urlList.length} URLs -> HTTP ${res.status} ${RESPONSES[res.status] ?? (await res.text()).slice(0, 200)}`);
    if (res.status !== 200 && res.status !== 202) process.exitCode = 1;
  }
  if (!SUBMIT) console.log('\nNothing sent. Re-run with --submit after the deploy.');
}

main().catch((err) => {
  console.error(`FAIL  ${err.message}`);
  process.exitCode = 1; // not process.exit(): exiting while fetch sockets close aborts Node on Windows
});
