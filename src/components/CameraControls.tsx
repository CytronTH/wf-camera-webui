import { useState, useEffect } from 'react';
import type { CameraState } from '../hooks/useMqtt';
import { Sliders } from 'lucide-react';

interface DebouncedSliderProps {
    label: string;
    min: number;
    max: number;
    step: number;
    value: number;
    onChange: (val: number) => void;
    disabled?: boolean;
}

function DebouncedSlider({ label, min, max, step, value, onChange, disabled = false }: DebouncedSliderProps) {
    const [localVal, setLocalVal] = useState(value);
    const [isDragging, setIsDragging] = useState(false);

    // Sync with external updates ONLY if we are not actively dragging
    useEffect(() => {
        if (!isDragging) {
            setLocalVal(value);
        }
    }, [value, isDragging]);

    const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newVal = parseFloat(e.target.value);
        setLocalVal(newVal);
    };

    const handlePointerDown = () => { if (!disabled) setIsDragging(true); };

    const handlePointerUp = () => {
        setIsDragging(false);
        if (localVal !== value) {
            onChange(localVal);
        }
    };

    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newVal = parseFloat(e.target.value);
        if (isNaN(newVal)) return;
        setLocalVal(newVal);
        // Directly push number changes since there is no dragging state
        onChange(newVal);
    };

    return (
        <div className="mb-4">
            <div className="flex justify-between mb-1">
                <label className="text-gray-300 font-medium text-sm">{label}</label>
            </div>
            <div className="flex items-center gap-4">
                <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={localVal}
                    onChange={handleSliderChange}
                    onPointerDown={handlePointerDown}
                    onPointerUp={handlePointerUp}
                    // fallback for older devices where pointerUp might not fire easily
                    onTouchEnd={handlePointerUp}
                    disabled={disabled}
                    className={`w-full h-2 rounded-lg appearance-none cursor-pointer accent-[#00e5ff] ${disabled ? 'bg-gray-800 opacity-50 cursor-not-allowed' : 'bg-gray-700'}`}
                />
                <input
                    type="number"
                    value={localVal}
                    min={min}
                    max={max}
                    step={step}
                    onChange={handleNumberChange}
                    disabled={disabled}
                    className={`w-24 bg-[#121212] border border-[#333] rounded px-2 py-1 text-white text-right focus:outline-none focus:border-[#00e5ff] ${disabled ? 'opacity-50 cursor-not-allowed text-gray-500' : ''}`}
                />
            </div>
        </div>
    );
}

interface Props {
    state: CameraState;
    updateState: (newState: Partial<CameraState>) => void;
    focusEnabled?: boolean;
}

export function CameraControls({ state, updateState, focusEnabled = true }: Props) {
    return (
        <div className="bg-[#1e1e1e] border border-[#333] rounded-lg p-5 h-full">
            <h2 className="text-lg font-bold mb-6 flex items-center text-[#00e5ff]">
                <Sliders className="mr-2" size={20} /> Camera Controls
            </h2>

            <DebouncedSlider
                label="Exposure Time (μs)"
                min={1000} max={50000} step={100}
                value={state.ExposureTime ?? 10000}
                onChange={(val) => updateState({ ExposureTime: val })}
            />

            <DebouncedSlider
                label="Analogue Gain"
                min={1.0} max={16.0} step={0.1}
                value={state.AnalogueGain ?? 1.0}
                onChange={(val) => updateState({ AnalogueGain: val })}
            />

            <div className="mb-6 mt-4 p-4 border border-[#333] bg-[#1a1a1a] rounded">
                <h3 className="text-gray-300 font-bold text-sm mb-3">Colour Gains</h3>
                <DebouncedSlider
                    label="Red Gain"
                    min={0.0} max={4.0} step={0.1}
                    value={state.ColourGains?.[0] ?? 1.0}
                    onChange={(val) => updateState({ ColourGains: [val, state.ColourGains?.[1] ?? 1.0] })}
                />
                <div className="mt-2">
                    <DebouncedSlider
                        label="Blue Gain"
                        min={0.0} max={4.0} step={0.1}
                        value={state.ColourGains?.[1] ?? 1.0}
                        onChange={(val) => updateState({ ColourGains: [state.ColourGains?.[0] ?? 1.0, val] })}
                    />
                </div>
            </div>

            <DebouncedSlider
                label={`Lens Position (Manual Focus)${!focusEnabled ? ' - Disabled' : ''}`}
                min={0.0} max={15.0} step={0.1}
                value={state.LensPosition ?? 0.0}
                onChange={(val) => updateState({ LensPosition: val })}
                disabled={!focusEnabled}
            />

            <div className="mt-6">
                <label className="text-gray-300 font-bold text-sm mb-2 block">Capture Resolution</label>
                <select
                    className="w-full bg-[#121212] border border-[#444] text-white rounded p-3 focus:outline-none focus:border-[#00e5ff] cursor-pointer"
                    value={state.resolution ? `${state.resolution[0]},${state.resolution[1]}` : "2304,1296"}
                    onChange={(e) => {
                        const parts = e.target.value.split(',');
                        updateState({ resolution: [parseInt(parts[0]), parseInt(parts[1])] });
                    }}
                >
                    <option value="1280,720" className="bg-[#121212] text-white">1280 x 720 (720p)</option>
                    <option value="1920,1080" className="bg-[#121212] text-white">1920 x 1080 (1080p)</option>
                    <option value="2304,1296" className="bg-[#121212] text-white">2304 x 1296 (Default)</option>
                    <option value="2592,1944" className="bg-[#121212] text-white">2592 x 1944 (5MP)</option>
                    <option value="4608,2592" className="bg-[#121212] text-white">4608 x 2592 (12MP)</option>
                </select>
            </div>
        </div>
    );
}
