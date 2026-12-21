import { app, BrowserWindow, ipcMain, dialog, IpcMainInvokeEvent, Menu, shell } from 'electron';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { ArduinoCompiler } from '../compiler/arduinoCli';
import { ArduinoUploader } from '../uploader/uploader';
import { SerialPortManager } from '../serial/serialPortManager';
import { ToolchainManager } from '../compiler/toolchainManager';
import { buildId } from '../../core/meta/buildInfo';
import { SUPPORTED_BOARDS } from '../../core/boards/boardDefinitions';
import { checkForUpdatesInBackground, applyPendingUpdateOnExit } from '../updater/autoUpdater';
import {
  CompileOptions,
  UploadOptions,
  ProjectData,
  SaveProjectResult,
  LoadProjectResult
} from '../../core/types';

let mainWindow: BrowserWindow | null = null;
const compiler = new ArduinoCompiler();
const uploader = new ArduinoUploader();
const serialManager = SerialPortManager.getInstance();
const toolchainManager = ToolchainManager.getInstance();

const devServerUrl = !app.isPackaged ? process.env.VITE_DEV_SERVER_URL : undefined;
const appIndexPath = path.resolve(__dirname, '../dist/index.html');

function samePath(a: string, b: string): boolean {
  return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b;
}

/** Uygulamanın kendi sayfası mı? (paketli: dist/index.html, geliştirme: Vite sunucusu) */
function isTrustedUrl(url: string | undefined): boolean {
  if (!url) return false;
  if (devServerUrl) {
    try {
      return new URL(url).origin === new URL(devServerUrl).origin;
    } catch {
      return false;
    }
  }
  try {
    const u = new URL(url);
    return u.protocol === 'file:' && samePath(path.resolve(fileURLToPath(u)), appIndexPath);
  } catch {
    return false;
  }
}

/** IPC mesajı yalnızca ana penceredeki kendi sayfamızdan gelirse kabul edilir. */
function assertTrustedSender(event: IpcMainInvokeEvent): void {
  const frame = event.senderFrame;
  if (!mainWindow || event.sender !== mainWindow.webContents || !frame || frame.parent !== null || !isTrustedUrl(frame.url)) {
    throw new Error('Yetkisiz istek reddedildi.');
  }
}

const MAX_CODE_LENGTH = 2 * 1024 * 1024;
const ALLOWED_BAUD_RATES = new Set([300, 1200, 2400, 4800, 9600, 14400, 19200, 28800, 38400, 57600, 74880, 115200, 230400, 250000, 460800, 500000, 921600, 1000000, 2000000]);

function validBoardId(v: unknown): string {
  // Bilinmeyen kart kimliği eskisi gibi varsayılan karta düşer (getBoardById), yalnızca türü denetlenir.
  return typeof v === 'string' && v.length <= 64 ? v : SUPPORTED_BOARDS[0].id;
}

function validCode(v: unknown): string {
  if (typeof v !== 'string' || v.length > MAX_CODE_LENGTH) throw new Error('Geçersiz kod.');
  return v;
}

function validPort(v: unknown): string {
  if (v === undefined || v === null || v === '') return ''; // "port seçin" uyarısını yükleyici verir
  // Windows: COM3, \\.\COM12; diğer sistemler: /dev/ttyUSB0 gibi. "-" ile başlayan değer seçenek sanılmasın.
  if (typeof v !== 'string' || v.length === 0 || v.length > 128 || v.startsWith('-') || /[\0\r\n]/.test(v)) {
    throw new Error('Geçersiz port.');
  }
  return v;
}

