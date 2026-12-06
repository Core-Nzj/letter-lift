import { cpSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const sourceDirectory = fileURLToPath(new URL('.', import.meta.url));
const outputDirectory = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

if (!statSync(join(sourceDirectory, 'game'), { throwIfNoEntry: false })?.isDirectory()) {
  console.error('Missing required game/ directory beside main.ts.');
  process.exit(1);
}
if (!statSync(join(sourceDirectory, 'game', 'index.html'), { throwIfNoEntry: false })?.isFile()) {
  console.error('Missing required game/index.html file beside main.ts.');
  process.exit(1);
}

mkdirSync(outputDirectory, { recursive: true });
cpSync(join(sourceDirectory, 'game'), join(outputDirectory, 'game'), { recursive: true });

const sourceScreenshots = join(sourceDirectory, 'screenshots');
const outputScreenshots = join(outputDirectory, 'screenshots');
mkdirSync(outputScreenshots, { recursive: true });
if (existsSync(sourceScreenshots)) {
  cpSync(sourceScreenshots, outputScreenshots, { recursive: true });
}

try {
  const dossier = buildDossier(outputDirectory, caps);
  writeFileSync(join(outputDirectory, 'dossier.json'), dossier);
  console.log(`Output directory: ${outputDirectory} | dossier.json: ${dossier.byteLength} bytes`);
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(`${error.name}: ${error.message}`);
  process.exitCode = 1;
}
