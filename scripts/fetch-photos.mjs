// Downloads the destination photos from Wikimedia Commons (free licences) and saves the credits.
// Runs automatically before `npm run dev` and `npm run build`. Existing files are kept,
// so you can replace any photo with your own using the same file name.
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';

const dir = new URL('../src/assets/photos/', import.meta.url);
const creditsFile = new URL('../src/data/photo-credits.json', import.meta.url);
const photos = JSON.parse(await readFile(new URL('../src/data/photos.json', import.meta.url)));
const headers = { 'User-Agent': 'HimanshiInternationalSite/1.0 (website build script)' };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const strip = (html = '') => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

async function get(url) {
  for (let i = 0; i < 4; i++) {
    const res = await fetch(url, { headers, signal: AbortSignal.timeout(30000) });
    if (res.status !== 429) { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res; }
    await wait(3000 * (i + 1));
  }
  throw new Error('rate limited, run again later');
}

await mkdir(dir, { recursive: true });
const have = new Set((await readdir(dir)).map((f) => f.replace(/\.(jpe?g|png|webp)$/i, '')));
const credits = JSON.parse(await readFile(creditsFile).catch(() => '{}'));
const failed = [];

for (const [slug, list] of Object.entries(photos)) {
  for (const [i, [title, caption]] of list.entries()) {
    const key = `${slug}-${i + 1}`;
    if (have.has(key)) continue;
    try {
      const q = new URLSearchParams({ action: 'query', format: 'json', prop: 'imageinfo',
        iiprop: 'url|extmetadata', iiurlwidth: '1600', titles: `File:${title}` });
      const data = await (await get(`https://commons.wikimedia.org/w/api.php?${q}`)).json();
      const info = Object.values(data.query.pages)[0].imageinfo?.[0];
      if (!info) throw new Error('file not found on Commons');
      const img = await get(info.thumburl || info.url);
      await writeFile(new URL(`${key}.jpg`, dir), Buffer.from(await img.arrayBuffer()));
      const m = info.extmetadata || {};
      credits[key] = { caption, author: strip(m.Artist?.value) || 'See source', licence: strip(m.LicenseShortName?.value),
        licenceUrl: m.LicenseUrl?.value || '', source: info.descriptionurl };
      console.log(`photo ok: ${key}`);
    } catch (e) {
      failed.push(`${key} (${title}): ${e.message}`);
    }
    await wait(500);
  }
}
await writeFile(creditsFile, JSON.stringify(credits, null, 2));
if (failed.length) console.warn(`\nThese photos could not be downloaded; the site shows designed cards instead:\n${failed.join('\n')}`);
