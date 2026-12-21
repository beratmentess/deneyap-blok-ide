/**
 * Sessiz otomatik güncelleme (GitHub Releases).
 *
 * İlkeler:
 *  - İnternet yoksa hiçbir şey olmaz: hata gösterilmez, uygulama çevrimdışı çalışmaya devam eder.
 *  - Güncelleme arka planda iner, SHA-256 ile doğrulanır ve "bekleyen" olarak saklanır.
 *  - Uygulama AÇIKKEN hiçbir dosya değiştirilmez. Dosyalar uygulama kapandıktan sonra,
 *    ayrı ve gizli bir PowerShell betiğiyle değiştirilir (kart yüklemesi asla kesilmez).
 *  - Değiştirme başarısız olursa yedekten geri alınır; eski sürüm çalışmaya devam eder.
 *  - Kullanıcı projelerine (.dblock dosyaları) dokunulmaz; yalnızca resources/ altı güncellenir.
 *
 * Release'te beklenen dosyalar:
 *  - guncelleme.json : { version, notes?, files: [{ asset, sha256, size, type: 'file'|'zip', target }] }
 *  - guncelleme.json.sig : guncelleme.json'un Ed25519 imzası (base64). Uygulamaya gömülü açık
 *      anahtarla (updatePublicKey.ts) doğrulanmayan manifest yok sayılır; böylece GitHub hesabı
 *      ele geçirilse bile gizli anahtar olmadan sahte güncelleme dağıtılamaz.
 *      type 'file' -> resources/<target> dosyasının yerine konur (ör. app.asar)
 *      type 'zip'  -> resources/<target> klasörüne açılır, var olan dosyaların üzerine yazar
 *                     (ör. libraries, ya da derleyicinin yalnızca değişen kısmı: toolchain)
 *  - files[].asset adlı her dosya
 *
 * Bu dosyaları scripts/make-update.mjs üretir.
 */
import { app, net } from 'electron';
import { spawnSync } from 'child_process';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { Readable, Transform } from 'stream';
import { pipeline } from 'stream/promises';
import { UPDATE_PUBLIC_KEY_PEM } from './updatePublicKey';

const REPO = 'beratmentess/deneyap-blok-ide';
const MANIFEST_ASSET = 'guncelleme.json';
const SIGNATURE_ASSET = 'guncelleme.json.sig';
/** İndirme adresleri yalnızca bu deponun release dosyaları olabilir. */
const DOWNLOAD_PREFIX = `https://github.com/${REPO}/releases/download/`;
/** Tek bir güncelleme dosyası için üst sınır (derleyici paketi dahil). */
const MAX_ASSET_BYTES = 8 * 1024 * 1024 * 1024;
const MAX_MANIFEST_BYTES = 1024 * 1024;
const VERSION_RE = /^\d{1,4}\.\d{1,4}\.\d{1,4}$/;
const ASSET_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/;
/** resources/ altında değiştirilmesine izin verilen hedefler. */
const ALLOWED_TARGETS: Record<UpdateFile['type'], readonly string[]> = {
  file: ['app.asar'],
  zip: ['libraries', 'toolchain']
};
const CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000; // en fazla 6 saatte bir kontrol
const REQUEST_TIMEOUT_MS = 15000;

interface UpdateFile {
  asset: string;
  sha256: string;
  size: number;
  type: 'file' | 'zip';
  target: string;
}

interface UpdateManifest {
  version: string;
  notes?: string;
  files: UpdateFile[];
}

interface PendingUpdate {
  version: string;
  files: (UpdateFile & { localPath: string })[];
}

interface UpdaterState {
  lastCheck?: number;
}

function updatesDir(): string {
  return path.join(app.getPath('userData'), 'guncellemeler');
}

function pendingFile(): string {
  return path.join(updatesDir(), 'bekleyen.json');
}

function stateFile(): string {
  return path.join(updatesDir(), 'durum.json');
}

function log(msg: string): void {
  try {
    fs.mkdirSync(updatesDir(), { recursive: true });
    fs.appendFileSync(path.join(updatesDir(), 'gunluk.txt'), `[${new Date().toISOString()}] ${msg}\n`);
  } catch {
    /* günlük yazılamazsa önemli değil */
  }
}

function readJson<T>(file: string): T | null {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8')) as T;
  } catch {
    return null;
  }
}

/** "1.2.10" > "1.2.9" karşılaştırması. Baştaki "v" yok sayılır. */
export function isNewer(remote: string, local: string): boolean {
  const parse = (v: string) => v.replace(/^v/i, '').split(/[.-]/).map((x) => parseInt(x, 10) || 0);
  const a = parse(remote);
  const b = parse(local);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;
    if (x !== y) return x > y;
  }
  return false;
}

