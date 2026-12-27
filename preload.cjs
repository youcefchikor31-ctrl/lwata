/*! © 2026 TEKHYAT N11. All rights reserved. Third-party parts belong to their authors: see Crédits. */
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('tekhyatDesktop', {
  pc: () => ipcRenderer.invoke('pc'), activate: (code) => ipcRenderer.invoke('activate', String(code)), copy: (text) => ipcRenderer.invoke('copy', String(text)), paste: () => ipcRenderer.invoke('paste'),
  status: () => ipcRenderer.invoke('status'), garage: () => ipcRenderer.invoke('garage'),
  telegram: () => ipcRenderer.invoke('telegram'), logs: () => ipcRenderer.invoke('logs'), restart: () => ipcRenderer.invoke('restart'), quit: () => ipcRenderer.invoke('quit'), fullscreen: () => ipcRenderer.invoke('fullscreen'), reason: () => ipcRenderer.invoke('reason'),
});
