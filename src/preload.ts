import { contextBridge, ipcRenderer } from "electron";

export interface ElectronAPI {
  startRender: (params: RenderParams) => Promise<RenderResult>;
  onRenderProgress: (callback: (progress: number) => void) => void;
  onRenderDone: (callback: (result: RenderResult) => void) => void;
  onRenderError: (callback: (error: string) => void) => void;
  removeAllListeners: (channel: string) => void;
}

export interface RenderParams {
  startNumber: number;
  endNumber: number;
  duration: number;
  fontSize: number;
  color: string;
  easing: string;
  unitLabel: string;
}

export interface RenderResult {
  success: boolean;
  path?: string;
  error?: string;
  cancelled?: boolean;
}

contextBridge.exposeInMainWorld("electronAPI", {
  startRender: (params: RenderParams) =>
    ipcRenderer.invoke("odometer:start-render", params),
  onRenderProgress: (callback: (progress: number) => void) => {
    ipcRenderer.on("odometer:render-progress", (_, progress) =>
      callback(progress)
    );
  },
  onRenderDone: (callback: (result: RenderResult) => void) => {
    ipcRenderer.on("odometer:render-done", (_, result) => callback(result));
  },
  onRenderError: (callback: (error: string) => void) => {
    ipcRenderer.on("odometer:render-error", (_, error) => callback(error));
  },
  removeAllListeners: (channel: string) => {
    ipcRenderer.removeAllListeners(channel);
  },
} as ElectronAPI);
