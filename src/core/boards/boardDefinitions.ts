import { BoardInfo } from '../types';

// Pin listeleri deneyap:esp32 2.1.1 çekirdeğindeki variants/<kart>/pins_arduino.h dosyalarından alınmıştır.
// Bloklardaki pin açılır listeleri seçili kartın listesini gösterir; olmayan bir pin kullanılırsa
// derleme öncesi uyarı verilir.
const range = (prefix: string, count: number) => Array.from({ length: count }, (_, i) => `${prefix}${i}`);

export const SUPPORTED_BOARDS: BoardInfo[] = [
  {
    id: 'deneyapkart',
    name: 'Deneyap Kart',
    fqbn: 'deneyap:esp32:deneyapkart',
    chip: 'ESP32',
    digitalPins: range('D', 16),
    analogPins: range('A', 6),
    // D2/D3 (TX/RX) ve D8 (BOOT) dışarıda bırakıldı
    pwmPins: ['D0', 'D1', 'D4', 'D5', 'D6', 'D7', 'D9', 'D10', 'D11', 'D12', 'D13', 'D14', 'D15'],
    i2cPins: { sda: 'D10', scl: 'D11' }, // SDA=4, SCL=15
    spiPins: { sck: 'D5', mosi: 'D7', miso: 'D6', ss: 'D4' },
    defaultUploadBaud: 921600,
    hasRgb: true,
    rgbType: 'pins',
    hasBluetooth: true,
    bluetooth: 'classic',
    hasWifi: true,
    hasImu: true,
    hasMic: true,
    description: 'ESP32 tabanlı, dahili IMU (LSM6DSM), dahili mikrofon ve RGB LED barındıran ana kart.'
  },
  {
    id: 'deneyapkart1A',
    name: 'Deneyap Kart 1A',
    fqbn: 'deneyap:esp32:deneyapkart1A',
    chip: 'ESP32',
    digitalPins: range('D', 16),
    analogPins: range('A', 6),
    pwmPins: ['D0', 'D1', 'D4', 'D5', 'D6', 'D7', 'D9', 'D10', 'D11', 'D12', 'D13', 'D14', 'D15'],
    i2cPins: { sda: 'D10', scl: 'D11' },
    spiPins: { sck: 'D5', mosi: 'D7', miso: 'D6', ss: 'D4' },
    defaultUploadBaud: 921600,
    hasRgb: true,
    rgbType: 'addressable',
    hasBluetooth: true,
    bluetooth: 'classic',
    hasWifi: true,
    hasImu: false,
    hasMic: false,
    description: 'Kompakt form faktörü, ESP32 işlemci ve dahili adreslenebilir RGB LED.'
  },
  {
    id: 'deneyapkart1Av2',
    name: 'Deneyap Kart 1A v2',
    fqbn: 'deneyap:esp32:deneyapkart1Av2',
    chip: 'ESP32-S3',
    vid: '303a',
    pid: '8147',
    digitalPins: range('D', 20),
    analogPins: range('A', 9),
    pwmPins: range('D', 20),
    i2cPins: { sda: 'SDA', scl: 'SCL' },
    spiPins: { sck: 'SCK', mosi: 'MOSI', miso: 'MISO', ss: 'SS' },
    defaultUploadBaud: 921600,
    hasRgb: true,
    rgbType: 'addressable',
    hasBluetooth: true,
    bluetooth: 'ble',
    hasWifi: true,
    hasImu: false,
    hasMic: false,
    description: 'ESP32-S3 mimarisi, yerel USB desteği, BLE ve adreslenebilir RGB LED.'
  },
  {
    id: 'deneyapkart1Av3',
    name: 'Deneyap Kart 1A v3',
    fqbn: 'deneyap:esp32:deneyapkart1Av3',
    chip: 'ESP32-S3',
    vid: '303a',
    pid: '83dd',
    digitalPins: range('D', 30),
    analogPins: range('A', 18),
    pwmPins: range('D', 30),
    i2cPins: { sda: 'SDA', scl: 'SCL' },
    spiPins: { sck: 'SCK', mosi: 'MOSI', miso: 'MISO', ss: 'SS' },
    defaultUploadBaud: 921600,
    hasRgb: true,
    rgbType: 'addressable',
    hasBluetooth: true,
    bluetooth: 'ble',
    hasWifi: true,
    hasImu: false,
    hasMic: false,
    description: 'ESP32-S3 tabanlı 1A ailesinin üçüncü sürümü, BLE ve adreslenebilir RGB LED.'
  },
  {
    id: 'deneyapmini',
    name: 'Deneyap Mini',
    fqbn: 'deneyap:esp32:deneyapmini',
    chip: 'ESP32-S2',
    vid: '303a',
    pid: '8141',
    digitalPins: range('D', 17),
    analogPins: range('A', 7),
    pwmPins: range('D', 17),
    i2cPins: { sda: 'SDA', scl: 'SCL' },
    spiPins: { sck: 'SCK', mosi: 'MOSI', miso: 'MISO', ss: 'SS' },
    defaultUploadBaud: 921600,
    hasRgb: true,
    rgbType: 'pins',
    hasBluetooth: false,
    bluetooth: 'none',
    hasWifi: true,
    hasImu: false,
    hasMic: false,
    description: 'ESP32-S2 mikrodenetleyici, yerel USB ve küçük boyut (Bluetooth donanımı yok).'
  },
  {
    id: 'deneyapminiv2',
    name: 'Deneyap Mini v2',
    fqbn: 'deneyap:esp32:deneyapminiv2',
    chip: 'ESP32-S2',
    vid: '303a',
    pid: '8144',
    digitalPins: range('D', 15),
    analogPins: range('A', 8),
    pwmPins: range('D', 15),
    i2cPins: { sda: 'SDA', scl: 'SCL' },
    spiPins: { sck: 'SCK', mosi: 'MOSI', miso: 'MISO', ss: 'SS' },
    defaultUploadBaud: 921600,
    hasRgb: true,
    rgbType: 'addressable',
    hasBluetooth: false,
    bluetooth: 'none',
    hasWifi: true,
    hasImu: false,
    hasMic: false,
    description: 'Güncellenmiş ESP32-S2 revizyonu, USB arayüzü ve adreslenebilir RGB LED (Bluetooth donanımı yok).'
  },
  {
    id: 'deneyapkartg',
    name: 'Deneyap Kart G',
    fqbn: 'deneyap:esp32:deneyapkartg',
    chip: 'ESP32-C3',
    vid: '303a',
    pid: '814a',
    digitalPins: range('D', 7),
    analogPins: range('A', 6),
    pwmPins: range('D', 7),
    i2cPins: { sda: 'SDA', scl: 'SCL' },
    spiPins: { sck: 'SCK', mosi: 'MOSI', miso: 'MISO', ss: 'SS' },
    defaultUploadBaud: 921600,
    hasRgb: true,
    rgbType: 'addressable',
    hasBluetooth: true,
    bluetooth: 'ble',
    hasWifi: true,
    hasImu: false,
    hasMic: false,
    description: 'RISC-V 32-bit tek çekirdekli ESP32-C3, BLE ve dahili adreslenebilir RGB LED.'
  },
  {
    id: 'deneyapkartv2',
    name: 'Deneyap Kart v2',
    fqbn: 'deneyap:esp32:deneyapkartv2',
    chip: 'ESP32-S3',
    vid: '303a',
    pid: '82eb',
    digitalPins: range('D', 30),
    analogPins: range('A', 18),
    pwmPins: range('D', 30),
    i2cPins: { sda: 'SDA', scl: 'SCL' },
    spiPins: { sck: 'SCK', mosi: 'MOSI', miso: 'MISO', ss: 'SS' },
    defaultUploadBaud: 921600,
    hasRgb: true,
    rgbType: 'addressable',
    hasBluetooth: true,
    bluetooth: 'ble',
    hasWifi: true,
    hasImu: true,
    hasMic: false,
    description: 'İkinci nesil Deneyap Kart; ESP32-S3, BLE ve adreslenebilir RGB LED.'
  }
];

