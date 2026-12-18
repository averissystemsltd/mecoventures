import assert from 'node:assert/strict';

const origin = 'https://mecoventures.com';
async function request(path, status = 200) {
  const res = await fetch('http://127.0.0.1:3186' + path, { redirect: 'manual' });
  assert.equal(res.status, status, path);
  return res;
}
async function locations(path) {
  const res = await request(path);
  assert.match(res.headers.get('content-type'), /xml/);
  const urls = Array.from((await res.text()).matchAll(/<loc>(.*?)<\/loc>/g), m => m[1]);
  assert.ok(urls.length, path);
  return urls.map(value => {
    const url = new URL(value);
    assert.equal(url.origin, origin);
    assert.equal(url.href, origin + url.pathname);
    assert.doesNotMatch(url.pathname, /^\/(en|de|sw|fr|es|it|zh|admin|portal|panel)(\/|$)|\/\/|tanzania|uganda/i);
    return url.pathname;
  });
}
const paths = [];
for (const file of await locations('/sitemap.xml')) paths.push(...await locations(file));
assert.equal(paths.length, new Set(paths).size);
assert.ok(paths.includes('/') && paths.includes('/contact'));
for (const path of ['/', '/contact', '/panel/login']) {
  const html = await (await request(path)).text();
  assert.match(html, /Mariners Ecoventures/);
  assert.doesNotMatch(html, /href="\/en(?:\/|")|naturerompsafaris/i);
}
assert.equal((await request('/en/tours?x=5', 308)).headers.get('location'), '/tours?x=5');
assert.ok((await (await request('/robots.txt')).text()).includes(origin + '/sitemap.xml'));
console.log('Verified clean sitemap paths:', paths.length);
