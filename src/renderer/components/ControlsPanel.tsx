import React from "react";
import { AnimationParams } from "../App";

interface ControlsPanelProps {
  params: AnimationParams;
  onChange: (params: AnimationParams) => void;
  onPreview: () => void;
  onRender: () => void;
  isRendering: boolean;
  renderProgress: number;
}

export default function ControlsPanel({
  params,
  onChange,
  onPreview,
  onRender,
  isRendering,
  renderProgress,
}: ControlsPanelProps) {
  const updateParam = <K extends keyof AnimationParams>(
    key: K,
    value: AnimationParams[K]
  ) => {
    onChange({ ...params, [key]: value });
  };

  const validateAndUpdate = (key: keyof AnimationParams, value: string) => {
    if (
      key === "startNumber" ||
      key === "endNumber" ||
      key === "duration" ||
      key === "fontSize"
    ) {
      const numValue = parseFloat(value);
      if (!isNaN(numValue)) {
        updateParam(key, numValue);
      }
    } else {
      updateParam(key, value);
    }
  };

  return (
    <div className="bg-slate-800 rounded-lg p-6 space-y-6">
      <h2 className="text-2xl font-bold mb-4">Settings</h2>

      {/* Start Number */}
      <div>
        <label className="block text-sm font-medium mb-2">Start Number</label>
        <input
          type="number"
          value={params.startNumber}
          onChange={(e) => validateAndUpdate("startNumber", e.target.value)}
          className="w-full px-4 py-2 bg-slate-700 rounded-lg text-white"
          disabled={isRendering}
        />
      </div>

      {/* End Number */}
      <div>
        <label className="block text-sm font-medium mb-2">End Number</label>
        <input
          type="number"
          value={params.endNumber}
          onChange={(e) => validateAndUpdate("endNumber", e.target.value)}
          className="w-full px-4 py-2 bg-slate-700 rounded-lg text-white"
          disabled={isRendering}
        />
      </div>

      {/* Duration */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Duration (seconds)
        </label>
        <input
          type="number"
          value={params.duration}
          onChange={(e) => validateAndUpdate("duration", e.target.value)}
          className="w-full px-4 py-2 bg-slate-700 rounded-lg text-white"
          min="0.1"
          step="0.1"
          disabled={isRendering}
        />
      </div>

      {/* Font Size */}
      <div>
        <label className="block text-sm font-medium mb-2">Font Size (px)</label>
        <input
          type="number"
          value={params.fontSize}
          onChange={(e) => validateAndUpdate("fontSize", e.target.value)}
          className="w-full px-4 py-2 bg-slate-700 rounded-lg text-white"
          min="12"
          max="200"
          disabled={isRendering}
        />
      </div>

      {/* Color */}
      <div>
        <label className="block text-sm font-medium mb-2">Color</label>
        <input
          type="color"
          value={params.color}
          onChange={(e) => updateParam("color", e.target.value)}
          className="w-full h-12 bg-slate-700 rounded-lg cursor-pointer"
          disabled={isRendering}
        />
      </div>

      {/* Easing */}
      <div>
        <label className="block text-sm font-medium mb-2">Easing</label>
        <select
          value={params.easing}
          onChange={(e) => updateParam("easing", e.target.value)}
          className="w-full px-4 py-2 bg-slate-700 rounded-lg text-white"
          disabled={isRendering}
        >
          <option value="linear">Linear</option>
          <option value="power1.inOut">Power1 InOut</option>
          <option value="power2.inOut">Power2 InOut</option>
          <option value="elastic.out">Elastic Out</option>
        </select>
      </div>

      {/* Unit Label */}
      <div>
        <label className="block text-sm font-medium mb-2">Unit Label</label>
        <input
          type="text"
          value={params.unitLabel}
          onChange={(e) => updateParam("unitLabel", e.target.value)}
          className="w-full px-4 py-2 bg-slate-700 rounded-lg text-white"
          placeholder="mya, km, years ago..."
          disabled={isRendering}
        />
      </div>

      {/* Actions */}
      <div className="space-y-3 pt-4">
        <button
          onClick={onPreview}
          disabled={
            isRendering ||
            params.duration <= 0 ||
            params.startNumber === params.endNumber
          }
          className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors"
        >
          Preview
        </button>

        <button
          onClick={onRender}
          disabled={
            isRendering ||
            params.duration <= 0 ||
            params.startNumber === params.endNumber
          }
          className="w-full px-6 py-3 bg-green-600 hover:bg-green-700 rounded-lg font-medium disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors"
        >
          {isRendering
            ? `Rendering... ${Math.round(renderProgress * 100)}%`
            : "Render Video"}
        </button>

        {isRendering && (
          <div className="w-full bg-slate-700 rounded-full h-2">
            <div
              className="bg-green-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${renderProgress * 100}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
