// Deneyap Blok IDE - Blok duman testi derleyicisi
//
// generate.mjs'in yazdığı sketch'leri offline toolchain'deki arduino-cli ile derler ve
// sonucu results.json + konsola yazar.
//
// Kullanım:
//   node scripts/block-smoke-test/compile.mjs [önek-filtresi] [paralel-iş-sayısı]
//   örn: node scripts/block-smoke-test/compile.mjs cat_ 3      (yalnızca kategori sketch'leri)
//        node scripts/block-smoke-test/compile.mjs blk_servo   (servo bloklarını tek tek)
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
const smokeDir = path.join(toolchain, 'build', 'smoke');
const fqbn = process.env.DENEYAP_FQBN || 'deneyap:esp32:deneyapkart';

const filter = process.argv[2] || '';
const jobs = Math.max(1, parseInt(process.argv[3] || String(Math.min(4, os.cpus().length)), 10));

const sketches = fs
  .readdirSync(smokeDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_') && d.name.startsWith(filter))
  .map((d) => d.name)
  .sort();

const compileOne = (name) =>
  new Promise((resolve) => {
    const start = Date.now();
    const buildPath = path.join(smokeDir, '_build', name);
    const proc = spawn(cli, ['compile', '--fqbn', fqbn, path.join(smokeDir, name), '--build-path', buildPath, '--config-file', config, '--libraries', path.join(projectRoot, 'libraries')], {
      // arduino-cli.yaml göreli yollar içerebilir (./toolchain/data); proje kökünden çalıştır
      cwd: projectRoot
    });
    let out = '';
    proc.stdout.on('data', (d) => (out += d));
    proc.stderr.on('data', (d) => (out += d));
    proc.on('close', (code) => {
      const errors = out
        .split(/\r?\n/)
        .filter((l) => /error:|fatal error|No such file|was not declared|has no member|no matching/.test(l))
        .map((l) => l.replace(/^.*[\\/](smoke[\\/])/, '$1'))
        .slice(0, 6);
      // Başarılı derlemelerin build klasörü yer kaplamasın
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
    console.log(`${r.ok ? 'OK  ' : 'FAIL'} ${r.name} (${r.seconds}s)${r.ok ? '' : '\n      ' + r.errors.join('\n      ')}`);
  }
};
await Promise.all(Array.from({ length: jobs }, worker));

results.sort((a, b) => a.name.localeCompare(b.name));
const file = path.join(smokeDir, `results${filter ? '_' + filter.replace(/[^a-z0-9_]/gi, '') : ''}.json`);
fs.writeFileSync(file, JSON.stringify(results, null, 2), 'utf8');
const failed = results.filter((r) => !r.ok);
console.log(`\nToplam ${results.length}, başarılı ${results.length - failed.length}, hatalı ${failed.length} -> ${file}`);
process.exitCode = failed.length ? 1 : 0;
