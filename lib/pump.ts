export type PumpStatus = {
  online?: boolean;
  updatedAt?: number;
  pumpOn?: boolean;
  mode?: "AUTO" | "MANUAL" | string;
  panelVoltage?: number;
  panelCurrent?: number;
  panelPower?: number;
  batteryVoltage?: number;
  batteryPercent?: number;
  energyWh?: number;
  soilPercent?: number;
  soilRaw?: number;
  soilOK?: boolean;
  solarStatus?: string;
  fault?: string | null;
};

export type PumpCommand = {
  mode?: "AUTO" | "MANUAL";
  pump?: "ON" | "OFF";
  requestedAt: number;
  source: "web";
};

// Suggested Firebase Realtime Database paths:
// /solarPump/status       -> latest ESP32 telemetry
// /solarPump/commands     -> latest web command
//
// IMPORTANT: adapt the ESP32 firmware to this schema before enabling real controls.
