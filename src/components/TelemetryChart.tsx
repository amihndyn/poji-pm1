import React, { useMemo, useState } from 'react';
import { TelemetrySample } from '../types/telemetry';

export type ChartChannelKey = 'w' | 'v' | 'a' | 'pf' | 'f';

interface ChannelMeta {
  key: ChartChannelKey;
  label: string;
  unit: string;
  color: string;
  decimals: number;
}

const CHANNELS: ChannelMeta[] = [
  { key: 'w', label: 'Daya (W)', unit: 'W', color: '#06B6D4', decimals: 1 },
  { key: 'v', label: 'Tegangan (V)', unit: 'V', color: '#F59E0B', decimals: 1 },
  { key: 'a', label: 'Arus (A)', unit: 'A', color: '#10B981', decimals: 3 },
  { key: 'pf', label: 'Faktor Daya', unit: 'cos φ', color: '#3B82F6', decimals: 2 },
  { key: 'f', label: 'Frekuensi (Hz)', unit: 'Hz', color: '#8B5CF6', decimals: 2 },
];

interface TelemetryChartProps {
  samples: TelemetrySample[];
  onSwitchToSimulation?: () => void;
  isSimulationMode: boolean;
}

export const TelemetryChart: React.FC<TelemetryChartProps> = ({
  samples,
  onSwitchToSimulation,
  isSimulationMode,
}) => {
  const [activeChannel, setActiveChannel] = useState<ChartChannelKey>('w');
  const [showApparentOverlay, setShowApparentOverlay] = useState<boolean>(true);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const channelMeta = useMemo(
    () => CHANNELS.find((c) => c.key === activeChannel) || CHANNELS[0],
    [activeChannel]
  );

  const chartData = useMemo(() => {
    const visible = samples.slice(-60);
    if (visible.length === 0) return null;

    const primaryVals = visible.map((s) => s[activeChannel]);
    const secondaryVals =
      activeChannel === 'w' && showApparentOverlay
        ? visible.map((s) => s.apparentPowerVA)
        : [];

    const allVals = [...primaryVals, ...secondaryVals];
    let minVal = Math.min(...allVals);
    let maxVal = Math.max(...allVals);

    const span = maxVal - minVal;
    const pad = span > 0 ? span * 0.18 : Math.max(Math.abs(maxVal) * 0.1, 0.5);
    minVal = minVal - pad;
    maxVal = maxVal + pad;
    if (activeChannel !== 'v' && activeChannel !== 'f' && minVal < 0) {
      minVal = 0;
    }

    const avg = primaryVals.reduce((acc, v) => acc + v, 0) / primaryVals.length;
    const realMin = Math.min(...primaryVals);
    const realMax = Math.max(...primaryVals);

    return {
      visible,
      primaryVals,
      secondaryVals,
      minVal,
      maxVal,
      avg,
      realMin,
      realMax,
    };
  }, [samples, activeChannel, showApparentOverlay]);

  const width = 820;
  const height = 290;
  const padLeft = 14;
  const padRight = 56;
  const padTop = 18;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const mapX = (index: number, count: number) => {
    if (count <= 1) return padLeft + plotW / 2;
    return padLeft + (index / (count - 1)) * plotW;
  };

  const mapY = (val: number, minVal: number, maxVal: number) => {
    const ratio = maxVal === minVal ? 0.5 : (val - minVal) / (maxVal - minVal);
    return padTop + plotH - ratio * plotH;
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!chartData || chartData.visible.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * width;
    const clampedX = Math.max(padLeft, Math.min(padLeft + plotW, relX));
    const count = chartData.visible.length;
    if (count === 1) {
      setHoverIndex(0);
      return;
    }
    const idx = Math.round(((clampedX - padLeft) / plotW) * (count - 1));
    setHoverIndex(Math.max(0, Math.min(count - 1, idx)));
  };

  const hoveredSample =
    chartData && hoverIndex !== null ? chartData.visible[hoverIndex] : null;

  return (
    <section
      id="grafik"
      aria-label="Grafik Telemetri Real-Time"
      className="h-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1523] rounded-lg flex flex-col"
    >
      {/* Chart Header & Channel Switcher */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Grafik Gelombang Telemetri
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Riwayat {chartData ? chartData.visible.length : 0} sampel terakhir secara real-time
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Pilih saluran grafik"
            className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#090D16] border border-slate-200 dark:border-slate-800 rounded-md overflow-x-auto"
          >
            {CHANNELS.map((ch) => {
              const isActive = ch.key === activeChannel;
              return (
                <button
                  key={ch.key}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveChannel(ch.key)}
                  className={`px-2.5 py-1 text-xs font-medium rounded whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {ch.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Summary Strip */}
      <div className="px-5 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs bg-slate-50/70 dark:bg-[#0C111D]">
        {chartData ? (
          <div className="flex flex-wrap items-center gap-4 font-mono text-slate-600 dark:text-slate-300">
            <span>
              Min:{' '}
              <strong className="text-slate-900 dark:text-white">
                {chartData.realMin.toFixed(channelMeta.decimals)} {channelMeta.unit}
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              /
            </span>
            <span>
              Rata-rata:{' '}
              <strong className="text-slate-900 dark:text-white">
                {chartData.avg.toFixed(channelMeta.decimals)} {channelMeta.unit}
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              /
            </span>
            <span>
              Maks:{' '}
              <strong className="text-slate-900 dark:text-white">
                {chartData.realMax.toFixed(channelMeta.decimals)} {channelMeta.unit}
              </strong>
            </span>
          </div>
        ) : (
          <span className="text-slate-500 dark:text-slate-400 font-mono">
            Belum ada data seri waktu terekam
          </span>
        )}

        {activeChannel === 'w' && (
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none whitespace-nowrap shrink-0">
            <input
              type="checkbox"
              checked={showApparentOverlay}
              onChange={(e) => setShowApparentOverlay(e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-700 text-cyan-500 focus:ring-cyan-500"
            />
            <span>Bandingkan Daya Semu (VA)</span>
          </label>
        )}
      </div>

      {/* SVG Plot Stage */}
      <div className="relative p-4 flex-1 flex items-center justify-center min-h-[290px]">
        {!chartData ? (
          <div className="text-center max-w-md py-10 px-4">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Menunggu aliran data dari perangkat
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              Grafik otomatis menggambar kurva segera setelah paket JSON pertama diterima dari endpoint.
            </p>
            {!isSimulationMode && onSwitchToSimulation && (
              <button
                onClick={onSwitchToSimulation}
                className="mt-4 px-4 py-2 text-xs font-medium rounded-md bg-cyan-600 hover:bg-cyan-500 text-white transition-colors whitespace-nowrap"
              >
                Aktifkan Mode Simulasi
              </button>
            )}
          </div>
        ) : (
          <div className="relative w-full">
            {/* Floating Crosshair Probe HUD */}
            {hoveredSample && (
              <div className="absolute top-2 left-3 z-10 pointer-events-none bg-white/95 dark:bg-[#090D16]/95 border border-slate-200 dark:border-slate-700 rounded px-3 py-1.5 font-mono text-[11px] text-slate-700 dark:text-slate-200">
                <div className="flex items-center gap-3">
                  <span className="text-slate-400">{hoveredSample.time}</span>
                  <span className="font-semibold" style={{ color: channelMeta.color }}>
                    {hoveredSample[activeChannel].toFixed(channelMeta.decimals)} {channelMeta.unit}
                  </span>
                  {activeChannel === 'w' && showApparentOverlay && (
                    <span className="text-slate-400">
                      VA: {hoveredSample.apparentPowerVA.toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
            )}

            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-auto cursor-crosshair select-none overflow-visible"
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setHoverIndex(null)}
              role="img"
              aria-label={`Grafik ${channelMeta.label}`}
            >
              <defs>
                <linearGradient id={`grad-${activeChannel}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={channelMeta.color} stopOpacity="0.24" />
                  <stop offset="100%" stopColor={channelMeta.color} stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Horizontal Grid Lines + Right Y-Axis Labels */}
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = padTop + plotH * (1 - t);
                const val =
                  chartData.minVal + (chartData.maxVal - chartData.minVal) * t;
                return (
                  <g key={t}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={padLeft + plotW}
                      y2={y}
                      className="stroke-slate-200 dark:stroke-slate-800"
                      strokeWidth="1"
                      strokeDasharray={t === 0 || t === 1 ? undefined : '3 3'}
                    />
                    <text
                      x={padLeft + plotW + 8}
                      y={y + 3.5}
                      className="fill-slate-400 dark:fill-slate-500 font-mono text-[10px]"
                    >
                      {val.toFixed(channelMeta.decimals)}
                    </text>
                  </g>
                );
              })}

              {/* X-Axis Timestamps */}
              {chartData.visible.length > 0 && (
                <>
                  <text
                    x={padLeft}
                    y={height - 6}
                    className="fill-slate-400 dark:fill-slate-500 font-mono text-[10px]"
                  >
                    {chartData.visible[0].time}
                  </text>
                  {chartData.visible.length > 2 && (
                    <text
                      x={padLeft + plotW / 2}
                      y={height - 6}
                      textAnchor="middle"
                      className="fill-slate-400 dark:fill-slate-500 font-mono text-[10px]"
                    >
                      {chartData.visible[Math.floor(chartData.visible.length / 2)].time}
                    </text>
                  )}
                  <text
                    x={padLeft + plotW}
                    y={height - 6}
                    textAnchor="end"
                    className="fill-slate-400 dark:fill-slate-500 font-mono text-[10px]"
                  >
                    {chartData.visible[chartData.visible.length - 1].time}
                  </text>
                </>
              )}

              {/* Area + Primary Line */}
              {(() => {
                const count = chartData.visible.length;
                const pts = chartData.primaryVals.map((val, idx) => ({
                  x: mapX(idx, count),
                  y: mapY(val, chartData.minVal, chartData.maxVal),
                }));

                const lineD = pts
                  .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
                  .join(' ');

                const areaD =
                  count > 1
                    ? `${lineD} L ${pts[pts.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
                    : '';

                const secondaryPts = chartData.secondaryVals.map((val, idx) => ({
                  x: mapX(idx, count),
                  y: mapY(val, chartData.minVal, chartData.maxVal),
                }));
                const secondaryD = secondaryPts
                  .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
                  .join(' ');

                return (
                  <>
                    {areaD && <path d={areaD} fill={`url(#grad-${activeChannel})`} />}

                    {secondaryPts.length > 1 && (
                      <path
                        d={secondaryD}
                        fill="none"
                        stroke="#94A3B8"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                      />
                    )}

                    {count > 1 ? (
                      <path
                        d={lineD}
                        fill="none"
                        stroke={channelMeta.color}
                        strokeWidth="2"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                      />
                    ) : (
                      <circle
                        cx={pts[0].x}
                        cy={pts[0].y}
                        r="4.5"
                        fill={channelMeta.color}
                      />
                    )}

                    {/* Latest point marker */}
                    {count > 1 && (
                      <circle
                        cx={pts[pts.length - 1].x}
                        cy={pts[pts.length - 1].y}
                        r="3.5"
                        fill={channelMeta.color}
                      />
                    )}

                    {/* Hover crosshair */}
                    {hoverIndex !== null && pts[hoverIndex] && (
                      <g>
                        <line
                          x1={pts[hoverIndex].x}
                          y1={padTop}
                          x2={pts[hoverIndex].x}
                          y2={padTop + plotH}
                          className="stroke-slate-400 dark:stroke-slate-500"
                          strokeWidth="1"
                          strokeDasharray="2 2"
                        />
                        <circle
                          cx={pts[hoverIndex].x}
                          cy={pts[hoverIndex].y}
                          r="4.5"
                          fill={channelMeta.color}
                          className="stroke-white dark:stroke-[#0F1523]"
                          strokeWidth="2"
                        />
                      </g>
                    )}
                  </>
                );
              })()}
            </svg>
          </div>
        )}
      </div>
    </section>
  );
};
