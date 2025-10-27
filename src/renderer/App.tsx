import React, { useState } from "react";
import ControlsPanel from "./components/ControlsPanel";
import OdometerDisplay from "./components/OdometerDisplay";
import TimelineBar from "./components/TimelineBar";

export interface AnimationParams {
  startNumber: number;
  endNumber: number;
  duration: number;
  fontSize: number;
  color: string;
  easing: string;
  unitLabel: string;
}

function App() {
  const [params, setParams] = useState<AnimationParams>({
    startNumber: 300,
    endNumber: 385,
    duration: 4,
    fontSize: 72,
    color: "#ffffff",
    easing: "power2.inOut",
    unitLabel: "mya",
  });

  const [isAnimating, setIsAnimating] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);

  const handlePreview = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setIsAnimating(false);
    }, params.duration * 1000);
  };

  const handleRender = async () => {
    setIsRendering(true);
    setRenderProgress(0);

    try {
      const result = await window.electronAPI.startRender(params);

      if (result.cancelled) {
        setIsRendering(false);
        return;
      }

      if (result.success) {
        alert(`Video rendered successfully!\nSaved to: ${result.path}`);
      } else {
        alert(`Render failed: ${result.error || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Render error:", error);
      alert(`Render failed: ${error}`);
    } finally {
      setIsRendering(false);
      setRenderProgress(0);
    }
  };

  // Listen to progress updates
  React.useEffect(() => {
    const progressHandler = (progress: number) => {
      setRenderProgress(progress);
    };

    window.electronAPI.onRenderProgress(progressHandler);

    return () => {
      window.electronAPI.removeAllListeners("odometer:render-progress");
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="container mx-auto p-8">
        <h1 className="text-4xl font-bold mb-8 text-center">
          Odometer Animation Creator
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Controls Panel */}
          <div className="lg:col-span-1">
            <ControlsPanel
              params={params}
              onChange={setParams}
              onPreview={handlePreview}
              onRender={handleRender}
              isRendering={isRendering}
              renderProgress={renderProgress}
            />
          </div>

          {/* Preview Area */}
          <div className="lg:col-span-2">
            <div className="bg-slate-800 rounded-lg p-8">
              <h2 className="text-2xl font-bold mb-4">Preview</h2>

              <div
                className="bg-black rounded-lg p-12 flex flex-col items-center justify-center"
                style={{ aspectRatio: "16/9", minHeight: "540px" }}
              >
                <OdometerDisplay
                  startNumber={params.startNumber}
                  endNumber={params.endNumber}
                  duration={params.duration}
                  fontSize={params.fontSize}
                  color={params.color}
                  easing={params.easing}
                  unitLabel={params.unitLabel}
                  isAnimating={isAnimating}
                />
                <TimelineBar
                  duration={params.duration}
                  isAnimating={isAnimating}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
