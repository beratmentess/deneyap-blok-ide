export interface BoardInfo {
  id: string;
  name: string;
  fqbn: string;
  chip: string;
  vid?: string;
  pid?: string;
  digitalPins: string[];
  analogPins: string[];
  pwmPins: string[];
  i2cPins: { sda: string; scl: string };
  spiPins: { sck: string; mosi: string; miso: string; ss: string };
  defaultUploadBaud: number;
  hasRgb: boolean;
  /** pins: ayrı LEDR/LEDG/LEDB pinleri, addressable: tek adreslenebilir RGB LED (RGBLED) */
  rgbType: 'pins' | 'addressable';
  hasBluetooth: boolean;
  /** classic: klasik Bluetooth (ESP32), ble: yalnızca BLE (S3/C3), none: Bluetooth yok (S2) */
  bluetooth: 'classic' | 'ble' | 'none';
  hasWifi: boolean;
  hasImu: boolean;
  hasMic: boolean;
  description: string;
}

export interface SerialPortInfo {
  path: string;
  manufacturer?: string;
  vendorId?: string;
  productId?: string;
  serialNumber?: string;
  friendlyName?: string;
  /** Deneyap kartlarında kullanılan USB yongası (ESP32 yerel USB 303a, CP210x 10c4, CH340 1a86) */
  isDeneyap?: boolean;
  /** USB PID'den tanınan kart (yalnızca yerel USB'li kartlar: S2/S3/C3) */
  boardId?: string;
}

export interface CompileOptions {
  boardId: string;
  code: string;
  buildPath?: string;
}

export interface CompileResult {
  success: boolean;
  output: string;
  error?: string;
  binaryPath?: string;
  buildPath?: string;
  /** Derlenen .ino dosyasının bulunduğu sketch klasörü (upload için gerekir) */
  sketchPath?: string;
  programSize?: number;
  programMaxSize?: number;
  dataSize?: number;
  dataMaxSize?: number;
}

export interface UploadOptions {
  boardId: string;
  port: string;
  code?: string;
  buildPath?: string;
}

export interface UploadResult {
  success: boolean;
  output: string;
  error?: string;
}

export interface ProjectData {
  version: string;
  name: string;
  boardId: string;
  workspaceState: any; // Blockly JSON serialization
  cppCode?: string;
  /** Kayıt anındaki editör modu ve metin editöründeki kod */
  viewMode?: 'blocks' | 'code';
  manualCode?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ToolchainStatus {
  isReady: boolean;
  cliVersion?: string;
  deneyapCoreVersion?: string;
  missingComponents: string[];
  toolchainPath: string;
}

export interface SaveProjectResult {
  success: boolean;
  filePath?: string;
  error?: string;
}

export interface LoadProjectResult {
  success: boolean;
  data?: ProjectData;
  filePath?: string;
  error?: string;
}

/**
 * preload.ts tarafından `window.electronAPI` olarak sunulan IPC köprüsünün sözleşmesi.
 * main.ts'deki ipcMain.handle kanalları ve renderer kullanımları bu tipe göre denetlenir.
 */
export interface ElectronAPI {
  listPorts: () => Promise<SerialPortInfo[]>;
  compile: (options: CompileOptions) => Promise<CompileResult>;
  upload: (options: UploadOptions) => Promise<UploadResult>;
  getToolchainStatus: () => Promise<ToolchainStatus>;

  openSerialMonitor: (port: string, baudRate: number) => Promise<boolean>;
  closeSerialMonitor: () => Promise<boolean>;
  sendSerialData: (data: string) => Promise<boolean>;
  onSerialData: (callback: (data: string) => void) => () => void;
  /** Ana süreç seri portu kapattığında (ör. yükleme öncesi) tetiklenir */
  onSerialClosed: (callback: () => void) => () => void;

  onBuildLog: (callback: (log: string) => void) => () => void;

  saveProject: (project: ProjectData) => Promise<SaveProjectResult>;
  saveProjectAs: (project: ProjectData) => Promise<SaveProjectResult>;
  loadProject: () => Promise<LoadProjectResult>;
  /** "Yeni Proje" sonrası "Kaydet"in eski dosyanın üzerine yazmasını engeller */
  resetProjectPath: () => Promise<boolean>;
}
