
import type { CameraStatus } from '../hooks/useMqtt';
import { Activity, Cpu, MemoryStick, Maximize } from 'lucide-react';

interface Props {
    status: CameraStatus;
}

export function Telemetry({ status }: Props) {
    const getTempColor = (temp?: number) => {
        if (temp === undefined) return 'text-gray-400';
        if (temp < 60) return 'text-green-500';
        if (temp < 80) return 'text-yellow-500';
        return 'text-red-500';
    };

    return (
        <div className="bg-[#1e1e1e] border border-[#333] rounded-lg p-4">
            <h2 className="text-lg font-bold mb-4 flex items-center text-[#00e5ff]">
                <Activity className="mr-2" size={20} /> System Telemetry
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-[#121212] p-3 border border-[#222] rounded-md flex flex-col shadow-inner">
                    <span className="text-gray-400 text-sm flex items-center mb-1"><Cpu className="mr-1" size={14} /> CPU Temp</span>
                    <span className={`text-2xl font-black ${getTempColor(status.cpu_temp)}`}>
                        {status.cpu_temp !== undefined ? `${status.cpu_temp.toFixed(1)}°C` : '--'}
                    </span>
                </div>
                <div className="bg-[#121212] p-3 border border-[#222] rounded-md flex flex-col shadow-inner">
                    <span className="text-gray-400 text-sm flex items-center mb-1"><Cpu className="mr-1" size={14} /> CPU Usage</span>
                    <span className="text-2xl font-black text-white">
                        {status.cpu_usage_percent !== undefined ? `${status.cpu_usage_percent.toFixed(1)}%` : '--'}
                    </span>
                </div>
                <div className="bg-[#121212] p-3 border border-[#222] rounded-md flex flex-col shadow-inner">
                    <span className="text-gray-400 text-sm flex items-center mb-1"><MemoryStick className="mr-1" size={14} /> RAM Usage</span>
                    <span className="text-2xl font-black text-white">
                        {status.ram_usage_percent !== undefined ? `${status.ram_usage_percent.toFixed(1)}%` : '--'}
                    </span>
                </div>
                <div className="bg-[#121212] p-3 border border-[#222] rounded-md flex flex-col shadow-inner">
                    <span className="text-gray-400 text-sm flex items-center mb-1"><Maximize className="mr-1" size={14} /> Resolution</span>
                    <span className="text-xl font-black text-white mt-1">
                        {status.resolution ? `${status.resolution[0]}x${status.resolution[1]}` : '--'}
                    </span>
                </div>
            </div>
        </div>
    );
}
