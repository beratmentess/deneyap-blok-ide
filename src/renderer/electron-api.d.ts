import type { ElectronAPI } from '../core/types';

declare global {
  interface Window {
    /** preload.ts ile sunulur; tarayıcıda (vite dev, Electron dışı) tanımsız olabilir */
    electronAPI?: ElectronAPI;
  }
}

export {};
