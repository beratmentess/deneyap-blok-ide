// Otomatik güncelleme için Ed25519 imza anahtarı üretir (yalnızca BİR KEZ çalıştırılır).
//
// Kullanım:  node scripts/imza-anahtari-olustur.mjs
//
//  - Gizli anahtar proje klasörünün DIŞINA yazılır:
//      %USERPROFILE%\.deneyap-blok-ide\guncelleme-imza-ozel.pem
//    (başka bir yer için DENEYAP_IMZA_ANAHTARI ortam değişkenine tam yol verin)
//  - Açık anahtar src/main/updater/updatePublicKey.ts dosyasına yazılır ve uygulamaya gömülür.
//
// ÖNEMLİ: Gizli anahtarı yedekleyin (ör. şifreli bir USB belleğe) ve kimseyle paylaşmayın.
// Kaybolursa, dağıtılmış sürümler yeni güncellemeleri kabul etmez; kullanıcıların yeni kurulum
// dosyasını elle kurması gerekir. Anahtar zaten varsa üzerine YAZILMAZ.
import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const defaultKeyPath = path.join(os.homedir(), '.deneyap-blok-ide', 'guncelleme-imza-ozel.pem');
const keyPath = path.resolve(process.env.DENEYAP_IMZA_ANAHTARI || defaultKeyPath);
const publicKeyFile = path.join(root, 'src', 'main', 'updater', 'updatePublicKey.ts');

const rel = path.relative(root, keyPath);
if (!rel.startsWith('..') && !path.isAbsolute(rel)) {
  console.error(`Gizli anahtar proje klasörünün içinde olamaz: ${keyPath}`);
  process.exit(1);
}

let privateKey;
if (fs.existsSync(keyPath)) {
  privateKey = crypto.createPrivateKey(fs.readFileSync(keyPath, 'utf8'));
  console.log(`Var olan gizli anahtar kullanılıyor (üzerine yazılmadı): ${keyPath}`);
} else {
  const pair = crypto.generateKeyPairSync('ed25519');
  privateKey = pair.privateKey;
  fs.mkdirSync(path.dirname(keyPath), { recursive: true });
  fs.writeFileSync(keyPath, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600, flag: 'wx' });
  console.log(`Yeni gizli anahtar oluşturuldu: ${keyPath}`);
  console.log('>>> Bu dosyayı şimdi güvenli bir yere YEDEKLEYİN. <<<');
}
if (privateKey.asymmetricKeyType !== 'ed25519') {
  console.error('Anahtar Ed25519 değil.');
  process.exit(1);
}

const publicPem = crypto.createPublicKey(privateKey).export({ type: 'spki', format: 'pem' }).toString();
const src = fs.readFileSync(publicKeyFile, 'utf8');
const next = src.replace(/export const UPDATE_PUBLIC_KEY_PEM = [^;]*;/, `export const UPDATE_PUBLIC_KEY_PEM = ${JSON.stringify(publicPem)};`);
if (next === src && !src.includes(JSON.stringify(publicPem))) {
  console.error(`Açık anahtar yazılamadı: ${publicKeyFile}`);
  process.exit(1);
}
fs.writeFileSync(publicKeyFile, next);
console.log(`Açık anahtar yazıldı: ${path.relative(root, publicKeyFile)}`);
console.log('Şimdi uygulamayı yeniden paketleyin (npm run package); bu sürümden sonra güncellemeler imzalı olmalıdır.');
