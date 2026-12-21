// Deneyap Blok IDE - EPNİ örnek sketch'lerini offline toolchain ile derler
//
// Kullanım:
//   node scripts/block-smoke-test/compile-examples.mjs [önek-filtresi] [paralel-iş-sayısı]
//   örn: node scripts/block-smoke-test/compile-examples.mjs l0 2
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, '..', '..');
const toolchain = path.join(projectRoot, 'toolchain');
const cli = path.join(toolchain, 'bin', process.platform === 'win32' ? 'arduino-cli.exe' : 'arduino-cli');
const config = path.join(toolchain, 'arduino-cli.yaml');
const examplesDir = path.join(projectRoot, 'examples', 'epni');
const buildRoot = path.join(toolchain, 'build', 'examples');
const fqbn = process.env.DENEYAP_FQBN || 'deneyap:esp32:deneyapkart';

const filter = process.argv[2] || '';
const jobs = Math.max(1, parseInt(process.argv[3] || String(Math.min(3, os.cpus().length)), 10));

const sketches = fs
  .readdirSync(examplesDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name.startsWith(filter))
  .map((d) => d.name)
  .sort();

const compileOne = (name) =>
  new Promise((resolve) => {
    const start = Date.now();
    const buildPath = path.join(buildRoot, name);
    const proc = spawn(cli, ['compile', '--fqbn', fqbn, path.join(examplesDir, name), '--build-path', buildPath, '--config-file', config, '--libraries', path.join(projectRoot, 'libraries')], {
      cwd: projectRoot
    });
    let out = '';
    proc.stdout.on('data', (d) => (out += d));
    proc.stderr.on('data', (d) => (out += d));
    proc.on('close', (code) => {
      const errors = out
        .split(/\r?\n/)
        .filter((l) => /error:|fatal error|No such file|was not declared|has no member|no matching|Multiple libraries/.test(l))
        .slice(0, 6);
      if (code === 0) fs.rmSync(buildPath, { recursive: true, force: true });
      resolve({ name, ok: code === 0, seconds: Math.round((Date.now() - start) / 1000), errors });
    });
    proc.on('error', (err) => resolve({ name, ok: false, seconds: 0, errors: [err.message] }));
  });

const results = [];
let next = 0;
const worker = async () => {
  while (next < sketches.length) {
    const name = sketches[next++];
    const r = await compileOne(name);
    results.push(r);
    console.log(`${r.ok ? 'OK  ' : 'FAIL'} ${name} (${r.seconds}s)`);
    if (!r.ok) r.errors.forEach((e) => console.log('     ' + e));
  }
};
await Promise.all(Array.from({ length: jobs }, worker));

fs.mkdirSync(buildRoot, { recursive: true });
fs.writeFileSync(path.join(buildRoot, 'results.json'), JSON.stringify(results, null, 2));
const ok = results.filter((r) => r.ok).length;
console.log(`Toplam: ${ok}/${results.length} başarılı`);
process.exit(ok === results.length ? 0 : 1);