export function getBoardById(id: string): BoardInfo {
  const found = SUPPORTED_BOARDS.find((b) => b.id === id);
  return found || SUPPORTED_BOARDS[0];
}

/** Kodda kullanılan D/A pin adlarından seçili kartta bulunmayanları döndürür. */
export function findUnsupportedPins(code: string, board: BoardInfo): string[] {
  const valid = new Set([...board.digitalPins, ...board.analogPins]);
  const used = new Set<string>();
  // Yorum satırlarını ve metinleri atla
  const stripped = code.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/"(?:\\.|[^"\\])*"/g, '""');
  for (const m of stripped.matchAll(/\b([DA](?:[0-9]|[1-9][0-9]))\b/g)) used.add(m[1]);
  return [...used].filter((p) => !valid.has(p)).sort((a, b) => a.localeCompare(b, 'tr', { numeric: true }));
}

/** Kartın desteklemediği özellikler için kod üzerinden kullanıcıya gösterilecek uyarılar. */
export function findUnsupportedFeatures(code: string, board: BoardInfo): string[] {
  const warnings: string[] = [];
  if (/DeneyapBluetooth|BluetoothSerial/.test(code) && board.bluetooth === 'none') {
    warnings.push(`${board.name} kartında Bluetooth donanımı yok (ESP32-S2). Bluetooth blokları bu kartta çalışmaz.`);
  }
  if (/DahiliMikrofon/.test(code) && !board.hasMic) {
    warnings.push(`${board.name} kartında dahili mikrofon yok. Harici analog ses sensörü (KY-038) kullanın.`);
  }
  if (/DeneyapBluetooth/.test(code) && board.bluetooth === 'ble') {
    warnings.push(
      `${board.name} kartında Bluetooth, BLE (Bluetooth Low Energy) olarak çalışır. Telefonda eşleştirme yapmadan, BLE destekli bir uygulamayla (ör. Serial Bluetooth Terminal > BLE, nRF Connect) bağlanın.`
    );
  }
  return warnings;
}
