import { SerialPort } from 'serialport';
import { SerialPortInfo } from '../../core/types';
import { SUPPORTED_BOARDS } from '../../core/boards/boardDefinitions';

// Deneyap kartlarındaki USB-seri yongaları: Espressif yerel USB (S2/S3/C3), Silicon Labs CP210x, WCH CH340.
// Fare, klavye gibi USB cihazları seri port (COM) olmadığı için bu listeye hiç gelmez.
const DENEYAP_USB_VIDS = ['303a', '10c4', '1a86'];

export class SerialPortManager {
  private static instance: SerialPortManager;
  private activePort: SerialPort | null = null;
  private onDataCallback: ((data: string) => void) | null = null;

  private constructor() {}

  public static getInstance(): SerialPortManager {
    if (!SerialPortManager.instance) {
      SerialPortManager.instance = new SerialPortManager();
    }
    return SerialPortManager.instance;
  }

  public async listPorts(): Promise<SerialPortInfo[]> {
    try {
      const ports = await SerialPort.list();
      const list: SerialPortInfo[] = ports.map((p) => {
        const manufacturer = p.manufacturer || '';
        const vid = (p.vendorId || '').toLowerCase();
        const pid = (p.productId || '').toLowerCase();
        const isDeneyap = DENEYAP_USB_VIDS.includes(vid) || /deneyap|turkish technology team/i.test(manufacturer);
        const board = vid === '303a' ? SUPPORTED_BOARDS.find((b) => b.pid && b.pid.toLowerCase() === pid) : undefined;

        let friendlyName = p.path;
        if (board) friendlyName += ` (${board.name})`;
        else if (manufacturer) friendlyName += ` (${manufacturer})`;
        if (isDeneyap) friendlyName += ' [Deneyap / ESP Uyumlu]';

        return {
          path: p.path,
          manufacturer: p.manufacturer,
          vendorId: p.vendorId,
          productId: p.productId,
          serialNumber: p.serialNumber,
          friendlyName,
          isDeneyap,
          boardId: board?.id
        };
      });
      // Deneyap uyumlu portlar listenin başında
      return list.sort((x, y) => Number(!!y.isDeneyap) - Number(!!x.isDeneyap));
    } catch (err) {
      console.error('Port listeleme hatası:', err);
      return [];
    }
  }

  public async open(
    portPath: string,
    baudRate: number = 115200,
    onData: (chunk: string) => void
  ): Promise<boolean> {
    await this.close(); // Açık bir port varsa önce kapat

    return new Promise((resolve) => {
      try {
        this.activePort = new SerialPort({
          path: portPath,
          baudRate: baudRate,
          autoOpen: false
        });

        this.onDataCallback = onData;

        this.activePort.open((err) => {
          if (err) {
            console.error('Port açılamadı:', err.message);
            this.activePort = null;
            resolve(false);
            return;
          }

          this.activePort?.on('data', (data: Buffer) => {
            if (this.onDataCallback) {
              this.onDataCallback(data.toString('utf-8'));
            }
          });

          this.activePort?.on('error', (portErr) => {
            console.error('Seri port hatası:', portErr.message);
          });

          resolve(true);
        });
      } catch (e) {
        console.error('Serial port oluşturma hatası:', e);
        resolve(false);
      }
    });
  }

  public write(data: string): Promise<boolean> {
    return new Promise((resolve) => {
      if (!this.activePort || !this.activePort.isOpen) {
        resolve(false);
        return;
      }

      this.activePort.write(data, (err) => {
        if (err) {
          console.error('Veri gönderme hatası:', err.message);
          resolve(false);
        } else {
          resolve(true);
        }
      });
    });
  }

  /**
   * Portu kapatır ve işletim sistemi portu gerçekten bırakana kadar bekler.
   * (Kapatma beklenmeden arduino-cli upload başlatılırsa "Access denied / port busy"
   * hatası alınabilir.)
   */
  public close(): Promise<boolean> {
    const port = this.activePort;
    this.activePort = null;
    this.onDataCallback = null;

    if (!port || !port.isOpen) {
      return Promise.resolve(false);
    }

    return new Promise((resolve) => {
      port.removeAllListeners('data');
      port.close((err) => {
        if (err) console.error('Port kapatma hatası:', err.message);
        resolve(true);
      });
    });
  }

  public isOpen(): boolean {
    return !!(this.activePort && this.activePort.isOpen);
  }
}
