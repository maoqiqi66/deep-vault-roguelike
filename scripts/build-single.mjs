// Build the single-file index.html (GitHub Pages) from reference/ modules.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = f => readFileSync(join(root, f), 'utf8');
const strip = src => src
  .replace(/^import .*;$/gm, '')
  .replace(/^export (const|function|let) /gm, '$1 ')
  .replace(/^export \{[^}]*\};?$/gm, '');
const html = read('reference/index.html');
const body = html.slice(html.indexOf('<body>') + 6, html.indexOf('<script type="module"'));
const parts = ['lines.js', 'core.js', 'sprites.js', 'audio.js', 'i18n.js', 'main.js']
  .map(f => `// ---- ${f} ----\n` + strip(read('reference/' + f))).join('\n');
const out = `<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8">\n` +
  `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n` +
  `<title>Deep Vault — Roguelike Dungeon</title>\n<style>\n${read('reference/style.css')}</style></head>\n` +
  `<body>${body}<script>\n${parts}\n</script>\n</body></html>\n`;
writeFileSync(join(root, 'index.html'), out);
console.log('index.html', out.length, 'bytes');
