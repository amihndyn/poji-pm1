export interface LiveTelemetryRaw {
  v: number;
  a: number;
  w: number;
  f: number;
  pf: number;
  sync: number;
  sld: number;
  kd: number;
  est_d: number;
  trf: number;
  time: string;
  ip: string;
  rssi: number;
}

export interface TelemetrySample extends LiveTelemetryRaw {
  id: string;
  receivedAt: number;
  source: 'live' | 'simulation' | 'manual';
  apparentPowerVA: number;
  reactivePowerVAR: number;
}

export type DataSourceMode = 'live' | 'simulation';

export type PollIntervalMs = 1000 | 2000 | 5000 | 0;

export type ConnectionState =
  | 'connecting'
  | 'connected'
  | 'error'
  | 'paused'
  | 'simulation';

export interface TelemetryErrorInfo {
  code: 'MIXED_CONTENT' | 'NETWORK_OR_CORS' | 'TIMEOUT' | 'PARSE_ERROR' | 'HTTP_ERROR';
  message: string;
  hint: string;
}

export interface SessionStats {
  vMin: number;
  vMax: number;
  vAvg: number;
  wMin: number;
  wMax: number;
  wAvg: number;
  aMax: number;
  sampleCount: number;
}
