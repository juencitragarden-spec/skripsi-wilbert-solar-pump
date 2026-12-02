
"use client";

import { useEffect, useState } from "react";
import { onValue, ref, set } from "firebase/database";
import {
  Activity, BatteryCharging, Droplets, Gauge, Sun, Zap, Power,
  Wifi, WifiOff, RefreshCw, ShieldCheck, Settings2
} from "lucide-react";
import { database, firebaseConfigured } from "@/lib/firebase";
import type { PumpStatus, PumpCommand } from "@/lib/pump";

const demo: PumpStatus = {
  online: false,
  pumpOn: false,
  mode: "AUTO",
  panelVoltage: 0,
  panelCurrent: 0,
  panelPower: 0,
  batteryVoltage: 0,
  batteryPercent: 0,
  batteryCurrent: 0,
  batteryCurrentValid: false,
  batteryPower: 0,
  pumpVoltage: 0,
  pumpCurrent: 0,
  pumpCurrentValid: false,
  pumpPower: 0,
  energyWh: 0,
  soilPercent: 0,
  soilRaw: 0,
  soilOK: false,
  solarStatus: "Menunggu data ESP32",
  fault: null
};

// ESP32 mengirim data setiap 15 detik.
// Jika tidak ada update selama 45 detik, status dianggap offline.
const ONLINE_TIMEOUT_MS = 45_000;

function Metric({
  icon: Icon,
  title,
  value,
  unit,
  tone = ""
}: {
  icon: React.ElementType;
  title: string;
  value: string | number;
  unit?: string;
  tone?: string;
}) {
  return (
    <article className="metric">
      <div className={`metric-icon ${tone}`}>
        <Icon size={20} />
      </div>
      <div className="metric-copy">
        <span>{title}</span>
        <strong>
          {value}
          <small>{unit}</small>
        </strong>
      </div>
    </article>
  );
}

