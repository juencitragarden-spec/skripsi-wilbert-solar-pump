
export type PumpStatus = {
  // Status koneksi ESP32
  online?: boolean;
  updatedAt?: number;

  // Kontrol pompa
  pumpOn?: boolean;
  mode?: "AUTO" | "MANUAL" | string;

  // Data panel surya
  // Dipertahankan untuk kompatibilitas dengan data/dashboard lama
  panelVoltage?: number;
  panelCurrent?: number;
  panelPower?: number;

  // Data baterai
  batteryVoltage?: number;
  batteryPercent?: number;
  batteryCurrent?: number;
  batteryCurrentValid?: boolean;
  batteryPower?: number;

  // Data pompa
  pumpVoltage?: number;
  pumpCurrent?: number;
  pumpCurrentValid?: boolean;
  pumpPower?: number;

  // Energi
  energyWh?: number;

  // Soil moisture
  soilPercent?: number;
  soilRaw?: number;
  soilOK?: boolean;

  // Status dan alarm
  solarStatus?: string;
  fault?: string | null;
};

export type PumpCommand = {
  mode?: "AUTO" | "MANUAL";
  pump?: "ON" | "OFF";
  requestedAt: number;
  source: "web";
};

// Firebase Realtime Database paths:
// /solarPump/status   -> telemetry ESP32
// /solarPump/commands -> perintah dari dashboard
//
// Firmware ESP32 harus menggunakan schema yang sama.
