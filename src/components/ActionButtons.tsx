
import { Camera, RefreshCw, Power } from 'lucide-react';

interface Props {
    publishCommand: (cmd: Record<string, any>) => void;
}

export function ActionButtons({ publishCommand }: Props) {
    const handleCapture = () => {
        publishCommand({ action: "capture" });
    };

    const handleRestart = () => {
        if (window.confirm("Are you sure you want to restart the camera system?")) {
            publishCommand({ system: "restart" });
        }
    };

    const handleShutdown = () => {
        if (window.confirm("Are you sure you want to shutdown the camera system?")) {
            publishCommand({ system: "shutdown" });
        }
    };

    return (
        <div className="bg-[#1e1e1e] border border-[#333] rounded-lg p-4">
            <h2 className="text-lg font-bold mb-4 flex items-center text-[#00e5ff]">
                System Actions
            </h2>
            <div className="flex flex-wrap gap-4">
                <button
                    onClick={handleCapture}
                    className="flex-1 min-w-[120px] bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-4 rounded border border-blue-400 flex justify-center items-center transition-all shadow-lg active:scale-95"
                >
                    <Camera className="mr-2" size={18} /> Capture
                </button>
                <button
                    onClick={handleRestart}
                    className="flex-1 min-w-[120px] bg-yellow-600 hover:bg-yellow-500 text-white font-bold py-3 px-4 rounded border border-yellow-400 flex justify-center items-center transition-all shadow-lg active:scale-95"
                >
                    <RefreshCw className="mr-2" size={18} /> Restart
                </button>
                <button
                    onClick={handleShutdown}
                    className="flex-1 min-w-[120px] bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-4 rounded border border-red-400 flex justify-center items-center transition-all shadow-lg active:scale-95"
                >
                    <Power className="mr-2" size={18} /> Shutdown
                </button>
            </div>
        </div>
    );
}
