// Otomatik güncelleme için GitHub Release dosyalarını hazırlar.
//
// Kullanım (önce `npm run package`):
//   node scripts/make-update.mjs              -> yalnızca uygulama (app.asar + libraries), birkaç MB
//   node scripts/make-update.mjs --toolchain  -> derleyici paketini de ekler (yalnızca derleyici değiştiyse)
//
// guncelleme.json, gizli anahtarla imzalanır (guncelleme.json.sig). Anahtar yoksa önce bir kez:
//   node scripts/imza-anahtari-olustur.mjs
// Gizli anahtar yolu: DENEYAP_IMZA_ANAHTARI ya da %USERPROFILE%\.deneyap-blok-ide\guncelleme-imza-ozel.pem
//
// Çıktı: release/update/ klasörü. İçindeki TÜM dosyaları GitHub'da yeni sürümün (ör. v1.1.1)
// "Assets" kısmına yükleyin. package.json "version" alanı yeni sürüm numarası olmalı.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import os from 'os';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const resources = path.join(root, 'release', 'win-unpacked', 'resources');
const out = path.join(root, 'release', 'update');

if (!fs.existsSync(path.join(resources, 'app.asar'))) {
  console.error('release/win-unpacked bulunamadı. Önce `npm run package` çalıştırın.');
  process.exit(1);
}
// --- İmza anahtarını yükle ve paketlenmiş uygulamadaki açık anahtarla eşleştiğini doğrula ---
const keyPath = path.resolve(process.env.DENEYAP_IMZA_ANAHTARI || path.join(os.homedir(), '.deneyap-blok-ide', 'guncelleme-imza-ozel.pem'));
if (!fs.existsSync(keyPath)) {
  console.error(`İmza anahtarı bulunamadı: ${keyPath}\nÖnce: node scripts/imza-anahtari-olustur.mjs (ve ardından npm run package)`);
  process.exit(1);
}
const privateKey = crypto.createPrivateKey(fs.readFileSync(keyPath, 'utf8'));
const publicPem = crypto.createPublicKey(privateKey).export({ type: 'spki', format: 'pem' }).toString();
const pubBody = publicPem.split(/\r?\n/).filter((l) => l && !l.startsWith('-----')).join('');
const asarBytes = fs.readFileSync(path.join(resources, 'app.asar'));
if (!asarBytes.includes(Buffer.from(pubBody))) {
  console.error('Paketlenmiş uygulamadaki (app.asar) açık anahtar bu gizli anahtarla eşleşmiyor.\n' +
    'Önce `node scripts/imza-anahtari-olustur.mjs`, sonra `npm run package` çalıştırın.');
  process.exit(1);
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const files = [];

function addFile(src, asset, type, target) {
  const dest = path.join(out, asset);
  fs.copyFileSync(src, dest);
  files.push({ asset, sha256: sha256(dest), size: fs.statSync(dest).size, type, target });
}

function addZip(dir, asset, target) {
  const dest = path.join(out, asset);
  // Windows 10/11 ile gelen tar.exe zip üretebilir ve açabilir
  execFileSync(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe'), ['-a', '-cf', dest, '-C', dir, '.'], { stdio: 'inherit' });
  files.push({ asset, sha256: sha256(dest), size: fs.statSync(dest).size, type: 'zip', target });
}

addFile(path.join(resources, 'app.asar'), 'app.asar', 'file', 'app.asar');
addZip(path.join(resources, 'libraries'), 'libraries.zip', 'libraries');
if (process.argv.includes('--toolchain')) addZip(path.join(resources, 'toolchain'), 'toolchain.zip', 'toolchain');

if (!/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(pkg.version)) {
  console.error(`package.json sürümü X.Y.Z biçiminde olmalı: ${pkg.version}`);
  process.exit(1);
}
const manifest = { version: pkg.version, files };
const manifestBytes = Buffer.from(JSON.stringify(manifest, null, 2), 'utf8');
fs.writeFileSync(path.join(out, 'guncelleme.json'), manifestBytes);
const signature = crypto.sign(null, manifestBytes, privateKey);
if (!crypto.verify(null, manifestBytes, crypto.createPublicKey(publicPem), signature)) {
  console.error('İmza doğrulanamadı.');
  process.exit(1);
}
fs.writeFileSync(path.join(out, 'guncelleme.json.sig'), signature.toString('base64'));

console.log(`Sürüm ${pkg.version} için güncelleme dosyaları hazır: ${out}`);
for (const f of files) console.log(`  ${f.asset.padEnd(16)} ${(f.size / 1048576).toFixed(1)} MB`);
console.log('  guncelleme.json');
console.log('  guncelleme.json.sig  (imza)');
