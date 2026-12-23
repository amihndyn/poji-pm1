import React from 'react';
import { SessionStats, TelemetrySample } from '../types/telemetry';
import { describePowerFactor } from '../utils/telemetry';

interface PrimaryMetricsGridProps {
  sample: TelemetrySample | null;
  stats: SessionStats | null;
  isLoading: boolean;
}

export const PrimaryMetricsGrid: React.FC<PrimaryMetricsGridProps> = ({
  sample,
  stats,
  isLoading,
}) => {
  if (!sample) {
    return (
      <section
        id="ringkasan"
        aria-label="Parameter Listrik Utama"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1523] rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden"
      >
        {['Daya Aktif', 'Tegangan', 'Arus Listrik', 'Frekuensi', 'Faktor Daya'].map((label) => (
          <div key={label} className="p-5 flex flex-col justify-between min-h-[132px]">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {label}
            </span>
            {isLoading ? (
              <div className="space-y-2 mt-3">
                <div className="h-8 w-24 rounded bg-slate-100 dark:bg-slate-800 animate-pulse" />
                <div className="h-3.5 w-32 rounded bg-slate-100 dark:bg-slate-800 animate-pulse" />
              </div>
            ) : (
              <div className="mt-3">
                <div className="font-mono text-2xl font-semibold text-slate-300 dark:text-slate-700">
                  —
                </div>
                <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                  Menunggu payload
                </div>
              </div>
            )}
          </div>
        ))}
      </section>
    );
  }

  const vDiffPct = ((sample.v - 220) / 220) * 100;
  const vDiffLabel = `${vDiffPct >= 0 ? '+' : ''}${vDiffPct.toFixed(1)}% dari 220V`;
  const pfDesc = describePowerFactor(sample.pf);
  const pfToneClass =
    pfDesc.tone === 'good'
      ? 'text-emerald-600 dark:text-emerald-400'
      : pfDesc.tone === 'warn'
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-rose-600 dark:text-rose-400';

  const fDeviation = Math.abs(sample.f - 50);
  const fLabel = fDeviation <= 0.5 ? 'Stabil · 50 Hz nominal' : `Deviasi ${(sample.f - 50).toFixed(2)} Hz`;

  return (
    <section
      id="ringkasan"
      aria-label="Parameter Listrik Utama"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1523] rounded-lg divide-y sm:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden"
    >
      {/* Daya Aktif (w) - Focal KPI */}
      <div className="p-5 flex flex-col justify-between bg-slate-50/60 dark:bg-[#121A2B]">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium text-slate-700 dark:text-slate-200">Daya Aktif</span>
          <span className="font-mono text-[11px] text-cyan-600 dark:text-cyan-400">key: w</span>
        </div>
        <div className="mt-3 flex items-baseline">
          <span className="font-mono text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {sample.w.toFixed(1)}
          </span>
          <span className="ml-1.5 font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
            W
          </span>
        </div>
        <div className="mt-2.5 flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
          <span>Semu: {sample.apparentPowerVA.toFixed(2)} VA</span>
          {stats && (
            <>
              <span aria-hidden="true">·</span>
              <span>Maks: {stats.wMax.toFixed(1)} W</span>
            </>
          )}
        </div>
      </div>

      {/* Tegangan (v) */}
      <div className="p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium">Tegangan AC</span>
          <span className="font-mono text-[11px]">key: v</span>
        </div>
        <div className="mt-3 flex items-baseline">
          <span className="font-mono text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {Number.isInteger(sample.v) ? sample.v : sample.v.toFixed(1)}
          </span>
          <span className="ml-1.5 font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
            V
          </span>
        </div>
        <div className="mt-2.5 flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
          <span>{vDiffLabel}</span>
          {stats && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {stats.vMin.toFixed(0)}–{stats.vMax.toFixed(0)}V
              </span>
            </>
          )}
        </div>
      </div>

      {/* Arus (a) */}
      <div className="p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium">Arus Beban</span>
          <span className="font-mono text-[11px]">key: a</span>
        </div>
        <div className="mt-3 flex items-baseline">
          <span className="font-mono text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {sample.a.toFixed(2)}
          </span>
          <span className="ml-1.5 font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
            A
          </span>
        </div>
        <div className="mt-2.5 flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
          <span>{(sample.a * 1000).toFixed(0)} mA</span>
          {stats && (
            <>
              <span aria-hidden="true">·</span>
              <span>Puncak: {stats.aMax.toFixed(2)} A</span>
            </>
          )}
        </div>
      </div>

      {/* Frekuensi (f) */}
      <div className="p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium">Frekuensi Jala</span>
          <span className="font-mono text-[11px]">key: f</span>
        </div>
        <div className="mt-3 flex items-baseline">
          <span className="font-mono text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {sample.f.toFixed(1)}
          </span>
          <span className="ml-1.5 font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
            Hz
          </span>
        </div>
        <div className="mt-2.5 text-xs font-mono text-slate-500 dark:text-slate-400">
          {fLabel}
        </div>
      </div>

      {/* Faktor Daya (pf) */}
      <div className="p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium">Faktor Daya</span>
          <span className="font-mono text-[11px]">key: pf</span>
        </div>
        <div className="mt-3 flex items-baseline">
          <span className="font-mono text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {sample.pf.toFixed(2)}
          </span>
          <span className="ml-1.5 font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
            cos φ
          </span>
        </div>
        <div className={`mt-2.5 text-xs font-medium ${pfToneClass}`}>
          {pfDesc.label} · {Math.round(sample.pf * 100)}% efektif
        </div>
      </div>
    </section>
  );
};
