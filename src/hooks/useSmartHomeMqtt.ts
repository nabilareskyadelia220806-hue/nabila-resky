import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import mqtt, { type MqttClient } from 'mqtt';

export const BROKER_URL = 'wss://broker.hivemq.com:8884/mqtt';
export const DEFAULT_TOPIC_PREFIX = 'iot_rumah_2026/rumah';
const PREFIX_STORAGE_KEY = 'smarthome_mqtt_topic_prefix';
const RECONNECT_PERIOD_MS = 3000;

export type ConnectionStatus = 'connecting' | 'connected' | 'error';
export type LampState = 'ON' | 'OFF' | null;
export type LampId = 'lampu1' | 'lampu2';

export interface SmartHomeTopics {
  lampu1: string;
  lampu2: string;
  suhu: string;
}

export interface SmartHomeMqttState {
  status: ConnectionStatus;
  errorDetail: string | null;
  prefix: string;
  topics: SmartHomeTopics;
  lampu1: LampState;
  lampu2: LampState;
  lampu1UpdatedAt: Date | null;
  lampu2UpdatedAt: Date | null;
  pendingLamp: Record<LampId, 'ON' | 'OFF' | null>;
  temperature: number | null;
  temperatureUpdatedAt: Date | null;
  invalidTemperaturePayload: string | null;
  publishLamp: (lamp: LampId, command: 'ON' | 'OFF') => void;
  publishTestTemperature: (value: string) => boolean;
  updatePrefix: (nextPrefix: string) => void;
  resetPrefix: () => void;
  reconnectNow: () => void;
}

function sanitizePrefix(raw: string): string {
  const cleaned = raw.trim().replace(/^\/+|\/+$/g, '');
  return cleaned.length > 0 ? cleaned : DEFAULT_TOPIC_PREFIX;
}

function getInitialPrefix(): string {
  try {
    const saved = window.localStorage.getItem(PREFIX_STORAGE_KEY);
    if (saved) {
      return sanitizePrefix(saved);
    }
  } catch {
    // Ignore storage read failures in restricted contexts
  }
  return DEFAULT_TOPIC_PREFIX;
}

export function isValidTemperaturePayload(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (!/^[+-]?\d+(\.\d+)?$/.test(trimmed)) return false;
  const num = Number(trimmed);
  return Number.isFinite(num);
}