function getIconPath(): string | undefined {
  // Try multiple locations for logo
  const candidates = [
    path.join(__dirname, '..', 'dist', 'assets', 'deneyap-logo.png'),
    path.join(__dirname, '..', '..', 'src', 'renderer', 'assets', 'deneyap-logo.png'),
    path.join(process.cwd(), 'src', 'renderer', 'assets', 'deneyap-logo.png'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

/**
 * İlk açılışta masaüstüne kısayol oluşturur. Kullanıcı kısayolu silerse yeniden oluşturmaz;
 * uygulama klasörü taşındıysa var olan kısayolu yeni konuma göre düzeltir.
 */
function ensureDesktopShortcut() {
  if (!app.isPackaged || process.platform !== 'win32') return;
  try {
    const lnk = path.join(app.getPath('desktop'), 'Deneyap Blok IDE.lnk');
    const flag = path.join(app.getPath('userData'), 'kisayol-olusturuldu');
    const options = {
      target: process.execPath,
      cwd: path.dirname(process.execPath),
      icon: process.execPath,
      iconIndex: 0,
      description: 'Deneyap Blok IDE'
    };
    if (fs.existsSync(lnk)) {
      let current = '';
      try { current = shell.readShortcutLink(lnk).target; } catch { /* okunamadıysa yeniden yaz */ }
      if (path.resolve(current).toLowerCase() !== path.resolve(process.execPath).toLowerCase()) {
        shell.writeShortcutLink(lnk, 'replace', options);
      }
    } else if (!fs.existsSync(flag)) {
      shell.writeShortcutLink(lnk, 'create', options);
    }
    if (!fs.existsSync(flag)) fs.writeFileSync(flag, new Date().toISOString());
  } catch (e) {
    console.error('Masaüstü kısayolu oluşturulamadı:', e);
  }
}

/** Türkçe uygulama menüsü (Electron'un varsayılan İngilizce menüsü yerine). */
function setTurkishMenu() {
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: 'Dosya',
      submenu: [{ role: 'quit', label: 'Çıkış' }]
    },
    {
      label: 'Düzen',
      submenu: [
        { role: 'undo', label: 'Geri Al' },
        { role: 'redo', label: 'Yinele' },
        { type: 'separator' },
        { role: 'cut', label: 'Kes' },
        { role: 'copy', label: 'Kopyala' },
        { role: 'paste', label: 'Yapıştır' },
        { role: 'delete', label: 'Sil' },
        { type: 'separator' },
        { role: 'selectAll', label: 'Tümünü Seç' }
      ]
    },
    {
      label: 'Görünüm',
      submenu: [
        { role: 'zoomIn', label: 'Yakınlaştır' },
        { role: 'zoomOut', label: 'Uzaklaştır' },
        { role: 'resetZoom', label: 'Gerçek Boyut' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: 'Tam Ekran' }
      ]
    },
    {
      label: 'Pencere',
      submenu: [
        { role: 'minimize', label: 'Simge Durumuna Küçült' },
        { role: 'close', label: 'Kapat' }
      ]
    },
    {
      label: 'Yardım',
      submenu: [
        {
          label: 'Hakkında',
          click: () => {
            dialog.showMessageBox({
              type: 'info',
              title: 'Deneyap Blok IDE',
              message: `Deneyap Blok IDE ${app.getVersion()}`,
              detail: 'Deneyap kartları için çevrimdışı blok tabanlı programlama ortamı.'
            });
          }
        }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow() {
  const iconPath = getIconPath();

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: 'Deneyap Blok IDE',
    backgroundColor: '#1a1a2e',
    icon: iconPath,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      // preload yalnızca contextBridge + ipcRenderer kullanır; sandbox içinde de çalışır.
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false
    }
  });

  // Uygulama penceresi kendi sayfası dışında hiçbir yere gidemez, yeni pencere açamaz.
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!isTrustedUrl(url)) event.preventDefault();
  });
  mainWindow.webContents.on('will-attach-webview', (event) => event.preventDefault());

  // Geliştirme sunucusu yalnızca paketlenmemiş (npm run dev) sürümde kullanılır.
  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    void serialManager.close();
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  if (process.argv.includes('--imza')) {
    dialog.showMessageBoxSync({ type: 'info', title: 'Deneyap Blok IDE', message: buildId() });
    app.quit();
    return;
  }
  setTurkishMenu();
  createWindow();
  ensureDesktopShortcut();

  // Sessiz güncelleme kontrolü: açılıştan 20 sn sonra, internet yoksa hiçbir şey yapmaz.
  setTimeout(() => void checkForUpdatesInBackground(), 20000);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// İndirilmiş bir güncelleme varsa, uygulama tamamen kapandıktan sonra uygulanır.
let updateScheduled = false;
app.on('will-quit', () => {
  if (updateScheduled || process.argv.includes('--imza')) return;
  updateScheduled = true;
  applyPendingUpdateOnExit();
});

