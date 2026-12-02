import { useState, useEffect } from "react";
import ChatWorkspace from "../layout/ChatWorkspace/index.jsx";
import "../shared/styles/common.css";
import "./index.css";

export default function Demo() {
  const [viewport, setViewport] = useState(() => ({ width: window.innerWidth, height: window.innerHeight }));
  useEffect(() => {
    const resize = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);
  const canvasWidth = 1920;
  const canvasHeight = 1080;
  const scale = Math.min(viewport.width / 1920, viewport.height / 1080);
  return (
    <div className="preview-stage">
      <div aria-label="Agentbox 1920×1080 设计画布"
        style={{ "--preview-scale": scale,
          "--preview-dialog-max-width": `${viewport.width / scale - 32}px`,
          "--preview-dialog-max-height": `${viewport.height / scale - 32}px`, width: canvasWidth, height: canvasHeight, position: "absolute",
          left: (viewport.width - canvasWidth * scale) / 2,
          top: (viewport.height - canvasHeight * scale) / 2,
          transform: `scale(${scale})`, transformOrigin: "top left" }}>
        <ChatWorkspace />
      </div>
    </div>
  );
}
