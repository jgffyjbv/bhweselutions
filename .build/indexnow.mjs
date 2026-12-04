// Tell Bing (and the other IndexNow search engines) about bhwebs.com's pages. Run after a deploy:
//   node .build/indexnow.mjs            every page in the live sitemap
//   node .build/indexnow.mjs /work.html only these pages
// The key file fb47c9dbdd51ade0d7acae3e67ae594b.txt sits at the repo root and is deployed with the site.
const KEY = 'fb47c9dbdd51ade0d7acae3e67ae594b';
const HOST = 'bhwebs.com';
const SITE = 'https://' + HOST;

const args = process.argv.slice(2);
let urls;
if (args.length) urls = args.map((a) => (a.startsWith('http') ? a : SITE + a));
else {
  const r = await fetch(SITE + '/sitemap.xml', { headers: { 'user-agent': 'bhwebs-indexnow' } });
  if (!r.ok) throw new Error('sitemap answered ' + r.status);
  urls = [...(await r.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

const check = await fetch(`${SITE}/${KEY}.txt`);
if (!check.ok || (await check.text()).trim() !== KEY) throw new Error('the key file is not live yet: deploy first');

const r = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: urls }),
});
console.log(`IndexNow: ${urls.length} pages → ${r.status} ${r.status === 200 || r.status === 202 ? 'accepted' : await r.text()}`);
