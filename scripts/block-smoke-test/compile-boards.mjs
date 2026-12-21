// Deneyap Blok IDE - Çoklu kart derleme matrisi
//
// EPNİ örneklerini (examples/epni) ve blok kategori sketch'lerini (toolchain/build/smoke/cat_*)
// tüm Deneyap kartları için offline derler, kart x sketch sonuç tablosu yazar.
//
// Kullanım:
//   node scripts/block-smoke-test/compile-boards.mjs [kart1,kart2,...] [paralel-iş-sayısı] [examples|smoke|all]
//   örn: node scripts/block-smoke-test/compile-boards.mjs deneyapkartg 3 all
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, '..', '..');
// DENEYAP_TOOLCHAIN: paketlenmiş uygulamanın toolchain klasörünü test etmek için (ör. release/win-unpacked/resources/toolchain)
const devToolchain = path.join(projectRoot, 'toolchain');
const toolchain = process.env.DENEYAP_TOOLCHAIN ? path.resolve(process.env.DENEYAP_TOOLCHAIN) : devToolchain;
const cliCwd = process.env.DENEYAP_TOOLCHAIN ? path.dirname(toolchain) : projectRoot;
const cli = path.join(toolchain, 'bin', process.platform === 'win32' ? 'arduino-cli.exe' : 'arduino-cli');
const config = path.join(toolchain, 'arduino-cli.yaml');
const examplesDir = path.join(projectRoot, 'examples', 'epni');
const smokeDir = path.join(devToolchain, 'build', 'smoke');
const outDir = path.join(devToolchain, 'build', process.env.DENEYAP_TOOLCHAIN ? 'boards_pkg' : 'boards');

const ALL_BOARDS = ['deneyapkart', 'deneyapkart1A', 'deneyapkart1Av2', 'deneyapkart1Av3', 'deneyapmini', 'deneyapminiv2', 'deneyapkartg', 'deneyapkartv2'];
const boards = process.argv[2] ? process.argv[2].split(',') : ALL_BOARDS;
const jobs = Math.max(1, parseInt(process.argv[3] || String(Math.min(3, os.cpus().length)), 10));
const scope = process.argv[4] || 'all';

const listDirs = (dir, prefix = '') =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir, { withFileTypes: true })
        .filter((d) => d.isDirectory() && !d.name.startsWith('_') && d.name.startsWith(prefix))
        .map((d) => path.join(dir, d.name))
        .sort()
    : [];

const sketches = [
  ...(scope === 'smoke' ? [] : listDirs(examplesDir)),
  ...(scope === 'examples' ? [] : listDirs(smokeDir, 'cat_'))
];

const tasks = boards.flatMap((board) => sketches.map((sketch) => ({ board, sketch, name: path.basename(sketch) })));

const compileOne = ({ board, sketch, name }) =>
  new Promise((resolve) => {
    const start = Date.now();
    const buildPath = path.join(outDir, '_build', board, name);
    const proc = spawn(
      cli,
      ['compile', '--fqbn', `deneyap:esp32:${board}`, sketch, '--build-path', buildPath, '--config-file', config, '--libraries', path.join(projectRoot, 'libraries')],
      { cwd: cliCwd }
    );
    let out = '';
    proc.stdout.on('data', (d) => (out += d));
    proc.stderr.on('data', (d) => (out += d));
    proc.on('close', (code) => {
      const errors = out
        .split(/\r?\n/)
        .filter((l) => /error:|#error|fatal error|No such file|was not declared|has no member|no matching/.test(l))
        .map((l) => l.replace(/^.*[\\/]((?:smoke|epni|libraries)[\\/])/, '$1'))
        .slice(0, 4);
      if (code === 0) fs.rmSync(buildPath, { recursive: true, force: true });
      resolve({ board, name, ok: code === 0, seconds: Math.round((Date.now() - start) / 1000), errors });
    });
    proc.on('error', (err) => resolve({ board, name, ok: false, seconds: 0, errors: [err.message] }));
  });

fs.mkdirSync(outDir, { recursive: true });
// Kaldığı yerden devam: başarıyla derlenmiş kart+sketch çiftleri progress.jsonl içinde tutulur.
// Sıfırdan başlamak için: --fresh
const progressFile = path.join(outDir, "progress.jsonl");
if (process.argv.includes("--fresh")) fs.rmSync(progressFile, { force: true });
const done = new Map();
if (fs.existsSync(progressFile)) {
  for (const line of fs.readFileSync(progressFile, "utf8").split(/\r?\n/)) {
    if (!line.trim()) continue;
    try { const r = JSON.parse(line); done.set(r.board + "/" + r.name, r); } catch {}
  }
}
const results = [];
for (const t of tasks) {
  const prev = done.get(t.board + "/" + t.name);
  if (prev && prev.ok) results.push(prev);
}
const pending = tasks.filter((t) => !(done.get(t.board + "/" + t.name) || {}).ok);
console.log(`Toplam ${tasks.length} derleme, önceden başarılı ${results.length}, kalan ${pending.length}`);
let next = 0;
const worker = async () => {
  while (next < pending.length) {
    const t = pending[next++];
    const r = await compileOne(t);
    results.push(r);
    fs.appendFileSync(progressFile, JSON.stringify(r) + "\n");
    console.log(`${r.ok ? 'OK  ' : 'FAIL'} ${r.board} ${r.name} (${r.seconds}s)`);
    if (!r.ok) r.errors.forEach((e) => console.log('     ' + e));
  }
};
await Promise.all(Array.from({ length: jobs }, worker));

const tag = boards.length === ALL_BOARDS.length ? 'all' : boards.join('_');
fs.writeFileSync(path.join(outDir, `results_${tag}_${scope}.json`), JSON.stringify(results, null, 2));
for (const board of boards) {
  const rs = results.filter((r) => r.board === board);
  console.log(`${board}: ${rs.filter((r) => r.ok).length}/${rs.length} başarılı`);
}
process.exit(results.every((r) => r.ok) ? 0 : 1);