async function fetchWithTimeout(url: string): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await net.fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Deneyap-Blok-IDE-Updater', Accept: 'application/octet-stream, application/json' }
    });
  } finally {
    clearTimeout(timer);
  }
}

function sha256OfFile(file: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    fs.createReadStream(file)
      .on('data', (d) => hash.update(d))
      .on('end', () => resolve(hash.digest('hex')))
      .on('error', reject);
  });
}

function isAllowedDownloadUrl(url: unknown): url is string {
  return typeof url === 'string' && url.startsWith(DOWNLOAD_PREFIX) && !url.includes('..');
}

/** Manifestin imzasını uygulamaya gömülü açık anahtarla doğrular. */
export function verifyManifestSignature(manifestBytes: Buffer, signatureText: string, publicKeyPem = UPDATE_PUBLIC_KEY_PEM): boolean {
  if (!publicKeyPem.trim()) return false;
  try {
    const sig = Buffer.from(signatureText.trim(), 'base64');
    if (sig.length !== 64) return false; // Ed25519 imzası her zaman 64 bayttır
    return crypto.verify(null, manifestBytes, crypto.createPublicKey(publicKeyPem), sig);
  } catch {
    return false;
  }
}

/** Manifestteki her alanı sıkı biçimde denetler; tek bir hatalı alan tüm güncellemeyi reddeder. */
export function isValidManifest(m: any): m is UpdateManifest {
  if (!m || typeof m !== 'object') return false;
  if (typeof m.version !== 'string' || !VERSION_RE.test(m.version)) return false;
  if (!Array.isArray(m.files) || m.files.length === 0 || m.files.length > 10) return false;
  const seenTargets = new Set<string>();
  for (const f of m.files) {
    if (!f || typeof f !== 'object') return false;
    if (typeof f.asset !== 'string' || !ASSET_RE.test(f.asset) || f.asset === MANIFEST_ASSET || f.asset === SIGNATURE_ASSET) return false;
    if (typeof f.sha256 !== 'string' || !/^[a-f0-9]{64}$/i.test(f.sha256)) return false;
    if (f.type !== 'file' && f.type !== 'zip') return false;
    if (typeof f.target !== 'string' || !ALLOWED_TARGETS[f.type as UpdateFile['type']].includes(f.target)) return false;
    if (seenTargets.has(f.target)) return false;
    seenTargets.add(f.target);
    if (!Number.isSafeInteger(f.size) || f.size <= 0 || f.size > MAX_ASSET_BYTES) return false;
  }
  return true;
}

async function readLimitedBody(res: Response, maxBytes: number): Promise<Buffer> {
  const len = Number(res.headers.get('content-length') || 0);
  if (len > maxBytes) throw new Error('Yanıt çok büyük');
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > maxBytes) throw new Error('Yanıt çok büyük');
  return buf;
}

async function downloadTo(url: string, dest: string, expectedSize: number): Promise<void> {
  // Büyük dosyalar için zaman aşımı yalnızca bağlantı kurulurken uygulanır.
  const res = await net.fetch(url, { headers: { 'User-Agent': 'Deneyap-Blok-IDE-Updater' } });
  if (!res.ok || !res.body) throw new Error(`İndirme başarısız (${res.status})`);
  const tmp = dest + '.part';
  let received = 0;
  const counter = new Transform({
    transform(chunk: Buffer, _enc, cb) {
      received += chunk.length;
      if (received > expectedSize) cb(new Error('Dosya beklenenden büyük, indirme durduruldu'));
      else cb(null, chunk);
    }
  });
  try {
    await pipeline(Readable.fromWeb(res.body as any), counter, fs.createWriteStream(tmp));
    if (received !== expectedSize) throw new Error(`Dosya boyutu uyuşmuyor (${received} / ${expectedSize})`);
    fs.renameSync(tmp, dest);
  } catch (e) {
    fs.rmSync(tmp, { force: true });
    throw e;
  }
}

let checking = false;

