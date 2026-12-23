import React, { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Sun, Moon, Download } from 'lucide-react';
import { useTelemetry } from './hooks/useTelemetry';
import { computeSessionStats } from './utils/telemetry';
import { generateStandaloneLocalHtml } from './utils/standaloneHtml';
import { PollIntervalMs } from './types/telemetry';
import { PrimaryMetricsGrid } from './components/PrimaryMetricsGrid';
import { TelemetryChart } from './components/TelemetryChart';
import { DiagnosticsPanel } from './components/DiagnosticsPanel';
import { TelemetryLogTable } from './components/TelemetryLogTable';
import { EndpointModal } from './components/EndpointModal';

const INTERVAL_OPTIONS: { label: string; value: PollIntervalMs }[] = [
  { label: '1s', value: 1000 },
  { label: '2s', value: 2000 },
  { label: '5s', value: 5000 },
  { label: 'Jeda', value: 0 },
];

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('voltmetric_theme');
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<'endpoint' | 'manual'>('endpoint');

  const {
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
  } = useTelemetry();

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('voltmetric_theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage failures
    }
  }, [isDark]);

  const stats = useMemo(() => computeSessionStats(samples), [samples]);

  const openModal = (tab: 'endpoint' | 'manual') => {
    setModalTab(tab);
    setModalOpen(true);
  };

  const statusDescriptor = useMemo(() => {
    if (mode === 'simulation') {
      return {
        glyph: '●',
        label: 'Mode Simulasi Aktif',
        toneClass: 'text-cyan-600 dark:text-cyan-400',
      };
    }
    switch (connectionState) {
      case 'connected':
        return {
          glyph: '●',
          label: 'Terhubung Live',
          toneClass: 'text-emerald-600 dark:text-emerald-400',
        };
      case 'connecting':
        return {
          glyph: '◌',
          label: 'Menghubungkan',
          toneClass: 'text-amber-600 dark:text-amber-400',
        };
      case 'paused':
        return {
          glyph: '⏸',
          label: 'Polling Dijeda',
          toneClass: 'text-slate-500 dark:text-slate-400',
        };
      case 'error':
      default:
        return {
          glyph: '▲',
          label: 'Koneksi Terputus',
          toneClass: 'text-rose-600 dark:text-rose-400',
        };
    }
  }, [mode, connectionState]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090D16] text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Top Bar Contract: Strictly 3 Zones separated by gap-8 */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B101B]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <a
            href="#ringkasan"
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            VoltMetric
          </a>

          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400"
          >
            <a
              href="#ringkasan"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Ringkasan
            </a>
            <a
              href="#grafik"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Grafik Live
            </a>
            <a
              href="#diagnostik"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Tarif &amp; Jaringan
            </a>
            <a
              href="#log"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Log Paket
            </a>
          </nav>

          <button
            onClick={() => openModal('endpoint')}
            className="px-4 py-2 text-xs font-medium rounded-md bg-cyan-600 hover:bg-cyan-500 text-white transition-colors whitespace-nowrap shrink-0"
          >
            Konfigurasi Endpoint
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Workspace Toolbar & Live Telemetry Status Ribbon */}
        <section
          aria-label="Kontrol Aliran Data"
          className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800"
        >
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className={`font-semibold ${statusDescriptor.toneClass}`}>
                {statusDescriptor.glyph} {statusDescriptor.label}
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>
              <span className="font-mono text-slate-600 dark:text-slate-300 truncate max-w-[260px] sm:max-w-md">
                {mode === 'live' ? endpointUrl : 'Data sampel format /api/live'}
              </span>
              {latestSample && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    ·
                  </span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    Jam perangkat: {latestSample.time}
                  </span>
                </>
              )}
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Pemantauan Daya Listrik Real-Time
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Source Mode Switch */}
            <div
              role="group"
              aria-label="Sumber data"
              className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0F1523] border border-slate-200 dark:border-slate-800 rounded-md"
            >
              <button
                onClick={() => switchMode('live')}
                className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                  mode === 'live'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Live API
              </button>
              <button
                onClick={() => switchMode('simulation')}
                className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                  mode === 'simulation'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Simulasi
              </button>
            </div>

            {/* Polling Interval Switch */}
            <div
              role="group"
              aria-label="Interval pembaruan"
              className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0F1523] border border-slate-200 dark:border-slate-800 rounded-md"
            >
              {INTERVAL_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setPollIntervalMs(opt.value)}
                  className={`px-2.5 py-1.5 font-mono text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                    pollIntervalMs === opt.value
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {mode === 'live' && (
              <button
                onClick={fetchLiveOnce}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1523] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ambil Data</span>
              </button>
            )}

            <button
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
              className="p-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1523] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </section>

        {/* Actionable Connection Error Notice when Live Endpoint is Unreachable */}
        {mode === 'live' && connectionState === 'error' && errorInfo && (
          <section
            role="status"
            aria-label="Informasi Koneksi Endpoint"
            className="p-4 sm:p-5 rounded-lg border border-amber-300/70 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-950/20 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <p className="text-sm font-semibold text-amber-900 dark:text-amber-300">
                {errorInfo.message}
              </p>
              <p className="text-xs text-amber-800/90 dark:text-amber-200/80 leading-relaxed max-w-3xl">
                {errorInfo.hint}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={fetchLiveOnce}
                className="px-3.5 py-2 text-xs font-medium rounded-md border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors whitespace-nowrap"
              >
                Coba Lagi
              </button>
              <button
                onClick={() => {
                  const html = generateStandaloneLocalHtml(endpointUrl);
                  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'voltmetric-local.html';
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Unduh HTML Lokal</span>
              </button>
              <button
                onClick={() => openModal('manual')}
                className="px-3.5 py-2 text-xs font-medium rounded-md border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors whitespace-nowrap"
              >
                Uji JSON Manual
              </button>
              <button
                onClick={() => switchMode('simulation')}
                className="px-3.5 py-2 text-xs font-medium rounded-md bg-cyan-600 hover:bg-cyan-500 text-white transition-colors whitespace-nowrap"
              >
                Aktifkan Mode Simulasi
              </button>
            </div>
          </section>
        )}

        {/* Primary Electrical KPI Strip */}
        <PrimaryMetricsGrid
          sample={latestSample}
          stats={stats}
          isLoading={connectionState === 'connecting' && !latestSample}
        />

        {/* Main Split Viewport: Multi-Channel Chart + Diagnostics/Tariff */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 flex flex-col">
            <TelemetryChart
              samples={samples}
              onSwitchToSimulation={() => switchMode('simulation')}
              isSimulationMode={mode === 'simulation'}
            />
          </div>
          <div className="lg:col-span-4 flex flex-col">
            <DiagnosticsPanel sample={latestSample} latencyMs={lastFetchLatencyMs} />
          </div>
        </div>

        {/* Log History Table & Raw JSON Inspector */}
        <TelemetryLogTable
          samples={samples}
          lastRawPayload={lastRawPayload}
          onClearHistory={clearHistory}
          onOpenManualInput={() => openModal('manual')}
        />
      </main>

      <EndpointModal
        isOpen={modalOpen}
        initialTab={modalTab}
        endpointUrl={endpointUrl}
        onClose={() => setModalOpen(false)}
        onSaveEndpoint={(url) => {
          setEndpointUrl(url);
          switchMode('live');
        }}
        onInjectManual={(jsonText) => {
          injectManualPayload(jsonText);
        }}
      />
    </div>
  );
}
