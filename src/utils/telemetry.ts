import { LiveTelemetryRaw, SessionStats, TelemetrySample } from '../types/telemetry';

export const DEFAULT_ENDPOINT_URL = 'http://192.168.4.1/api/live';

export const INITIAL_SEED_PAYLOAD: LiveTelemetryRaw = {
  v: 224,
  a: 0.07,
  w: 12.4,
  f: 50,
  pf: 0.84,
  sync: 1,
  sld: -0.004,
  kd: 0.004,
  est_d: 0,
  trf: 1444.7,
  time: '00:13:22',
  ip: '0.0.0.0',
  rssi: 0,
};

function toNumber(val: unknown, fallback = 0): number {
  const n = typeof val === 'number' ? val : Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function toStringVal(val: unknown, fallback = ''): string {
  return typeof val === 'string' ? val : val != null ? String(val) : fallback;
}

export function parseTelemetryInput(input: unknown): LiveTelemetryRaw {
  let obj: Record<string, unknown>;

  if (typeof input === 'string') {
    let trimmed = input.trim();
    if (!trimmed.startsWith('{')) {
      trimmed = `{${trimmed}`;
    }
    if (!trimmed.endsWith('}')) {
      trimmed = `${trimmed}}`;
    }
    // Strip trailing comma before closing brace if present
    trimmed = trimmed.replace(/,\s*}$/, '}');
    obj = JSON.parse(trimmed) as Record<string, unknown>;
  } else if (input && typeof input === 'object' && !Array.isArray(input)) {
    obj = input as Record<string, unknown>;
  } else {
    throw new Error('Format JSON tidak valid: objek telemetri diharapkan.');
  }

  const requiredKeys = ['v', 'a', 'w', 'f', 'pf'];
  const hasAnyCore = requiredKeys.some((k) => k in obj);
  if (!hasAnyCore) {
    throw new Error('Payload JSON tidak memiliki field telemetri listrik (v, a, w, f, pf).');
  }

  return {
    v: toNumber(obj.v, 0),
    a: toNumber(obj.a, 0),
    w: toNumber(obj.w, 0),
    f: toNumber(obj.f, 0),
    pf: toNumber(obj.pf, 0),
    sync: toNumber(obj.sync, 0),
    sld: toNumber(obj.sld, 0),
    kd: toNumber(obj.kd, 0),
    est_d: toNumber(obj.est_d, 0),
    trf: toNumber(obj.trf, 0),
    time: toStringVal(obj.time, '00:00:00'),
    ip: toStringVal(obj.ip, '0.0.0.0'),
    rssi: toNumber(obj.rssi, 0),
  };
}

export function enrichTelemetrySample(
  raw: LiveTelemetryRaw,
  source: TelemetrySample['source'],
  receivedAt = Date.now()
): TelemetrySample {
  const apparentPowerVA = Number((raw.v * raw.a).toFixed(2));
  const reactivePowerVAR = Number(
    Math.sqrt(Math.max(0, apparentPowerVA * apparentPowerVA - raw.w * raw.w)).toFixed(2)
  );

  return {
    ...raw,
    id: `${receivedAt}-${Math.random().toString(36).slice(2, 7)}`,
    receivedAt,
    source,
    apparentPowerVA,
    reactivePowerVAR,
  };
}

export function computeSessionStats(samples: TelemetrySample[]): SessionStats | null {
  if (samples.length === 0) return null;

  let vMin = Infinity;
  let vMax = -Infinity;
  let vSum = 0;
  let wMin = Infinity;
  let wMax = -Infinity;
  let wSum = 0;
  let aMax = -Infinity;

  for (const s of samples) {
    if (s.v < vMin) vMin = s.v;
    if (s.v > vMax) vMax = s.v;
    vSum += s.v;

    if (s.w < wMin) wMin = s.w;
    if (s.w > wMax) wMax = s.w;
    wSum += s.w;

    if (s.a > aMax) aMax = s.a;
  }

  return {
    vMin,
    vMax,
    vAvg: vSum / samples.length,
    wMin,
    wMax,
    wAvg: wSum / samples.length,
    aMax,
    sampleCount: samples.length,
  };
}

export function formatIDR(value: number, decimals = 2): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function describeRssi(rssi: number): { label: string; tone: 'neutral' | 'good' | 'warn' | 'bad' } {
  if (rssi === 0) {
    return { label: 'Mode AP / Tidak Terhubung', tone: 'neutral' };
  }
  if (rssi >= -60) {
    return { label: 'Sinyal Sangat Kuat', tone: 'good' };
  }
  if (rssi >= -70) {
    return { label: 'Sinyal Baik', tone: 'good' };
  }
  if (rssi >= -80) {
    return { label: 'Sinyal Cukup', tone: 'warn' };
  }
  return { label: 'Sinyal Lemah', tone: 'bad' };
}

export function describePowerFactor(pf: number): { label: string; tone: 'good' | 'warn' | 'bad' } {
  if (pf >= 0.85) return { label: 'Efisien (Optimal)', tone: 'good' };
  if (pf >= 0.7) return { label: 'Cukup Baik', tone: 'warn' };
  return { label: 'Faktor Daya Rendah', tone: 'bad' };
}

export function incrementClockString(clock: string, addSeconds: number): string {
  const parts = clock.split(':').map((n) => parseInt(n, 10));
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return '00:00:00';
  }
  const totalSec = parts[0] * 3600 + parts[1] * 60 + parts[2] + addSeconds;
  const h = Math.floor(totalSec / 3600) % 24;
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

export function exportSamplesToCsv(samples: TelemetrySample[]): string {
  const headers = [
    'timestamp_lokal',
    'sumber',
    'time_perangkat',
    'v_volt',
    'a_ampere',
    'w_watt',
    'va_semu',
    'f_hz',
    'pf',
    'sync',
    'sld',
    'kd_kwh',
    'est_d',
    'trf_idr_kwh',
    'ip',
    'rssi_dbm',
  ];

  const rows = samples.map((s) => [
    new Date(s.receivedAt).toISOString(),
    s.source,
    s.time,
    s.v.toFixed(1),
    s.a.toFixed(3),
    s.w.toFixed(2),
    s.apparentPowerVA.toFixed(2),
    s.f.toFixed(2),
    s.pf.toFixed(2),
    s.sync,
    s.sld.toFixed(4),
    s.kd.toFixed(4),
    s.est_d.toFixed(2),
    s.trf.toFixed(2),
    s.ip,
    s.rssi,
  ]);

  return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
}
