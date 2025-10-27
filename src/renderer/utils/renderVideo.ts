import { RenderParams, RenderResult } from "../../preload";

export async function renderVideo(params: RenderParams): Promise<RenderResult> {
  try {
    const result = await window.electronAPI.startRender(params);
    return result;
  } catch (error) {
    console.error("Render video error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
