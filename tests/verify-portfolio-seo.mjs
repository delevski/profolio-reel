import assert from 'node:assert/strict';
import { load } from 'cheerio';

const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3187';
const production = 'https://ordel.dev';
async function get(path) {
  const response = await fetch(base + path, { redirect: 'manual' });
  assert.equal(response.status, 200, path);
  return response;
}

const xml = await (await get('/sitemap.xml')).text();
for (const locale of ['en', 'he']) {
  const home = load(await (await get('/' + locale)).text());
  assert.equal(home('html').attr('lang'), locale);
  assert.equal(home('link[rel=canonical]').attr('href'), production + '/' + locale);
  assert.ok(home('a[href="/' + locale + '/services"]').length);
  assert.match(await (await get('/' + locale + '/services')).text(), /<h1/);
  for (const [slug, company] of [
    ['paybox-engineering-leadership', 'PayBox'],
    ['constrol-building-engineering', 'Constrol'],
  ]) {
    const path = '/' + locale + '/case-studies/' + slug;
    assert.equal(home('a[href="' + path + '"]').length, 1);
    const page = load(await (await get(path)).text());
    assert.equal(page('html').attr('lang'), locale);
    assert.equal(page('link[rel=canonical]').attr('href'), production + path);
    for (const lang of ['en', 'he']) {
      assert.equal(page('link[hreflang=' + lang + ']').attr('href'),
        production + '/' + lang + '/case-studies/' + slug);
    }
    assert.ok(page('h1').text().includes(company));
    assert.ok(xml.includes('<loc>' + production + path + '</loc>'));
  }
}
const cv = await fetch(base + '/cv.pdf', { redirect: 'manual' });
assert.equal(cv.status, 308);
assert.equal(cv.headers.get('location'), production + '/Or-Delevski-CV.pdf');
assert.match((await get('/Or-Delevski-CV.pdf')).headers.get('content-type'), /application\/pdf/);
assert.ok((await (await get('/robots.txt')).text()).includes(production + '/sitemap.xml'));
console.log('Portfolio SEO smoke checks passed.');
