import { useState, useEffect, useCallback, useRef } from 'react';
import type { MqttClient } from 'mqtt';
import mqtt from 'mqtt';

export interface CameraState {
    ExposureTime?: number;
    AnalogueGain?: number;
    ColourGains?: [number, number];
    LensPosition?: number;
    resolution?: [number, number];
}

export interface CameraStatus {
    cpu_temp?: number;
    ram_usage_percent?: number;
    cpu_usage_percent?: number;
    resolution?: [number, number];
}

const BROKER_URL = import.meta.env.VITE_MQTT_BROKER_URL || 'ws://127.0.0.1:9001';
const MQTT_USERNAME = import.meta.env.VITE_MQTT_USERNAME || '';
const MQTT_PASSWORD = import.meta.env.VITE_MQTT_PASSWORD || '';

declare global {
    interface Window {
        __MQTT_CLIENT__: MqttClient | null;
        __MQTT_IS_CONNECTED__: boolean;
        __MQTT_LISTENERS__: Set<(connected: boolean) => void>;
    }
}

// Global singleton connection attached to window to survive Vite HMR
if (typeof window !== 'undefined') {
    if (!window.__MQTT_CLIENT__) {
        window.__MQTT_CLIENT__ = null;
        window.__MQTT_IS_CONNECTED__ = false;
        window.__MQTT_LISTENERS__ = new Set<(connected: boolean) => void>();
    }
}

function initMqtt() {
    if (typeof window === 'undefined' || window.__MQTT_CLIENT__) return;

    console.log(`Initializing Global MQTT connection to ${BROKER_URL}...`);

    // Generate a proper random client ID to prevent broker kick-outs
    const clientId = 'webui-' + Math.random().toString(16).substring(2, 10);

    window.__MQTT_CLIENT__ = mqtt.connect(BROKER_URL, {
        clean: true,
        connectTimeout: 4000,
        protocol: 'ws',
        clientId: clientId,
        username: MQTT_USERNAME,
        password: MQTT_PASSWORD
    });

    window.__MQTT_CLIENT__.on('connect', () => {
        console.log(`Global MQTT Connected successfully. ClientID: ${clientId}`);
        window.__MQTT_IS_CONNECTED__ = true;
        window.__MQTT_LISTENERS__.forEach(fn => fn(true));
    });

    window.__MQTT_CLIENT__.on('error', (err: any) => {
        console.error('Global MQTT Connection error:', err);
        window.__MQTT_IS_CONNECTED__ = false;
        window.__MQTT_LISTENERS__.forEach(fn => fn(false));
    });

    window.__MQTT_CLIENT__.on('close', () => {
        window.__MQTT_IS_CONNECTED__ = false;
        window.__MQTT_LISTENERS__.forEach(fn => fn(false));
    });
}

export function useMqtt(topicState: string, topicCommand: string, topicStatus: string) {
    const [isConnected, setIsConnected] = useState(window.__MQTT_IS_CONNECTED__);
    const [cameraState, setCameraState] = useState<CameraState>({});
    const [cameraStatus, setCameraStatus] = useState<CameraStatus>({});

    const latestStateRef = useRef<CameraState>({});

    // 1. Establish connection once per application lifecycle
    useEffect(() => {
        initMqtt();

        const handleConnectionChange = (status: boolean) => setIsConnected(status);
        window.__MQTT_LISTENERS__.add(handleConnectionChange);

        // Sync immediate state in case it connected before this hook mounted
        setIsConnected(window.__MQTT_IS_CONNECTED__);

        return () => {
            window.__MQTT_LISTENERS__.delete(handleConnectionChange);
        };
    }, []);

    // 2. Handle dynamically mapping specific topics and message routing
    useEffect(() => {
        const globalClient = window.__MQTT_CLIENT__;
        if (!globalClient || !isConnected || !topicState || !topicStatus) return;

        console.log(`Subscribing to: ${topicState}, ${topicStatus}`);

        // Reset states to prevent old camera data bleeding through
        setCameraState({});
        setCameraStatus({});
        latestStateRef.current = {};

        globalClient.subscribe(topicState, { qos: 1 });
        globalClient.subscribe(topicStatus, { qos: 1 });

        const handleMessage = (topic: string, message: any) => {
            try {
                const payload = JSON.parse(message.toString());
                if (topic === topicState) {
                    latestStateRef.current = payload;
                    setCameraState(payload);
                } else if (topic === topicStatus) {
                    console.log(`[useMqtt] Received on ${topicStatus}:`, payload);
                    setCameraStatus(payload);
                }
            } catch (e) {
                console.error('Failed to parse MQTT message on topic:', topic, e);
            }
        };

        globalClient.on('message', handleMessage);

        return () => {
            if (globalClient) {
                console.log(`Unsubscribing from: ${topicState}, ${topicStatus}`);
                globalClient.unsubscribe(topicState);
                globalClient.unsubscribe(topicStatus);
                globalClient.removeListener('message', handleMessage);
            }
        };
    }, [isConnected, topicState, topicStatus]);

    const publishCommand = useCallback(
        (payload: Record<string, any>) => {
            const globalClient = window.__MQTT_CLIENT__;
            if (globalClient && isConnected) {
                globalClient.publish(topicCommand, JSON.stringify(payload), { qos: 1 });
            } else {
                console.warn("MQTT Cannot publish command: Not connected.");
            }
        },
        [isConnected, topicCommand]
    );

    const publishStateUpdate = useCallback(
        (newState: Partial<CameraState>) => {
            const globalClient = window.__MQTT_CLIENT__;
            if (globalClient && isConnected) {
                const mergedState = { ...latestStateRef.current, ...newState };

                globalClient.publish(topicCommand, JSON.stringify(newState), { qos: 1 });
                globalClient.publish(topicState, JSON.stringify(mergedState), { qos: 1, retain: true });

                latestStateRef.current = mergedState;
                setCameraState(mergedState);
            } else {
                console.warn("MQTT Cannot publish state: Not connected.");
            }
        },
        [isConnected, topicCommand, topicState]
    );

    return {
        isConnected,
        cameraState,
        cameraStatus,
        publishCommand,
        publishStateUpdate,
    };
}