export default function Home() {
  const [status, setStatus] = useState<PumpStatus>(demo);
  const [connected, setConnected] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("Dashboard siap");

  // Waktu sekarang untuk mengecek heartbeat ESP32
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Firebase Realtime Database listener
  useEffect(() => {
    if (!database || !firebaseConfigured) return;

    const statusRef = ref(database, "solarPump/status");

    const unsubscribe = onValue(
      statusRef,
      (snapshot) => {
        if (snapshot.exists()) {
          setStatus({
            ...demo,
            ...snapshot.val()
          });

          setConnected(true);
          setMessage("Data ESP32 diterima dari Firebase.");
        } else {
          setConnected(false);
          setMessage("Belum ada data pada /solarPump/status");
        }
      },
      () => {
        setConnected(false);
        setMessage(
          "Tidak dapat membaca Firebase. Periksa konfigurasi dan Rules."
        );
      }
    );

    return () => unsubscribe();
  }, []);

  // Mengirim perintah ke ESP32 melalui Firebase
  async function sendCommand(command: Partial<PumpCommand>) {
    if (!database || !firebaseConfigured) {
      setMessage("Isi konfigurasi Firebase terlebih dahulu.");
      return;
    }

    setBusy(true);

    try {
      const payload: PumpCommand = {
        ...command,
        requestedAt: Date.now(),
        source: "web"
      };

      await set(
        ref(database, "solarPump/commands"),
        payload
      );

      setMessage(
        "Perintah terkirim ke Firebase. Menunggu konfirmasi ESP32."
      );
    } catch {
      setMessage(
        "Perintah gagal dikirim. Periksa koneksi dan Database Rules."
      );
    } finally {
      setBusy(false);
    }
  }

  // HEARTBEAT CHECK
  const lastUpdate = Number(status.updatedAt ?? 0);

  const online = Boolean(
    status.online &&
    connected &&
    lastUpdate > 0 &&
    now - lastUpdate < ONLINE_TIMEOUT_MS
  );

  const updated =
    lastUpdate > 0
      ? new Date(lastUpdate).toLocaleString("id-ID")
      : "Belum tersedia";

  // Field tambahan dari firmware Solar Pump Monitor V1.4.x
  // Cast ini menjaga kompatibilitas jika lib/pump.ts belum diperbarui.
  const sensorStatus = status as PumpStatus & {
    batteryCurrent?: number;
    batteryCurrentValid?: boolean;
    batteryPower?: number;
    pumpVoltage?: number;
    pumpCurrent?: number;
    pumpCurrentValid?: boolean;
    pumpPower?: number;
  };

  const batteryCurrentValid = sensorStatus.batteryCurrentValid === true;
  const pumpCurrentValid = sensorStatus.pumpCurrentValid === true;

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Sun size={22} />
          </div>
          <div>
            <b>Skripsi Wilbert</b>
            <span>Solar Pump</span>
          </div>
        </div>

        <nav>
          <a className="active" href="/">
            <Gauge size={18} /> Dashboard
          </a>
          <a href="/data">
            <Activity size={18} /> Data & Grafik
          </a>
          <a href="/pengaturan">
            <Settings2 size={18} /> Pengaturan
          </a>
        </nav>

        <div className="side-bottom">
          <ShieldCheck size={17} />
          <span>
            Monitoring System
            <br />
            <b>Web Base v0.1</b>
          </span>
        </div>
      </aside>

      <section className="content">
        <header className="topbar">
          <div>
            <p className="eyebrow">SOLAR WATER SYSTEM</p>
            <h1>Dashboard Monitoring</h1>
            <p className="subhead">
              Pantau kondisi panel surya, baterai, dan pompa secara realtime.
            </p>
          </div>

          <div className={`connection ${online ? "is-online" : ""}`}>
            {online ? <Wifi size={16} /> : <WifiOff size={16} />}
            <span>
              {online ? "ESP32 Online" : "ESP32 Offline"}
            </span>
          </div>
        </header>

        {!firebaseConfigured && (
          <div className="notice">
            <b>Firebase belum dikonfigurasi.</b> Salin{" "}
            <code>.env.example</code> menjadi{" "}
            <code>.env.local</code>, isi konfigurasi Firebase,
            lalu jalankan ulang web.
          </div>
        )}

        <div className="section-head">
          <h2>Data Utama</h2>
          <span>Update: {updated}</span>
        </div>

        <div className="metrics">
          <Metric
            icon={BatteryCharging}
            title="Tegangan Baterai"
            value={Number(status.batteryVoltage ?? 0).toFixed(2)}
            unit=" V"
            tone="green"
          />

          <Metric
            icon={Gauge}
            title="Persentase Baterai"
            value={Number(status.batteryPercent ?? 0).toFixed(0)}
            unit=" %"
            tone="green"
          />

          <Metric
            icon={Zap}
            title="Tegangan Pompa"
            value={Number(sensorStatus.pumpVoltage ?? 0).toFixed(2)}
            unit=" V"
            tone="blue"
          />

          <Metric
            icon={Activity}
            title="Arus Pompa"
            value={
              pumpCurrentValid
                ? Number(sensorStatus.pumpCurrent ?? 0).toFixed(2)
                : "--"
            }
            unit={pumpCurrentValid ? " A" : ""}
            tone="violet"
          />

          <Metric
            icon={Zap}
            title="Daya Pompa"
            value={
              pumpCurrentValid
                ? Number(sensorStatus.pumpPower ?? 0).toFixed(2)
                : "--"
            }
            unit={pumpCurrentValid ? " W" : ""}
            tone="amber"
          />

          <Metric
            icon={Activity}
            title="Energi Pompa"
            value={Number(status.energyWh ?? 0).toFixed(2)}
            unit=" Wh"
            tone="amber"
          />

          <Metric
            icon={Droplets}
            title="Soil Moisture"
            value={
              status.soilOK === false
                ? "--"
                : Number(status.soilPercent ?? 0).toFixed(1)
            }
            unit={status.soilOK === false ? "" : " %"}
            tone="blue"
          />

          <Metric
            icon={BatteryCharging}
            title="Arus Baterai"
            value={
              batteryCurrentValid
                ? Number(sensorStatus.batteryCurrent ?? 0).toFixed(2)
                : "--"
            }
            unit={batteryCurrentValid ? " A" : ""}
            tone="green"
          />

          <Metric
            icon={Zap}
            title="Daya Baterai"
            value={
              batteryCurrentValid
                ? Number(sensorStatus.batteryPower ?? 0).toFixed(2)
                : "--"
            }
            unit={batteryCurrentValid ? " W" : ""}
            tone="green"
          />
        </div>

        <p className="helper" style={{ marginTop: 12 }}>
          Arus dan daya baterai belum ditampilkan karena firmware saat ini
          belum mengukur arus baterai dengan shunt yang sesuai. Tegangan
          baterai tetap dipantau melalui INA226.
        </p>

        <div className="main-grid">
          <section className="panel pump-panel">
            <div className="panel-title">
              <div>
                <p className="eyebrow">PUMP CONTROL</p>
                <h2>Kontrol Pompa</h2>
              </div>

              <span className={`pill ${status.pumpOn ? "pill-on" : ""}`}>
                {status.pumpOn ? "● Berjalan" : "● Mati"}
              </span>
            </div>

            <div className="pump-visual">
              <div className={`pump-ring ${status.pumpOn ? "running" : ""}`}>
                <Droplets size={42} />
                <span>
                  {status.pumpOn ? "PUMP ON" : "PUMP OFF"}
                </span>
              </div>
            </div>

            <div className="mode-row">
              <span>Mode operasi</span>

              <div className="mode-buttons">
                <button
                  className={status.mode === "AUTO" ? "selected" : ""}
                  disabled={busy}
                  onClick={() => sendCommand({ mode: "AUTO" })}
                >
                  AUTO
                </button>

                <button
                  className={status.mode === "MANUAL" ? "selected" : ""}
                  disabled={busy}
                  onClick={() => sendCommand({ mode: "MANUAL" })}
                >
                  MANUAL
                </button>
              </div>
            </div>

            <div className="control-buttons">
              <button
                className="start"
                disabled={busy || status.mode === "AUTO" || !online}
                onClick={() => sendCommand({ pump: "ON" })}
              >
                <Power size={17} /> Pompa ON
              </button>

              <button
                className="stop"
                disabled={busy || !online}
                onClick={() => sendCommand({ pump: "OFF" })}
              >
                <Power size={17} /> Pompa OFF
              </button>
            </div>

            <p className="helper">
              Perintah dikirim ke Firebase. Pastikan ESP32 sudah membaca
              path perintah dan proteksi pompa aktif.
            </p>
          </section>

          <section className="panel system-panel">
            <div className="panel-title">
              <div>
                <p className="eyebrow">SYSTEM HEALTH</p>
                <h2>Status Sistem</h2>
              </div>
              <RefreshCw size={18} className="muted" />
            </div>

            <div className="health-row">
              <span className={`health-dot ${connected ? "" : "fault"}`} />
              <div>
                <b>Koneksi Firebase</b>
                <small>
                  {firebaseConfigured
                    ? connected
                      ? "Realtime tersambung"
                      : "Menunggu data"
                    : "Belum dikonfigurasi"}
                </small>
              </div>
            </div>

            <div className="health-row">
              <span className={`health-dot ${status.fault ? "fault" : ""}`} />
              <div>
                <b>Proteksi / Alarm</b>
                <small>
                  {status.fault || "Tidak ada alarm yang dilaporkan"}
                </small>
              </div>
            </div>

            <div className="health-row">
              <span className="health-dot" />
              <div>
                <b>Status Solar</b>
                <small>
                  {status.solarStatus || "Data belum diterima"}
                </small>
              </div>
            </div>

            <div className="system-message">
              <b>Pesan</b>
              <p>{message}</p>
            </div>
          </section>
        </div>

        <footer>
          Skripsi Wilbert Solar Pump Monitor <span>•</span> Web Base v0.2{" "}
          <span>•</span> Firebase Realtime Database
        </footer>
      </section>
    </main>
  );
}
