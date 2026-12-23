import React from 'react';
import { TelemetrySample } from '../types/telemetry';
import { describeRssi, formatIDR } from '../utils/telemetry';

interface DiagnosticsPanelProps {
  sample: TelemetrySample | null;
  latencyMs: number | null;
}

export const DiagnosticsPanel: React.FC<DiagnosticsPanelProps> = ({
  sample,
  latencyMs,
}) => {
  const rssiInfo = sample ? describeRssi(sample.rssi) : null;
  const hourlyCost = sample ? (sample.w / 1000) * sample.trf : 0;
  const monthlyCost = hourlyCost * 24 * 30;

  return (
    <aside
      id="diagnostik"
      aria-label="Tarif Energi dan Diagnostik Perangkat"
      className="h-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1523] rounded-lg flex flex-col justify-between divide-y divide-slate-200 dark:divide-slate-800"
    >
      {/* Section 1: Energi & Tarif */}
      <div className="p-5">
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Energi &amp; Tarif
          </h2>
          <span className="font-mono text-[11px] text-slate-400">
            kd · sld · est_d · trf
          </span>
        </div>

        <dl className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
          <div className="py-2.5 flex items-center justify-between gap-4">
            <dt className="text-slate-500 dark:text-slate-400">Tarif Dasar (trf)</dt>
            <dd className="font-mono font-medium text-slate-900 dark:text-white text-right">
              {sample ? `${formatIDR(sample.trf)} / kWh` : '—'}
            </dd>
          </div>

          <div className="py-2.5 flex items-center justify-between gap-4">
            <dt className="text-slate-500 dark:text-slate-400">Konsumsi (kd)</dt>
            <dd className="font-mono font-medium text-slate-900 dark:text-white text-right">
              {sample ? `${sample.kd.toFixed(4)} kWh` : '—'}
            </dd>
          </div>

          <div className="py-2.5 flex items-center justify-between gap-4">
            <dt className="text-slate-500 dark:text-slate-400">Selisih / Saldo (sld)</dt>
            <dd
              className={`font-mono font-medium text-right ${
                sample && sample.sld < 0
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {sample ? sample.sld.toFixed(4) : '—'}
            </dd>
          </div>

          <div className="py-2.5 flex items-center justify-between gap-4">
            <dt className="text-slate-500 dark:text-slate-400">Estimasi Perangkat (est_d)</dt>
            <dd className="font-mono font-medium text-slate-900 dark:text-white text-right">
              {sample ? formatIDR(sample.est_d) : '—'}
            </dd>
          </div>

          <div className="pt-2.5 flex items-center justify-between gap-4">
            <dt className="text-slate-500 dark:text-slate-400">Proyeksi Beban Saat Ini</dt>
            <dd className="font-mono text-xs text-slate-600 dark:text-slate-300 text-right">
              {sample
                ? `${formatIDR(hourlyCost, 1)}/jam · ${formatIDR(monthlyCost, 0)}/bln`
                : '—'}
            </dd>
          </div>
        </dl>
      </div>

      {/* Section 2: Status Perangkat & Jaringan */}
      <div className="p-5">
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Perangkat &amp; Jaringan
          </h2>
          <span className="font-mono text-[11px] text-slate-400">
            sync · time · ip · rssi
          </span>
        </div>

        <dl className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
          <div className="py-2.5 flex items-center justify-between gap-4">
            <dt className="text-slate-500 dark:text-slate-400">Sinkronisasi (sync)</dt>
            <dd className="font-mono font-medium text-right">
              {sample ? (
                sample.sync === 1 ? (
                  <span className="text-emerald-600 dark:text-emerald-400">
                    1 · Tersinkron
                  </span>
                ) : (
                  <span className="text-amber-600 dark:text-amber-400">
                    0 · Tidak Sinkron
                  </span>
                )
              ) : (
                <span className="text-slate-400">—</span>
              )}
            </dd>
          </div>

          <div className="py-2.5 flex items-center justify-between gap-4">
            <dt className="text-slate-500 dark:text-slate-400">Waktu Perangkat (time)</dt>
            <dd className="font-mono font-medium text-slate-900 dark:text-white text-right">
              {sample ? sample.time : '—'}
            </dd>
          </div>

          <div className="py-2.5 flex items-center justify-between gap-4">
            <dt className="text-slate-500 dark:text-slate-400">Alamat IP (ip)</dt>
            <dd className="font-mono font-medium text-slate-900 dark:text-white text-right">
              {sample ? sample.ip : '—'}
            </dd>
          </div>

          <div className="py-2.5 flex items-center justify-between gap-4">
            <dt className="text-slate-500 dark:text-slate-400">Sinyal Wi-Fi (rssi)</dt>
            <dd className="font-mono text-right">
              {sample && rssiInfo ? (
                <span className="text-slate-900 dark:text-white font-medium">
                  {sample.rssi} dBm{' '}
                  <span className="text-xs font-sans font-normal text-slate-500 dark:text-slate-400">
                    · {rssiInfo.label}
                  </span>
                </span>
              ) : (
                <span className="text-slate-400">—</span>
              )}
            </dd>
          </div>

          <div className="pt-2.5 flex items-center justify-between gap-4">
            <dt className="text-slate-500 dark:text-slate-400">Latensi Respons</dt>
            <dd className="font-mono text-xs text-slate-600 dark:text-slate-300 text-right">
              {latencyMs !== null ? `${latencyMs} ms` : '—'}
            </dd>
          </div>
        </dl>
      </div>
    </aside>
  );
};
