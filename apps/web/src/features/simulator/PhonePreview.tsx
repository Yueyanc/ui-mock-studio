import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { getActiveDevice, type SimulatorProject } from "./model";
import { ProfitScreen } from "./ProfitScreen";
import { StatusBar } from "./StatusBar";

interface PhonePreviewProps {
  project: SimulatorProject;
}

export const PhonePreview = forwardRef<HTMLDivElement, PhonePreviewProps>(function PhonePreview({ project }, exportRef) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ width: 800, height: 900 });
  const device = getActiveDevice(project);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(([entry]) => {
      setStageSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      });
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const compact = stageSize.width < 620;
  const scale = useMemo(() => {
    const widthScale = (stageSize.width - (compact ? 20 : 52)) / (device.width + 18);
    if (compact) return Math.max(0.4, Math.min(0.94, widthScale));
    const heightScale = (stageSize.height - 52) / (device.height + 18);
    return Math.max(0.4, Math.min(1, widthScale, heightScale));
  }, [compact, device.height, device.width, stageSize]);

  const frameWidth = device.width + 18;
  const frameHeight = device.height + 18;

  return (
    <div className="preview-stage" ref={stageRef}>
      <div
        className="preview-sizer"
        style={{
          width: frameWidth * scale,
          height: frameHeight * scale,
        }}
      >
        <div
          className="device-frame"
          style={{
            width: frameWidth,
            height: frameHeight,
            borderRadius: device.radius + 9,
            transform: `scale(${scale})`,
          }}
        >
          <div
            className="device-screen"
            ref={exportRef}
            style={{
              width: device.width,
              height: device.height,
              borderRadius: device.radius,
            }}
          >
            <StatusBar device={device} status={project.statusBar} />
            <ProfitScreen project={project} />
          </div>
        </div>
      </div>
      <div className="preview-caption">
        <strong>{device.label}</strong>
        <span>{device.width} × {device.height}</span>
        <span>{Math.round(scale * 100)}%</span>
      </div>
    </div>
  );
});

