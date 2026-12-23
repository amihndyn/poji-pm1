import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ConnectionState,
  DataSourceMode,
  PollIntervalMs,
  TelemetryErrorInfo,
  TelemetrySample,
} from '../types/telemetry';
import {
  DEFAULT_ENDPOINT_URL,
  INITIAL_SEED_PAYLOAD,
  enrichTelemetrySample,
  incrementClockString,
  parseTelemetryInput,
} from '../utils/telemetry';

const STORAGE_ENDPOINT_KEY = 'voltmetric_endpoint_url';
const MAX_HISTORY_SAMPLES = 120;

export function useTelemetry() {
  const [endpointUrl, setEndpointUrlState] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_ENDPOINT_KEY) || DEFAULT_ENDPOINT_URL;
    } catch {
      return DEFAULT_ENDPOINT_URL;
    }
  });

  const [mode, setMode] = useState<DataSourceMode>('live');
  const [pollIntervalMs, setPollIntervalMs] = useState<PollIntervalMs>(1000);
  const [connectionState, setConnectionState] = useState<ConnectionState>('connecting');
  const [errorInfo, setErrorInfo] = useState<TelemetryErrorInfo | null>(null);
  const [samples, setSamples] = useState<TelemetrySample[]>([]);
  const [lastRawPayload, setLastRawPayload] = useState<string>('');
  const [lastFetchLatencyMs, setLastFetchLatencyMs] = useState<number | null>(null);

  const simBaseRef = useRef({ ...INITIAL_SEED_PAYLOAD });
  const abortRef = useRef<AbortController | null>(null);

  const setEndpointUrl = useCallback((nextUrl: string) => {
    const cleaned = nextUrl.trim() || DEFAULT_ENDPOINT_URL;
    setEndpointUrlState(cleaned);
    try {
      localStorage.setItem(STORAGE_ENDPOINT_KEY, cleaned);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const appendSample = useCallback((sample: TelemetrySample, rawJson: string) => {
    setLastRawPayload(rawJson);
    setSamples((prev) => {
      const next = [...prev, sample];
      if (next.length > MAX_HISTORY_SAMPLES) {
        return next.slice(next.length - MAX_HISTORY_SAMPLES);
      }
      return next;
    });
  }, []);

  const fetchLiveOnce = useCallback(async () => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 3500);

    const startedAt = performance.now();
    try {
      const response = await fetch(endpointUrl, {
        method: 'GET',
        mode: 'cors',
        cache: 'no-store',
        signal: controller.signal,
      });

      window.clearTimeout(timeoutId);
      const latency = Math.round(performance.now() - startedAt);
      setLastFetchLatencyMs(latency);

      if (!response.ok) {
        setConnectionState('error');
        setErrorInfo({
          code: 'HTTP_ERROR',
          message: `Perangkat merespons dengan status HTTP ${response.status}.`,
          hint: 'Pastikan endpoint /api/live aktif pada mikrokontroler.',
        });
        return;
      }

      const text = await response.text();
      const parsed = parseTelemetryInput(text);
      const sample = enrichTelemetrySample(parsed, 'live');
      appendSample(sample, JSON.stringify(parsed, null, 2));
      setConnectionState('connected');
      setErrorInfo(null);
    } catch (err) {
      window.clearTimeout(timeoutId);
      setLastFetchLatencyMs(null);

      if (err instanceof DOMException && err.name === 'AbortError') {
        setConnectionState('error');
        setErrorInfo({
          code: 'TIMEOUT',
          message: `Waktu koneksi habis saat menghubungi ${endpointUrl}.`,
          hint: 'Pastikan perangkat Anda terhubung ke Wi-Fi perangkat (AP 192.168.4.1) dan perangkat menyala.',
        });
        return;
      }

      if (err instanceof SyntaxError || (err instanceof Error && err.message.includes('JSON'))) {
        setConnectionState('error');
        setErrorInfo({
          code: 'PARSE_ERROR',
          message: err instanceof Error ? err.message : 'Gagal membaca format JSON dari perangkat.',
          hint: 'Periksa format respons endpoint agar menghasilkan objek JSON yang valid.',
        });
        return;
      }

      const isHttpsPage = window.location.protocol === 'https:';
      const isHttpTarget = endpointUrl.toLowerCase().startsWith('http://');

      setConnectionState('error');
      if (isHttpsPage && isHttpTarget) {
        setErrorInfo({
          code: 'MIXED_CONTENT',
          message: 'Browser memblokir permintaan HTTP lokal dari halaman HTTPS (Mixed Content).',
          hint: 'Jalankan dashboard melalui http://localhost:3000 saat terhubung ke Wi-Fi 192.168.4.1, atau aktifkan Mode Simulasi untuk meninjau tampilan dashboard.',
        });
      } else {
        setErrorInfo({
          code: 'NETWORK_OR_CORS',
          message: `Tidak dapat menjangkau ${endpointUrl} atau terblokir kebijakan CORS.`,
          hint: 'Pastikan Anda terhubung ke jaringan 192.168.4.1 dan firmware menyertakan header Access-Control-Allow-Origin: *.',
        });
      }
    }
  }, [endpointUrl, appendSample]);

  const generateSimulationTick = useCallback(
    (stepSeconds: number) => {
      const base = simBaseRef.current;
      const nextV = Number((223.2 + (Math.random() - 0.45) * 2.4).toFixed(1));
      const nextA = Number(Math.max(0.05, 0.068 + (Math.random() - 0.45) * 0.014).toFixed(3));
      const nextPf = Number(Math.min(0.99, Math.max(0.75, 0.84 + (Math.random() - 0.5) * 0.04)).toFixed(2));
      const nextW = Number((nextV * nextA * nextPf).toFixed(1));
      const nextF = Number((50 + (Math.random() - 0.5) * 0.14).toFixed(2));
      const deltaKd = Number(((nextW / 1000) * (stepSeconds / 3600)).toFixed(6));
      const nextKd = Number((base.kd + deltaKd).toFixed(4));
      const nextSld = Number((base.sld - deltaKd * 0.5).toFixed(4));
      const nextEst = Number((nextKd * base.trf).toFixed(2));
      const nextTime = incrementClockString(base.time, stepSeconds);

      const nextPayload = {
        v: nextV,
        a: nextA,
        w: nextW,
        f: nextF,
        pf: nextPf,
        sync: 1,
        sld: nextSld,
        kd: nextKd,
        est_d: nextEst,
        trf: base.trf,
        time: nextTime,
        ip: base.ip,
        rssi: base.rssi,
      };

      simBaseRef.current = nextPayload;
      const sample = enrichTelemetrySample(nextPayload, 'simulation');
      appendSample(sample, JSON.stringify(nextPayload, null, 2));
      setConnectionState('simulation');
      setErrorInfo(null);
    },
    [appendSample]
  );

  const injectManualPayload = useCallback(
    (rawText: string) => {
      const parsed = parseTelemetryInput(rawText);
      const sample = enrichTelemetrySample(parsed, 'manual');
      appendSample(sample, JSON.stringify(parsed, null, 2));
      setErrorInfo(null);
      return sample;
    },
    [appendSample]
  );

  const clearHistory = useCallback(() => {
    setSamples([]);
    simBaseRef.current = { ...INITIAL_SEED_PAYLOAD };
  }, []);

  const switchMode = useCallback(
    (nextMode: DataSourceMode) => {
      setMode(nextMode);
      setErrorInfo(null);
      if (nextMode === 'simulation') {
        setConnectionState('simulation');
        if (samples.length === 0) {
          const seedSample = enrichTelemetrySample(INITIAL_SEED_PAYLOAD, 'simulation');
          appendSample(seedSample, JSON.stringify(INITIAL_SEED_PAYLOAD, null, 2));
        }
      } else {
        setConnectionState('connecting');
      }
    },
    [samples.length, appendSample]
  );

  useEffect(() => {
    if (pollIntervalMs === 0) {
      if (mode === 'live') {
        setConnectionState('paused');
      }
      return;
    }

    if (mode === 'live') {
      setConnectionState((prev) => (prev === 'connected' ? 'connected' : 'connecting'));
      fetchLiveOnce();
      const id = window.setInterval(fetchLiveOnce, pollIntervalMs);
      return () => {
        window.clearInterval(id);
        if (abortRef.current) {
          abortRef.current.abort();
        }
      };
    }

    const stepSec = Math.max(1, Math.round(pollIntervalMs / 1000));
    const id = window.setInterval(() => {
      generateSimulationTick(stepSec);
    }, pollIntervalMs);

    return () => window.clearInterval(id);
  }, [mode, pollIntervalMs, fetchLiveOnce, generateSimulationTick]);

  const latestSample = samples.length > 0 ? samples[samples.length - 1] : null;

  return {
    endpointUrl,
    setEndpointUrl,
    mode,
    switchMode,
    pollIntervalMs,
    setPollIntervalMs,
    connectionState,
    errorInfo,
    samples,
    latestSample,
    lastRawPayload,
    lastFetchLatencyMs,
    fetchLiveOnce,
    injectManualPayload,
    clearHistory,
  };
}
