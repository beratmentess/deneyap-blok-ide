import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron';
import type { CompileOptions, UploadOptions, ProjectData, ElectronAPI } from '../../core/types';

const api: ElectronAPI = {
  listPorts: () => ipcRenderer.invoke('serial:list-ports'),
  compile: (options: CompileOptions) => ipcRenderer.invoke('compiler:compile', options),
  upload: (options: UploadOptions) => ipcRenderer.invoke('uploader:upload', options),
  getToolchainStatus: () => ipcRenderer.invoke('toolchain:get-status'),

  openSerialMonitor: (port: string, baudRate: number) =>
    ipcRenderer.invoke('serial:open', port, baudRate),
  closeSerialMonitor: () => ipcRenderer.invoke('serial:close'),
  sendSerialData: (data: string) => ipcRenderer.invoke('serial:write', data),

  onSerialData: (callback) => {
    const subscription = (_event: IpcRendererEvent, value: string) => callback(value);
    ipcRenderer.on('serial:data', subscription);
    return () => {
      ipcRenderer.removeListener('serial:data', subscription);
    };
  },

  onSerialClosed: (callback) => {
    const subscription = () => callback();
    ipcRenderer.on('serial:closed', subscription);
    return () => {
      ipcRenderer.removeListener('serial:closed', subscription);
    };
  },

  onBuildLog: (callback) => {
    const subscription = (_event: IpcRendererEvent, value: string) => callback(value);
    ipcRenderer.on('build:log', subscription);
    return () => {
      ipcRenderer.removeListener('build:log', subscription);
    };
  },

  saveProject: (project: ProjectData) => ipcRenderer.invoke('project:save', project),
  saveProjectAs: (project: ProjectData) => ipcRenderer.invoke('project:save-as', project),
  loadProject: () => ipcRenderer.invoke('project:load'),
  resetProjectPath: () => ipcRenderer.invoke('project:reset-path')
};

contextBridge.exposeInMainWorld('electronAPI', api);
