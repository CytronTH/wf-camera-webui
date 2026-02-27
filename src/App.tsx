import { useState, useEffect } from 'react';
import { useMqtt } from './hooks/useMqtt';
import { Telemetry } from './components/Telemetry';
import { CameraControls } from './components/CameraControls';
import { ActionButtons } from './components/ActionButtons';
import { Wifi, WifiOff, Camera as CameraIcon, MonitorSmartphone } from 'lucide-react';

interface CameraConfig {
  id: string;
  label: string;
  topics: {
    state: string;
    command: string;
    status: string;
  };
  focusEnabled?: boolean;
}

function App() {
  const [cameras, setCameras] = useState<CameraConfig[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  // Load camera configuration from public file
  useEffect(() => {
    fetch('/cameras.json')
      .then(res => res.json())
      .then(data => setCameras(data))
      .catch(err => console.error("Failed to load generic camera config:", err));
  }, []);

  const selectedCamera = cameras[selectedIndex];

  const { isConnected, cameraState, cameraStatus, publishCommand, publishStateUpdate } = useMqtt(
    selectedCamera?.topics.state || '',
    selectedCamera?.topics.command || '',
    selectedCamera?.topics.status || ''
  );

  if (cameras.length === 0) {
    return <div className="min-h-screen p-8 text-white flex justify-center items-center">Loading Camera Configurations...</div>;
  }

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto">
      <header className="flex flex-col md:flex-row justify-between items-center bg-[#1e1e1e] border border-[#333] rounded-lg p-5 mb-6 shadow-md gap-4">
        <div className="flex items-center">
          <CameraIcon className="text-[#00e5ff] mr-3" size={32} />
          <h1 className="text-2xl md:text-3xl font-black tracking-wide">PiCam IoT Hub</h1>
        </div>

        {/* Camera Selector */}
        <div className="flex items-center bg-[#121212] border border-[#444] rounded-lg px-3 py-2 shadow-inner">
          <MonitorSmartphone size={20} className="text-gray-400 mr-2" />
          <select
            className="bg-transparent text-white font-bold focus:outline-none cursor-pointer appearance-none pr-4"
            value={selectedIndex}
            onChange={(e) => setSelectedIndex(Number(e.target.value))}
          >
            {cameras.map((cam, idx) => (
              <option key={cam.id} value={idx} className="bg-[#1e1e1e] text-white">{cam.label}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center bg-[#121212] px-5 py-2 rounded-full border border-[#222] shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]">
          {isConnected ? (
            <>
              <Wifi size={18} className="text-green-500 mr-2" />
              <span className="text-sm font-bold text-green-500 uppercase tracking-wider">MQTT Linked</span>
            </>
          ) : (
            <>
              <WifiOff size={18} className="text-red-500 mr-2 animate-pulse" />
              <span className="text-sm font-bold text-red-500 uppercase tracking-wider">Offline</span>
            </>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <CameraControls
            state={cameraState}
            updateState={publishStateUpdate}
            focusEnabled={selectedCamera?.focusEnabled ?? true}
          />
        </div>

        <div className="lg:col-span-2 flex flex-col justify-start">
          <Telemetry status={cameraStatus} />
          <ActionButtons publishCommand={publishCommand} />

          <div className="mt-6 flex-grow bg-[#1e1e1e] border border-[#333] rounded-lg p-6 flex flex-col justify-center items-center text-center opacity-60 min-h-[300px]">
            <CameraIcon size={56} className="mb-4 text-gray-500" />
            <p className="text-gray-400 font-medium text-lg tracking-wide">Live Video Stream Frame</p>
            <p className="text-sm text-gray-500 mt-2">Ready to embed RTSP/WebRTC output</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