export function useSmartHomeMqtt(): SmartHomeMqttState {
  const [prefix, setPrefix] = useState<string>(getInitialPrefix);
  const [connectionNonce, setConnectionNonce] = useState(0);

  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  const [lampu1, setLampu1] = useState<LampState>(null);
  const [lampu2, setLampu2] = useState<LampState>(null);
  const [lampu1UpdatedAt, setLampu1UpdatedAt] = useState<Date | null>(null);
  const [lampu2UpdatedAt, setLampu2UpdatedAt] = useState<Date | null>(null);
  const [pendingLamp, setPendingLamp] = useState<Record<LampId, 'ON' | 'OFF' | null>>({
    lampu1: null,
    lampu2: null,
  });

  const [temperature, setTemperature] = useState<number | null>(null);
  const [temperatureUpdatedAt, setTemperatureUpdatedAt] = useState<Date | null>(null);
  const [invalidTemperaturePayload, setInvalidTemperaturePayload] = useState<string | null>(null);

  const clientRef = useRef<MqttClient | null>(null);

  const topics = useMemo<SmartHomeTopics>(
    () => ({
      lampu1: `${prefix}/lampu1`,
      lampu2: `${prefix}/lampu2`,
      suhu: `${prefix}/suhu`,
    }),
    [prefix]
  );

  useEffect(() => {
    let isDisposed = false;

    setStatus('connecting');
    setErrorDetail(null);
    setLampu1(null);
    setLampu2(null);
    setLampu1UpdatedAt(null);
    setLampu2UpdatedAt(null);
    setPendingLamp({ lampu1: null, lampu2: null });
    setTemperature(null);
    setTemperatureUpdatedAt(null);
    setInvalidTemperaturePayload(null);

    const clientId = `smarthome_ui_${Math.random().toString(16).slice(2, 10)}`;

    const client = mqtt.connect(BROKER_URL, {
      clientId,
      clean: true,
      reconnectPeriod: RECONNECT_PERIOD_MS,
      connectTimeout: 10000,
      keepalive: 30,
      protocolVersion: 4,
    });

    clientRef.current = client;

    client.on('connect', () => {
      if (isDisposed) return;
      setStatus('connected');
      setErrorDetail(null);

      client.subscribe(topics.lampu1, { qos: 1 }, (err) => {
        if (err && !isDisposed) {
          setErrorDetail(`Gagal berlangganan topik ${topics.lampu1}`);
        }
      });
      client.subscribe(topics.lampu2, { qos: 1 }, (err) => {
        if (err && !isDisposed) {
          setErrorDetail(`Gagal berlangganan topik ${topics.lampu2}`);
        }
      });
      client.subscribe(topics.suhu, { qos: 0 }, (err) => {
        if (err && !isDisposed) {
          setErrorDetail(`Gagal berlangganan topik ${topics.suhu}`);
        }
      });
    });

    client.on('reconnect', () => {
      if (isDisposed) return;
      setStatus('connecting');
    });

    client.on('offline', () => {
      if (isDisposed) return;
      setStatus('error');
      setErrorDetail('Koneksi ke broker terputus. Mencoba menghubungkan ulang setiap 3 detik...');
    });

    client.on('close', () => {
      if (isDisposed) return;
      setStatus((prev) => (prev === 'connected' ? 'error' : prev));
    });

    client.on('error', (err) => {
      if (isDisposed) return;
      setStatus('error');
      setErrorDetail(err?.message ? `Kesalahan koneksi: ${err.message}` : 'Gagal terhubung ke broker MQTT.');
    });

    client.on('message', (topic, payloadBuffer) => {
      if (isDisposed) return;
      const rawMessage = payloadBuffer.toString();
      const trimmed = rawMessage.trim();
      const now = new Date();

      if (topic === topics.lampu1) {
        const normalized = trimmed.toUpperCase();
        if (normalized === 'ON' || normalized === 'OFF') {
          setLampu1(normalized);
          setLampu1UpdatedAt(now);
          setPendingLamp((prev) => ({ ...prev, lampu1: null }));
        }
        return;
      }

      if (topic === topics.lampu2) {
        const normalized = trimmed.toUpperCase();
        if (normalized === 'ON' || normalized === 'OFF') {
          setLampu2(normalized);
          setLampu2UpdatedAt(now);
          setPendingLamp((prev) => ({ ...prev, lampu2: null }));
        }
        return;
      }

      if (topic === topics.suhu) {
        if (isValidTemperaturePayload(trimmed)) {
          setTemperature(Number(trimmed));
          setTemperatureUpdatedAt(now);
          setInvalidTemperaturePayload(null);
        } else {
          setInvalidTemperaturePayload(trimmed.length > 0 ? trimmed : '(payload kosong)');
        }
      }
    });

    return () => {
      isDisposed = true;
      clientRef.current = null;
      client.end(true);
    };
  }, [topics, connectionNonce]);

  const publishLamp = useCallback(
    (lamp: LampId, command: 'ON' | 'OFF') => {
      const client = clientRef.current;
      if (!client || !client.connected) {
        setErrorDetail('Tidak dapat mengirim perintah saat broker terputus.');
        return;
      }

      const topic = topics[lamp];
      setPendingLamp((prev) => ({ ...prev, [lamp]: command }));

      client.publish(topic, command, { qos: 1, retain: true }, (err) => {
        if (err) {
          setPendingLamp((prev) => ({ ...prev, [lamp]: null }));
          setErrorDetail(`Gagal mengirim perintah ke ${topic}`);
        }
      });
    },
    [topics]
  );

  const publishTestTemperature = useCallback(
    (value: string): boolean => {
      const client = clientRef.current;
      if (!client || !client.connected) {
        return false;
      }
      client.publish(topics.suhu, value, { qos: 0, retain: true });
      return true;
    },
    [topics.suhu]
  );

  const updatePrefix = useCallback((nextPrefix: string) => {
    const cleaned = sanitizePrefix(nextPrefix);
    try {
      window.localStorage.setItem(PREFIX_STORAGE_KEY, cleaned);
    } catch {
      // Ignore storage write errors
    }
    setPrefix(cleaned);
  }, []);

  const resetPrefix = useCallback(() => {
    try {
      window.localStorage.removeItem(PREFIX_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setPrefix(DEFAULT_TOPIC_PREFIX);
  }, []);

  const reconnectNow = useCallback(() => {
    setConnectionNonce((n) => n + 1);
  }, []);

  return {
    status,
    errorDetail,
    prefix,
    topics,
    lampu1,
    lampu2,
    lampu1UpdatedAt,
    lampu2UpdatedAt,
    pendingLamp,
    temperature,
    temperatureUpdatedAt,
    invalidTemperaturePayload,
    publishLamp,
    publishTestTemperature,
    updatePrefix,
    resetPrefix,
    reconnectNow,
  };
}
