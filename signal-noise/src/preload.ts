import { contextBridge, ipcMain } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  readFile: (filePath: string) => ipcMain.invoke('read-file', filePath),
  saveFile: (filePath: string, content: string) => ipcMain.invoke('save-file', filePath, content),
});

declare global {
  interface Window {
    electronAPI: {
      readFile: (filePath: string) => Promise<string>;
      saveFile: (filePath: string, content: string) => Promise<{ success?: boolean; error?: string }>;
    };
  }
}
