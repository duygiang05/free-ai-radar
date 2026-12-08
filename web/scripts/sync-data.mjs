import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sourceDir = path.resolve(__dirname, '../../data');
const targetDir = path.resolve(__dirname, '../public/data');

if (!fs.existsSync(sourceDir)) {
  console.warn(`[sync-data] Source directory not found: ${sourceDir}`);
  process.exit(0);
}

fs.mkdirSync(targetDir, { recursive: true });
fs.cpSync(sourceDir, targetDir, {
  recursive: true,
  force: true,
  filter: (src) => !path.basename(src).startsWith('.'),
});

console.log(`[sync-data] Synced data -> ${targetDir}`);
