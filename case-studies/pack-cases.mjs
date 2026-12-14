// Run node case-studies/pack-cases.mjs after changing film.css, film.js, screenshots or subtitles.
// Requires FFmpeg with libwebp. The HTML pages remain directly usable on static hosting.
import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root = new URL('./', import.meta.url);
const read = url => readFileSync(url, 'utf8').replace(/\r\n/g, '\n').trimEnd();
const css = read(new URL('film.css', root));
const js = read(new URL('film.js', root));
const networkOnly = process.argv.includes('--network');
const network = ['store-network-performance/index.html','store-network-performance/pl.html'];
const files = networkOnly ? network : [...network,'field-expansion-analytics/index.html', 'financial-controlling/index.html',
               'retail-rent-benchmark/index.html','retail-rent-benchmark/pl.html'];
function encode(url, kind) {
  const subtitle = kind === 'track';
  const file = fileURLToPath(url);
  const bytes = subtitle ? readFileSync(file) : execFileSync(process.env.FFMPEG || 'ffmpeg', [
    '-v','error','-i',file,'-frames:v','1','-vf',kind === 'backup' ? 'scale=520:-2:flags=lanczos' : "scale='min(iw,1600)':-2:flags=lanczos",
    '-c:v','libwebp','-quality',kind === 'backup' ? '76' : kind === 'video' ? '84' : '90','-f','image2pipe','pipe:1'
  ], {maxBuffer: 8*1024*1024});
  if (!bytes.length) throw Error('Empty media ' + file);
  // Some FFmpeg versions cannot seek back to set the RIFF size on stdout.
  if (!subtitle && bytes.readUInt32LE(4) === 0) bytes.writeUInt32LE(bytes.length - 8, 4);
  return 'data:' + (subtitle ? 'text/vtt' : 'image/webp') + ';base64,' + bytes.toString('base64');
}
for (const name of files) {
  const page = new URL(name,root);
  let html = read(page)
    .replace(/<link rel="stylesheet" href="\.\.\/film\.css">|<style data-film-css>[\s\S]*?<\/style>/,
             () => '<style data-film-css>\n' + css + '\n</style>')
    .replace(/<script defer src="\.\.\/film\.js"><\/script>|<script data-film-js>[\s\S]*?<\/script>\s*/, '')
    .replace('</body>', () => '<script data-film-js>\n' + js + '\n</script>\n</body>');
  html = html.replace(/<(img|video|track)\b[^>]*>/g, (tag, kind) => {
    const attr = kind === 'video' ? 'poster' : 'src';
    const re = new RegExp(' (?:data-file="([^"]+)" )?' + attr + '="([^"]+)"');
    if (!re.test(tag)) return tag;
    return tag.replace(re, (_, saved, value) => {
      const file = saved || value;
      const url = new URL(file,page);
      if (url.protocol !== 'file:' || !url.href.startsWith(new URL('../', root).href)) throw Error(file);
      return ' data-file="' + file + '" ' + attr + '="' + encode(url,kind) + '"';
    });
  });
  if (!html.includes('data-film-css') || !html.includes('data-film-js')) throw Error(name);
  writeFileSync(page,html + '\n');
}

// Small, self-contained last resort if both responsive sizes and the original fail.
const home = new URL('../index.html', root);
const previous = read(home).match(/const lastResort = (\{[^\n]*\});/);
const backup = networkOnly ? JSON.parse(previous[1]) : {};
const slugs = ['store-network-performance','metrofresh-expansion','metrofresh-workforce','retail-rent-benchmark',
  'modern-executive-controlling','ibcs-financial-controlling','profit-and-loss',
  'accounts-receivable','it-service-desk-scorecard'];
for (const slug of slugs) {
  if (networkOnly && slug !== 'store-network-performance') continue;
  backup[slug] = encode(new URL('previews/' + slug + '-760.webp', home), 'backup');
}
const landing = read(home)
  .replace(/const lastResort = \{[^\n]*\};/, () => 'const lastResort = ' + JSON.stringify(backup) + ';')
  .replace(/data-file="portrait.jpg" src="[^"]+"/, () => 'data-file="portrait.jpg" src="' +
    (networkOnly ? read(home).match(/data-file="portrait.jpg" src="([^"]+)"/)[1] : encode(new URL('portrait.jpg',home),'portrait')) + '"');
writeFileSync(home, landing + '\n');
