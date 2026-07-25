import { BellOff, BatteryCharging, Wifi } from "lucide-react";
import type { DevicePreset, SimulatorProject } from "./model";

interface StatusBarProps {
  device: DevicePreset;
  status: SimulatorProject["statusBar"];
}

export function StatusBar({ device, status }: StatusBarProps) {
  if (!status.visible) return null;

  const light = status.theme === "light";
  return (
    <div className={`mock-status-bar ${light ? "is-light" : ""}`} data-frame={device.frame}>
      <div className="status-left">
        <strong>{status.time}</strong>
        {status.silent ? <BellOff size={16} strokeWidth={2.4} /> : null}
      </div>

      {device.frame === "notch" ? <span className="device-notch" /> : null}
      {device.frame === "island" ? <span className="device-island" /> : null}
      {device.frame === "punch" ? <span className="device-punch" /> : null}

      <div className="status-right">
        <span className="signal-bars" aria-label={`${status.signal}格信号`}>
          {[1, 2, 3, 4].map((level) => (
            <i key={level} className={level <= status.signal ? "active" : ""} />
          ))}
        </span>
        {status.wifi ? <Wifi size={19} strokeWidth={2.8} /> : null}
        <span className="battery">
          <span className="battery-level" style={{ width: `${Math.max(8, Math.min(100, status.battery))}%` }} />
          <strong>{status.battery}</strong>
        </span>
        {status.charging ? <BatteryCharging className="charging" size={15} /> : null}
      </div>
    </div>
  );
}

