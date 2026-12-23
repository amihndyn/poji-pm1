import React, { useMemo, useState } from 'react';
import { Download, Search, Trash2, Code2, Table2 } from 'lucide-react';
import { TelemetrySample } from '../types/telemetry';
import { exportSamplesToCsv } from '../utils/telemetry';

interface TelemetryLogTableProps {
  samples: TelemetrySample[];
  lastRawPayload: string;
  onClearHistory: () => void;
  onOpenManualInput: () => void;
}

export const TelemetryLogTable: React.FC<TelemetryLogTableProps> = ({
  samples,
  lastRawPayload,
  onClearHistory,
  onOpenManualInput,
}) => {
  const [activeTab, setActiveTab] = useState<'table' | 'json'>('table');
  const [searchQuery, setSearchQuery] = useState('');

  const reversedFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = [...samples].reverse();
    if (!q) return list.slice(0, 50);
    return list
      .filter(
        (s) =>
          s.time.toLowerCase().includes(q) ||
          s.ip.toLowerCase().includes(q) ||
          s.source.toLowerCase().includes(q) ||
          String(s.v).includes(q) ||
          String(s.w).includes(q)
      )
      .slice(0, 50);
  }, [samples, searchQuery]);

  const handleDownloadCsv = () => {
    if (samples.length === 0) return;
    const csv = exportSamplesToCsv(samples);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `telemetri-energi-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="log"
      aria-label="Log Data Telemetri dan Inspektor JSON"
      className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1523] rounded-lg overflow-hidden"
    >
      {/* Header Bar */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Riwayat Paket &amp; Inspektor JSON
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
              {samples.length} sampel tersimpan di sesi ini
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Tab Switch */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#090D16] border border-slate-200 dark:border-slate-800 rounded-md">
            <button
              onClick={() => setActiveTab('table')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'table'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tabel Log</span>
            </button>
            <button
              onClick={() => setActiveTab('json')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'json'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Payload JSON</span>
            </button>
          </div>

          <button
            onClick={onOpenManualInput}
            className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            Uji JSON Manual
          </button>

          <button
            onClick={handleDownloadCsv}
            disabled={samples.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ekspor CSV</span>
          </button>

          <button
            onClick={onClearHistory}
            disabled={samples.length === 0}
            aria-label="Hapus riwayat sampel"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-300 dark:hover:border-rose-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {activeTab === 'table' ? (
        <>
          {/* Filter Bar */}
          <div className="px-5 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0C111D] flex items-center justify-between gap-4">
            <div className="relative flex-1 max-w-xs">
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari waktu, IP, atau nilai..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-[#090D16] border border-slate-200 dark:border-slate-800 rounded-md text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
              />
            </div>
            <span className="text-xs font-mono text-slate-400 hidden sm:inline">
              Menampilkan maks. 50 baris terbaru
            </span>
          </div>

          {reversedFiltered.length === 0 ? (
            <div className="py-12 px-5 text-center">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                {samples.length === 0
                  ? 'Belum ada log telemetri yang diterima'
                  : 'Tidak ada baris yang cocok dengan pencarian'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {samples.length === 0
                  ? 'Setiap respons JSON dari endpoint atau simulasi akan dicatat otomatis di tabel ini.'
                  : 'Coba ubah kata kunci pencarian Anda.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-50/40 dark:bg-[#0C111D]/60">
                    <th className="py-2.5 px-4 whitespace-nowrap">Waktu (time)</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Sumber</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">V (Volt)</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">A (Amp)</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">W (Watt)</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">F (Hz)</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">PF</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">KD (kWh)</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">SLD</th>
                    <th className="py-2.5 px-3 text-right whitespace-nowrap">Sync</th>
                    <th className="py-2.5 px-4 text-right whitespace-nowrap">IP / RSSI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono text-xs">
                  {reversedFiltered.map((row) => (
                    <tr
                      key={row.id}
                      className="h-10 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-2 px-4 text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {row.time}
                      </td>
                      <td className="py-2 px-3 font-sans text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {row.source === 'live'
                          ? 'Live API'
                          : row.source === 'simulation'
                            ? 'Simulasi'
                            : 'Manual'}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-900 dark:text-slate-100">
                        {row.v.toFixed(1)}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-700 dark:text-slate-300">
                        {row.a.toFixed(2)}
                      </td>
                      <td className="py-2 px-3 text-right font-semibold text-cyan-600 dark:text-cyan-400">
                        {row.w.toFixed(1)}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-700 dark:text-slate-300">
                        {row.f.toFixed(1)}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-700 dark:text-slate-300">
                        {row.pf.toFixed(2)}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-700 dark:text-slate-300">
                        {row.kd.toFixed(4)}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-600 dark:text-slate-400">
                        {row.sld.toFixed(4)}
                      </td>
                      <td className="py-2 px-3 text-right">
                        <span
                          className={
                            row.sync === 1
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }
                        >
                          {row.sync}
                        </span>
                      </td>
                      <td className="py-2 px-4 text-right text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {row.ip} · {row.rssi} dBm
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        <div className="p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Format JSON terakhir yang diterima dan diproses dashboard:
            </span>
          </div>
          <pre className="p-4 rounded-md bg-slate-50 dark:bg-[#090D16] border border-slate-200 dark:border-slate-800 font-mono text-xs text-slate-800 dark:text-cyan-300 overflow-x-auto leading-relaxed">
            {lastRawPayload ||
              `{\n  "v": 224,\n  "a": 0.07,\n  "w": 12.4,\n  "f": 50,\n  "pf": 0.84,\n  "sync": 1,\n  "sld": -0.004,\n  "kd": 0.004,\n  "est_d": 0,\n  "trf": 1444.7,\n  "time": "00:13:22",\n  "ip": "0.0.0.0",\n  "rssi": 0\n}`}
          </pre>
        </div>
      )}
    </section>
  );
};
