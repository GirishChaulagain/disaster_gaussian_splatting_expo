# Run Guide: Disaster Gaussian Splatting Expo Client

Follow these steps to launch the spatial intelligence frontend and connect it to your backend.

## 📋 Prerequisites

1.  **Node.js**: Ensure you have Node.js (v18+) installed.
2.  **Expo Go**: Download the [Expo Go](https://expo.dev/go) app on your iOS or Android device to test physically.
3.  **Backend**: Ensure the FastAPI backend is running (see `READMEback.md`).

## 🚀 Getting Started

### 1. Install Dependencies
Navigate to the project directory and install the required modules:
```bash
cd /home/girish/hakathong/disaster_gaussian_splatting_expo
npm install
```

### 2. Start the Expo Dev Server
Launch the development server:
```bash
npx expo start
```

### 3. Connect Your Device
- **Physical Device**: Scan the QR code shown in the terminal using the Expo Go app. Ensure your phone and computer are on the **same Wi-Fi network**.
- **Android Emulator**: Press `a` in the terminal after starting the dev server.
- **iOS Simulator**: Press `i` in the terminal (macOS only).
- **Web**: Press `w` to run in a browser (some features like Native Camera may be simulated).

## ⚙️ Configuration

### Connecting to the Backend
By default, the app points to `http://127.0.0.1:8000`. 
- If running on a **physical device**, you must use your computer's local IP address (e.g., `http://192.168.1.50:8000`).
- You can find your local IP by running `ifconfig` or `ip addr`.
- Currently, you can view/update the host in the dashboard settings (top right cog icon).

## 📱 Key Workflows

1.  **Dashboard**: Monitor the overall status of your spatial network and training queues.
2.  **Radar Map**: Tap anywhere on the map to set a search center. Use the slider to pull 3D models within a specific radius.
3.  **Upload**:
    *   **Video Ingestion**: Select a video file, capture GPS, and trigger the AI reconstruction pipeline.
    *   **Direct Ingest**: Upload a `.ply` or `.splat` file directly to the map coordinates.
4.  **Jobs**: Track the percentage progress of background reconstructions.
5.  **3D Viewer**: Orbit, zoom, and pan around the model. Use the **Calibration Console** to fix orientations and save them back to the database.
