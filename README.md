# CGSTech Solar Pump Monitor Web — Base v0.1

Next.js + Firebase Realtime Database starter dashboard.

## Included
- Responsive dashboard for mobile and desktop
- Realtime listener at `solarPump/status`
- Control commands written to `solarPump/commands`
- Basic status cards and pump control UI
- Environment-based Firebase configuration (no credentials committed)

## 1. Firebase setup
1. Open Firebase Console and create/select your project.
2. Add a Web App and copy its config.
3. Create **Realtime Database** and copy its database URL.
4. Copy `.env.example` to `.env.local`.
5. Fill the `NEXT_PUBLIC_FIREBASE_*` values.
6. Restart the development server after editing `.env.local`.

## 2. Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000

## 3. Suggested Realtime Database structure
```json
{
  "solarPump": {
    "status": {
      "online": true,
      "updatedAt": 1760000000000,
      "pumpOn": false,
      "mode": "AUTO",
      "panelVoltage": 35.2,
      "panelCurrent": 4.1,
      "panelPower": 144.3,
      "batteryVoltage": 12.8,
      "batteryPercent": 85,
      "energyWh": 1260,
      "solarStatus": "Normal",
      "fault": null
    },
    "commands": {
      "mode": "AUTO",
      "pump": "OFF",
      "requestedAt": 1760000000000,
      "source": "web"
    }
  }
}
```

## IMPORTANT — firmware integration required
The ESP32 firmware must publish telemetry in the agreed `solarPump/status` shape and poll/subscribe to `solarPump/commands`. The current firmware may use different field names or a different transport; map the fields before connecting.

The current UI writes the most recent command to a single node. For a production system, use Firebase Authentication, strict Realtime Database Security Rules, and preferably a command queue/acknowledgement model. Do not leave database writes open to unauthenticated users. Validate command permissions and safety interlocks on the ESP32; never rely on the web UI as the only pump protection.

## Next build steps
1. Confirm the exact Firebase project and create the database.
2. Align ESP32 firmware field names and command format.
3. Add Firebase Authentication and user roles.
4. Add historical charts, data export, alarm history, and configuration page.