/** Arka planda yeni sürüm arar; bulursa indirip doğrular ve bekleyen güncelleme olarak kaydeder. */
export async function checkForUpdatesInBackground(): Promise<void> {
  if (!app.isPackaged || checking) return;
  checking = true;
  try {
    const state = readJson<UpdaterState>(stateFile()) ?? {};
    if (state.lastCheck && Date.now() - state.lastCheck < CHECK_INTERVAL_MS) return;

    let release: any;
    try {
      const res = await fetchWithTimeout(`https://api.github.com/repos/${REPO}/releases/latest`);
      if (!res.ok) return; // sürüm yok ya da GitHub ulaşılamıyor: sessizce geç
      release = await res.json();
    } catch {
      return; // internet yok: tamamen sessiz
    }

    fs.mkdirSync(updatesDir(), { recursive: true });
    fs.writeFileSync(stateFile(), JSON.stringify({ ...state, lastCheck: Date.now() }));

    const assets: any[] = Array.isArray(release?.assets) ? release.assets : [];
    const manifestAsset = assets.find((a) => a?.name === MANIFEST_ASSET);
    if (!manifestAsset) return;

    const signatureAsset = assets.find((a) => a?.name === SIGNATURE_ASSET);
    if (!signatureAsset) {
      log('İmzasız güncelleme yok sayıldı (guncelleme.json.sig bulunamadı).');
      return;
    }
    if (!isAllowedDownloadUrl(manifestAsset.browser_download_url) || !isAllowedDownloadUrl(signatureAsset.browser_download_url)) {
      log('Beklenmeyen indirme adresi, güncelleme atlandı.');
      return;
    }
    if (!UPDATE_PUBLIC_KEY_PEM.trim()) {
      log('Bu sürümde güncelleme açık anahtarı yok; güncellemeler kapalı.');
      return;
    }

    const manifestRes = await fetchWithTimeout(manifestAsset.browser_download_url);
    if (!manifestRes.ok) return;
    const manifestBytes = await readLimitedBody(manifestRes, MAX_MANIFEST_BYTES);
    const sigRes = await fetchWithTimeout(signatureAsset.browser_download_url);
    if (!sigRes.ok) return;
    const signatureText = (await readLimitedBody(sigRes, 4096)).toString('utf8');
    if (!verifyManifestSignature(manifestBytes, signatureText)) {
      log('Güncelleme imzası doğrulanamadı, güncelleme atlandı.');
      return;
    }
    const manifest: unknown = JSON.parse(manifestBytes.toString('utf8'));
    if (!isValidManifest(manifest)) {
      log('Güncelleme bilgisi geçersiz, güncelleme atlandı.');
      return;
    }
    if (!isNewer(manifest.version, app.getVersion())) return;

    const existing = readJson<PendingUpdate>(pendingFile());
    if (existing && existing.version === manifest.version) return; // zaten indirildi

    const dir = path.join(updatesDir(), manifest.version);
    fs.mkdirSync(dir, { recursive: true });
    const pending: PendingUpdate = { version: manifest.version, files: [] };

    for (const f of manifest.files) {
      const asset = assets.find((a) => a?.name === f.asset);
      if (!asset || !isAllowedDownloadUrl(asset.browser_download_url)) {
        log(`Güncelleme dosyası bulunamadı ya da adresi beklenmeyen: ${f.asset}`);
        return;
      }
      const local = path.join(dir, f.asset);
      const alreadyOk = fs.existsSync(local) && (await sha256OfFile(local)).toLowerCase() === f.sha256.toLowerCase();
      if (!alreadyOk) {
        log(`İndiriliyor: ${f.asset} (${manifest.version})`);
        await downloadTo(asset.browser_download_url, local, f.size);
        const sum = await sha256OfFile(local);
        if (sum.toLowerCase() !== f.sha256.toLowerCase()) {
          fs.rmSync(local, { force: true });
          log(`Doğrulama başarısız, güncelleme atlandı: ${f.asset}`);
          return;
        }
      }
      pending.files.push({ ...f, localPath: local });
    }

    fs.writeFileSync(pendingFile(), JSON.stringify(pending, null, 2));
    log(`Güncelleme hazır, uygulama kapanınca uygulanacak: ${manifest.version}`);
  } catch (e: any) {
    log(`Güncelleme kontrolü hatası: ${e?.message ?? e}`);
  } finally {
    checking = false;
  }
}

function psQuote(s: string): string {
  // PowerShell tek tırnak türlerinin (’ ‘ ‚ ‛ dahil) hepsi ikilenir: metin asla komut olarak yorumlanmaz.
  return `'${s.replace(/['\u2018\u2019\u201A\u201B]/g, (c) => c + c)}'`;
}

/** Diskteki bekleyen güncelleme kaydını betiğe girmeden önce yeniden denetler. */
function isValidPending(p: any): p is PendingUpdate {
  if (!p || typeof p !== 'object' || !isValidManifest({ version: p.version, files: p.files })) return false;
  const dir = path.join(updatesDir(), p.version);
  return p.files.every((f: any) => typeof f.localPath === 'string' && path.resolve(f.localPath) === path.join(dir, f.asset));
}

/**
 * Bekleyen bir güncelleme varsa, uygulama kapandıktan sonra çalışacak gizli bir betik başlatır.
 * Betik bu sürecin bitmesini bekler, dosyaları yedekleyip değiştirir; hata olursa yedeği geri yükler.
 */
