// Atlas of Small Changes — entry builder.
// Copies game/ and screenshots/ from this repo root into the output
// directory and writes dossier.json. Node 22 standard library only,
// fully deterministic: two runs produce byte-identical output.
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

if (resolve(out) === resolve(root)) {
  throw new Error('MAKEFUN_OUTPUT_DIR must not be the repository root');
}
const shots = readdirSync(join(root, 'screenshots')).filter((n) => /\.(png|jpe?g)$/i.test(n));
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`expected 3 or 4 screenshots, found ${shots.length}`);
}
mkdirSync(out, { recursive: true });
for (const name of ['game', 'screenshots']) {
  const dest = join(out, name);
  rmSync(dest, { recursive: true, force: true });
  cpSync(join(root, name), dest, { recursive: true });
}

const dossier = buildDossier(root, {
  text_max_bytes: 1536 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`wrote game/, screenshots/ and dossier.json (${dossier.length} bytes) to ${out}`);
