import { app, BrowserWindow, ipcMain, dialog } from "electron";
import { spawn } from "child_process";
import path from "path";
import { existsSync, mkdirSync, writeFileSync, rmSync } from "fs";
import ffmpegStatic from "ffmpeg-static";

declare const MAIN_WINDOW_WEBPACK_ENTRY: string;
declare const MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY: string;

if (require("electron-squirrel-startup")) {
  app.quit();
}

const createWindow = (): void => {
  const mainWindow = new BrowserWindow({
    height: 1080,
    width: 1920,
    backgroundColor: "#000000",
    webPreferences: {
      preload: MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY,
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  mainWindow.loadURL(MAIN_WINDOW_WEBPACK_ENTRY);
};

app.on("ready", createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC Handlers for video rendering
ipcMain.handle("odometer:start-render", async (event, params) => {
  const {
    startNumber,
    endNumber,
    duration,
    fontSize,
    color,
    easing,
    unitLabel,
    width = 1920,
    height = 1080,
  } = params;

  try {
    const result = await dialog.showSaveDialog({
      title: "Save Odometer Video",
      defaultPath: "odometer-animation.mp4",
      filters: [{ name: "MP4 Video", extensions: ["mp4"] }],
    });

    if (result.canceled) {
      return { success: false, cancelled: true };
    }

    const outputPath = result.filePath!;
    const tempDir = path.join(app.getPath("temp"), "odometer-render");

    // Clean up old render directory
    if (existsSync(tempDir)) {
      rmSync(tempDir, { recursive: true, force: true });
    }
    mkdirSync(tempDir, { recursive: true });

    const framesDir = path.join(tempDir, "frames");
    mkdirSync(framesDir, { recursive: true });

    const fps = 60;
    const totalFrames = Math.floor(duration * fps);

    // Create frames using Node.js canvas
    await createFrames(
      framesDir,
      startNumber,
      endNumber,
      totalFrames,
      fontSize,
      color,
      easing,
      unitLabel,
      width,
      height,
      (progress) => {
        event.sender.send(
          "odometer:render-progress",
          (progress / totalFrames) * 0.5
        );
      }
    );

    // Encode with FFmpeg
    await encodeFramesToMP4(framesDir, outputPath, fps, (progress) => {
      event.sender.send("odometer:render-progress", 0.5 + progress * 0.5);
    });

    // Cleanup temp files
    setTimeout(() => {
      try {
        rmSync(tempDir, { recursive: true, force: true });
      } catch (err) {
        console.error("Cleanup error:", err);
      }
    }, 1000);

    return { success: true, path: outputPath };
  } catch (error) {
    console.error("Render error:", error);
    return { success: false, error: (error as Error).message };
  }
});

function animateValue(
  start: number,
  end: number,
  t: number,
  easing: string
): number {
  const delta = end - start;
  let easedT = t;

  if (easing === "power1.inOut") {
    easedT = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  } else if (easing === "power2.inOut") {
    easedT = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  } else if (easing === "elastic.out") {
    const c4 = (2 * Math.PI) / 3;
    easedT =
      t === 0
        ? 0
        : t === 1
          ? 1
          : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
  }

  return start + delta * easedT;
}

async function createFrames(
  framesDir: string,
  start: number,
  end: number,
  totalFrames: number,
  fontSize: number,
  color: string,
  easing: string,
  unitLabel: string,
  width: number,
  height: number,
  onProgress: (frame: number) => void
): Promise<void> {
  // Use sharp to convert SVG to PNG
  const sharp = require("sharp");

  for (let i = 0; i < totalFrames; i++) {
    const t = i / (totalFrames - 1);
    const value = animateValue(start, end, t, easing);

    // Create SVG frame
    const svg = createSVGFrame(
      value,
      unitLabel,
      fontSize,
      color,
      width,
      height,
      t // Pass progress for timeline animation
    );

    // Convert SVG to PNG
    const pngBuffer = await sharp(Buffer.from(svg)).png().toBuffer();

    const framePath = path.join(
      framesDir,
      `frame_${String(i).padStart(6, "0")}.png`
    );
    writeFileSync(framePath, pngBuffer);

    if (i % 10 === 0) {
      onProgress(i);
    }
  }
}

function createSVGFrame(
  value: number,
  unit: string,
  fontSize: number,
  color: string,
  width: number,
  height: number,
  progress: number = 0
): string {
  const centerY = height / 2; // Center vertically

  // Calculate box dimensions
  const textWidth = `${value.toFixed(0)} ${unit}`.length * fontSize * 0.6;
  const boxWidth = textWidth + 60;
  const boxHeight = fontSize * 1.4;
  const boxX = (width - boxWidth) / 2;
  const boxY = centerY - boxHeight / 2;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <!-- Green screen background for chroma key -->
  <rect width="${width}" height="${height}" fill="#00FF00"/>
  
  <!-- Box frame for number -->
  <rect x="${boxX}" y="${boxY}" width="${boxWidth}" height="${boxHeight}" 
        fill="rgba(0,0,0,0.7)" stroke="${color}" stroke-width="3" rx="5"/>
  
  <!-- Main text with outline -->
  <text x="50%" y="${centerY}" 
        font-family="system-ui, -apple-system, sans-serif" 
        font-size="${fontSize}" 
        font-weight="bold" 
        fill="${color}" 
        stroke="black"
        stroke-width="${fontSize * 0.05}"
        stroke-linejoin="round"
        paint-order="stroke fill"
        text-anchor="middle" 
        dominant-baseline="middle">
    ${value.toFixed(0)} ${unit}
  </text>
  
</svg>`;
}

async function encodeFramesToMP4(
  framesDir: string,
  outputPath: string,
  fps: number,
  progressCallback: (progress: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    // Try to use ffmpeg from .webpack/main first (production build)
    const webpackFfmpegPath = path.join(__dirname, "ffmpeg.exe");
    const ffmpegPath = existsSync(webpackFfmpegPath)
      ? webpackFfmpegPath
      : ffmpegStatic;

    if (!ffmpegPath || !existsSync(ffmpegPath)) {
      reject(new Error(`FFmpeg binary not found. Tried: ${webpackFfmpegPath}`));
      return;
    }

    console.log("Using FFmpeg at:", ffmpegPath);

    // Use start_number for image sequence pattern
    const args = [
      "-start_number",
      "0",
      "-framerate",
      fps.toString(),
      "-i",
      path.join(framesDir, "frame_%06d.png"),
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-preset",
      "medium",
      "-crf",
      "23",
      "-y",
      outputPath,
    ];

    console.log("FFmpeg args:", args);

    const ffmpeg = spawn(ffmpegPath, args, {
      cwd: framesDir,
      shell: process.platform === "win32",
    });

    ffmpeg.stdout.on("data", (data) => {
      const output = data.toString();
      const match = output.match(/time=(\d+):(\d+):(\d+\.\d+)/);
      if (match) {
        const progress =
          parseFloat(match[1]) * 3600 +
          parseFloat(match[2]) * 60 +
          parseFloat(match[3]);
        progressCallback(Math.min(progress / 10, 1));
      }
    });

    ffmpeg.stderr.on("data", (data) => {
      const output = data.toString();
      console.log("FFmpeg stderr:", output); // Log to see errors
      const match = output.match(/time=(\d+):(\d+):(\d+\.\d+)/);
      if (match) {
        const progress =
          parseFloat(match[1]) * 3600 +
          parseFloat(match[2]) * 60 +
          parseFloat(match[3]);
        progressCallback(Math.min(progress / 10, 1));
      }
    });

    ffmpeg.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`FFmpeg process exited with code ${code}`));
      }
    });

    ffmpeg.on("error", (error) => {
      reject(error);
    });
  });
}
