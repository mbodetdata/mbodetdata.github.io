/**
 * Fabrique les versions allégées servies aux visiteurs :
 *   assets/css/main.css  ->  assets/css/main.min.css
 *   assets/js/main.js    ->  assets/js/main.min.js
 * et note leur empreinte dans _data/assets.json (elle est ajoutée à l'adresse
 * des fichiers : un navigateur ne garde donc jamais une ancienne version).
 *
 * À LANCER APRÈS TOUTE MODIFICATION de main.css ou main.js, avant de publier :
 *   cd scripts && npm install     (une seule fois)
 *   npm run build
 * Contrôle sans rien écrire : npm run build:check
 */
import { buildSync } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const out = {};
let stale = false;

for (const [key, src, dest] of [
  ['css', 'assets/css/main.css', 'assets/css/main.min.css'],
  ['js', 'assets/js/main.js', 'assets/js/main.min.js'],
  ['demo', 'assets/js/demo.js', 'assets/js/demo.min.js'],
  ['demo_css', 'assets/css/demo.css', 'assets/css/demo.min.css'],
]) {
  const res = buildSync({
    entryPoints: [join(root, src)],
    minify: true,
    write: false,
    bundle: false,
    legalComments: 'none',
    charset: 'utf8',
    target: ['chrome100', 'safari15', 'firefox100'],
    logLevel: 'error',
  });
  const code = res.outputFiles[0].text;
  out[key] = createHash('sha256').update(code).digest('hex').slice(0, 10);
  if (check) {
    let current = '';
    try { current = readFileSync(join(root, dest), 'utf8').replace(/\r\n/g, '\n'); } catch { /* absent */ }
    if (current !== code) { stale = true; console.error(`PÉRIMÉ : ${dest}, lancer « npm run build »`); }
  } else {
    writeFileSync(join(root, dest), code);
    console.log(`${dest} : ${Math.round(code.length / 1024)} Ko (${out[key]})`);
  }
}
if (!check) writeFileSync(join(root, '_data/assets.json'), JSON.stringify(out, null, 2) + '\n');
process.exit(stale ? 1 : 0);
