# IoT Camera Control Web UI

A modern React + Vite dashboard designed for low-latency, real-time control and telemetry monitoring of Raspberry Pi camera systems via MQTT WebSockets.

## Features
- **Multi-Camera Management**: Dynamically switch between multiple camera nodes configured in `public/cameras.json`.
- **Real-Time Telemetry**: Monitor CPU Temperature, CPU Usage, RAM Usage, and Sender Resolution.
- **Dynamic Camera Controls**: Modify Shutter Speed, White Balance, Analogue Gain, and Lens Pos (Focus) on the fly.
- **System Actions**: Capture full-resolution, issue soft restarts, or gracefully shut down remote camera nodes.
- **Hardware Agnostic**: Built on standard MQTT structure, easily deployable to any edge device running Node.js or a static server.

## Installation

### 1. Prerequisites
- **Node.js** (v18 or higher recommended)
- **MQTT Broker** (e.g., Mosquitto) configured to accept WebSockets.
  - *Note: Ensure your Mosquitto configuration has `listener 9001` and `protocol websockets` enabled.*

### 2. Setup the Repository
Clone the repository and install the dependencies:
```bash
git clone <your-repo-url>
cd camera-webui
npm install
```

### 3. Environment Configuration
Create a `.env` file at the root of the project to set your MQTT broker details. Reference the provided `.env.example` (or create a new `.env`):
```env
VITE_MQTT_BROKER_URL=ws://10.10.10.199:9001
VITE_MQTT_USERNAME=admin
VITE_MQTT_PASSWORD=admin123
```

### 4. Camera Topic Configuration
Edit `public/cameras.json` to define the available cameras in the network.
```json
[
  {
    "id": "cam1",
    "label": "Camera 1 (Main Front)",
    "topicState": "cam1/state",
    "topicCommand": "cam1/command",
    "topicStatus": "cam1/status",
    "focusEnabled": true
  },
  {
    "id": "cam2",
    "label": "Camera 2 (Fixed Focus)",
    "topicState": "cam2/state",
    "topicCommand": "cam2/command",
    "topicStatus": "cam2/status",
    "focusEnabled": false
  }
]
```
- `id`: Unique identifier for the React UI.
- `focusEnabled`: Set to `false` to visually disable the "Lens Position" slider for cameras that lack motorized focus hardware.

## Development Context

To run the application locally on a development server:
```bash
npm run dev -- --host 0.0.0.0
```
Then navigate to `http://<your-ip>:5173` on your browser. Note: Ensure you restart the dev server after making any changes to the `.env` file.

## Deployment to other Boards

If you wish to copy this Web UI to other boards (e.g., another Raspberry Pi or an Orange Pi):

1. **Build the production bundle:**
   ```bash
   npm run build
   ```
2. The `dist/` folder will now contain the fully optimized static HTML, CSS, and JS files. 
3. **Serve the `dist` folder:**
   You do not need Node.js installed to serve production UI. You can host the contents of `dist/` using NGINX, Apache, Python `http.server`, or any static hosting service.
   ```bash
   ```bash
   # Quick deployment example using Python:
   cd dist
   python3 -m http.server 8080
   ```
   Access the UI at `http://<board-ip>:8080`.

### Configuration Note for Deployment:
- **Changing Camera Count or Names (`public/cameras.json`)**: You **do NOT need to rebuild**. You can modify `dist/cameras.json` directly on the deployed edge node. The changes will reflect immediately upon refreshing the page.
- **Changing MQTT Broker IP or Passwords (`.env`)**: You **MUST rebuild** the app (`npm run build`). Environment variables are baked into the compiled JavaScript at build time for speed and security.

## Architecture Note
This project utilizes a persistent Singleton WebSocket connection attached to the browser `window` object to survive Hot Module Replacement (HMR) during React Strict Mode development, completely mitigating the Mosquitto Broker `Connection Refused: connack timeout` errors.