app.on('window-all-closed', () => {
  void serialManager.close();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC: Toolchain status
ipcMain.handle('toolchain:get-status', async (event) => {
  assertTrustedSender(event);
  return await toolchainManager.getStatus();
});

// IPC: Compile
ipcMain.handle('compiler:compile', async (event, options: CompileOptions) => {
  assertTrustedSender(event);
  // buildPath arayüzden kabul edilmez: derleme her zaman sabit toolchain/build klasörüne yapılır.
  const safe: CompileOptions = { boardId: validBoardId(options?.boardId), code: validCode(options?.code) };
  return await compiler.compile(safe, (logChunk) => {
    mainWindow?.webContents.send('build:log', logChunk);
  });
});

// IPC: Upload
ipcMain.handle('uploader:upload', async (event, options: UploadOptions) => {
  assertTrustedSender(event);
  const safe: UploadOptions = {
    boardId: validBoardId(options?.boardId),
    port: validPort(options?.port),
    code: options?.code === undefined ? undefined : validCode(options.code)
  };
  // Seri monitör açıksa önce kapat ve portun bırakılmasını bekle; arayüzü de bilgilendir.
  const wasOpen = await serialManager.close();
  if (wasOpen) {
    mainWindow?.webContents.send('serial:closed');
    mainWindow?.webContents.send('build:log', '[BİLGİ] Yükleme için seri monitör bağlantısı kapatıldı.\n');
  }

  return await uploader.upload(safe, (logChunk) => {
    mainWindow?.webContents.send('build:log', logChunk);
  });
});

// IPC: Serial Ports
ipcMain.handle('serial:list-ports', async (event) => {
  assertTrustedSender(event);
  return await serialManager.listPorts();
});

ipcMain.handle('serial:open', async (event, portPath: string, baudRate: number) => {
  assertTrustedSender(event);
  if (!ALLOWED_BAUD_RATES.has(baudRate)) throw new Error('Geçersiz baud hızı.');
  return await serialManager.open(validPort(portPath), baudRate, (dataChunk) => {
    mainWindow?.webContents.send('serial:data', dataChunk);
  });
});

ipcMain.handle('serial:close', async (event) => {
  assertTrustedSender(event);
  await serialManager.close();
  return true;
});

ipcMain.handle('serial:write', async (event, data: string) => {
  assertTrustedSender(event);
  if (typeof data !== 'string' || data.length > 64 * 1024) return false;
  return await serialManager.write(data);
});

// IPC: Project Save / Load
let lastSavedPath: string | null = null;

ipcMain.handle('project:reset-path', async (event) => {
  assertTrustedSender(event);
  lastSavedPath = null;
  return true;
});

ipcMain.handle('project:save', async (event, project: ProjectData): Promise<SaveProjectResult> => {
  assertTrustedSender(event);
  if (!mainWindow) return { success: false };

  // If we already have a saved path, write directly
  if (lastSavedPath) {
    try {
      fs.writeFileSync(lastSavedPath, JSON.stringify(project, null, 2), 'utf-8');
      return { success: true, filePath: lastSavedPath };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }

  // Otherwise show save dialog (first time)
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Projeyi Kaydet',
    defaultPath: `${project.name || 'projem'}.dblock`,
    filters: [
      { name: 'Deneyap Blok Projesi (*.dblock)', extensions: ['dblock'] },
      { name: 'JSON Dosyası (*.json)', extensions: ['json'] }
    ]
  });

  if (canceled || !filePath) {
    return { success: false };
  }

  try {
    fs.writeFileSync(filePath, JSON.stringify(project, null, 2), 'utf-8');
    lastSavedPath = filePath;
    return { success: true, filePath };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('project:save-as', async (event, project: ProjectData): Promise<SaveProjectResult> => {
  assertTrustedSender(event);
  if (!mainWindow) return { success: false };

  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Farklı Kaydet',
    defaultPath: `${project.name || 'projem'}.dblock`,
    filters: [
      { name: 'Deneyap Blok Projesi (*.dblock)', extensions: ['dblock'] },
      { name: 'JSON Dosyası (*.json)', extensions: ['json'] }
    ]
  });

  if (canceled || !filePath) {
    return { success: false };
  }

  try {
    fs.writeFileSync(filePath, JSON.stringify(project, null, 2), 'utf-8');
    lastSavedPath = filePath;
    return { success: true, filePath };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('project:load', async (event): Promise<LoadProjectResult> => {
  assertTrustedSender(event);
  if (!mainWindow) return { success: false };

  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
    title: 'Proje Aç',
    filters: [
      { name: 'Deneyap Blok Projesi (*.dblock; *.json)', extensions: ['dblock', 'json'] }
    ],
    properties: ['openFile']
  });

  if (canceled || filePaths.length === 0) {
    return { success: false };
  }

  try {
    const raw = fs.readFileSync(filePaths[0], 'utf-8');
    const data = JSON.parse(raw) as ProjectData;
    if (!data || typeof data !== 'object') {
      return { success: false, error: 'Geçersiz proje dosyası.' };
    }
    // Açılan dosya artık "Kaydet" hedefidir (önceki projenin üzerine yazılmasın)
    lastSavedPath = filePaths[0];
    return { success: true, data, filePath: filePaths[0] };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
});