export function applyPendingUpdateOnExit(): void {
  if (!app.isPackaged) return;
  const raw = readJson<PendingUpdate>(pendingFile());
  const pending = isValidPending(raw) ? raw : null;
  if (raw && !pending) {
    fs.rmSync(pendingFile(), { force: true });
    return;
  }
  if (!pending || !isNewer(pending.version, app.getVersion())) {
    if (pending) fs.rmSync(pendingFile(), { force: true });
    return;
  }
  if (!pending.files.every((f) => fs.existsSync(f.localPath))) {
    fs.rmSync(pendingFile(), { force: true });
    return;
  }

  const resources = process.resourcesPath;
  const logFile = path.join(updatesDir(), 'gunluk.txt');
  const lines: string[] = [
    `$ErrorActionPreference = 'Stop'`,
    `$log = ${psQuote(logFile)}`,
    `function Log($m) { Add-Content -Path $log -Value ("[" + (Get-Date -Format o) + "] " + $m) -Encoding UTF8 }`,
    `try { Wait-Process -Id ${process.pid} -Timeout 120 -ErrorAction SilentlyContinue } catch {}`,
    `Start-Sleep -Milliseconds 800`,
    `$backups = @()`,
    `try {`
  ];
  pending.files.forEach((f, i) => {
    const target = path.join(resources, f.target);
    if (f.type === 'file') {
      lines.push(
        `  $t = ${psQuote(target)}; $b = $t + '.yedek'`,
        `  if (Test-Path -LiteralPath $t) { Copy-Item -LiteralPath $t -Destination $b -Force; $backups += ,@($t, $b) }`,
        `  Copy-Item -LiteralPath ${psQuote(f.localPath)} -Destination $t -Force`
      );
    } else {
      lines.push(
        `  $t = ${psQuote(target)}; $b${i} = $t + '.yedek'`,
        `  if (Test-Path -LiteralPath $t) { if (Test-Path -LiteralPath $b${i}) { Remove-Item -LiteralPath $b${i} -Recurse -Force }; Copy-Item -LiteralPath $t -Destination $b${i} -Recurse -Force; $backups += ,@($t, $b${i}) }`,
        `  New-Item -ItemType Directory -Force -Path $t | Out-Null`,
        `  & "$env:SystemRoot\\System32\\tar.exe" -xf ${psQuote(f.localPath)} -C $t`,
        `  if ($LASTEXITCODE -ne 0) { throw (${psQuote('Arşiv açılamadı: ' + f.asset)}) }`
      );
    }
  });
  lines.push(
    `  foreach ($p in $backups) { Remove-Item -LiteralPath $p[1] -Recurse -Force -ErrorAction SilentlyContinue }`,
    `  Remove-Item -LiteralPath ${psQuote(pendingFile())} -Force -ErrorAction SilentlyContinue`,
    `  Remove-Item -LiteralPath ${psQuote(path.join(updatesDir(), pending.version))} -Recurse -Force -ErrorAction SilentlyContinue`,
    `  Log (${psQuote('Güncelleme uygulandı: ' + pending.version)})`,
    `} catch {`,
    `  Log ("Güncelleme uygulanamadı, eski sürüme dönülüyor: " + $_.Exception.Message)`,
    `  foreach ($p in $backups) { try { if (Test-Path -LiteralPath $p[0]) { Remove-Item -LiteralPath $p[0] -Recurse -Force }; Move-Item -LiteralPath $p[1] -Destination $p[0] -Force } catch {} }`,
    `  Remove-Item -LiteralPath ${psQuote(pendingFile())} -Force -ErrorAction SilentlyContinue`,
    `}`
  );

  try {
    const script = path.join(updatesDir(), 'uygula.ps1');
    // BOM'lu UTF-8: Windows PowerShell 5.1 Türkçe karakterleri doğru okusun
    fs.writeFileSync(script, '\ufeff' + lines.join('\r\n'), 'utf8');
    // Electron kapanırken kendi alt süreçlerini de sonlandırır (iş nesnesi). Betiği WMI ile
    // başlatınca bu uygulamadan bağımsız bir süreç olur ve uygulama kapandıktan sonra da çalışır.
    const cmdLine = `powershell.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -WindowStyle Hidden -File "${script}"`;
    const launcher = `$r = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = ${psQuote(cmdLine)} }; exit $r.ReturnValue`;
    const res = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', launcher], {
      windowsHide: true,
      timeout: 15000
    });
    if (res.status !== 0) throw new Error(`başlatıcı çıkış kodu ${res.status}`);
    log(`Kapanışta güncelleme betiği başlatıldı: ${pending.version}`);
  } catch (e: any) {
    log(`Güncelleme betiği başlatılamadı: ${e?.message ?? e}`);
  }
}
