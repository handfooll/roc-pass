// node _src/build.mjs -> builds the site into this repo's root: Chinese at /, Russian at /ru/
// Content and images come from the client repo (ROC_REPO); nothing is written there.
import { readFileSync, writeFileSync, mkdirSync, cpSync, copyFileSync, existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { page } from './page.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const repo = process.env.ROC_REPO || join(homedir(), 'Developer/Projects/market-research/publish/roc-xiamen-draft');
const out = join(here, '..');
const site = process.env.SITE_URL || '';
const read = f => JSON.parse(readFileSync(join(repo, f), 'utf8'));
const unis = read('content/universities.json');
const zh = read('content/zh.json'), ru = read('content/ru.json');
// partner logos: every image in the client repo's src/img/partners/, sorted by name
const pdir = join(repo, 'src/img/partners');
const partners = existsSync(pdir) ? readdirSync(pdir).filter(f => /\.(webp|png|jpe?g|svg)$/i.test(f)).sort((a, b) => a.localeCompare(b, 'zh'))
  .map(file => ({ file, name: file.replace(/\.[^.]+$/, '').replace(/^\d+[-_ ]/, '') })) : [];

writeFileSync(join(out, 'index.html'), page(zh, unis, { partners, site, alt: { lang: 'ru', label: 'RU', title: 'Русская версия', href: 'ru/' } }));
mkdirSync(join(out, 'ru'), { recursive: true });
writeFileSync(join(out, 'ru/index.html'), page(ru, unis, { partners, site, base: '../', alt: { lang: 'zh-CN', label: '中文', title: '中文版', href: '../' } }));
for (const f of ['tokens.css', 'style.css', 'app.js']) copyFileSync(join(here, f), join(out, f));
cpSync(join(repo, 'src/img'), join(out, 'img'), { recursive: true });
for (const f of ['favicon.png', 'apple-touch-icon.png', 'og.png']) if (existsSync(join(repo, 'src', f))) copyFileSync(join(repo, 'src', f), join(out, f));
console.log(`built ${out}: zh /, ru /ru/ (${unis.length} universities, ${partners.length} partners)`);
