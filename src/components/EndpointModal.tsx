import React, { useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import { DEFAULT_ENDPOINT_URL, INITIAL_SEED_PAYLOAD } from '../utils/telemetry';
import { generateStandaloneLocalHtml } from '../utils/standaloneHtml';

interface EndpointModalProps {
  isOpen: boolean;
  initialTab: 'endpoint' | 'manual';
  endpointUrl: string;
  onClose: () => void;
  onSaveEndpoint: (url: string) => void;
  onInjectManual: (jsonText: string) => void;
}

const ESP_CORS_SNIPPET = `server.sendHeader("Access-Control-Allow-Origin", "*");
server.sendHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
server.send(200, "application/json", jsonPayload);`;

export const EndpointModal: React.FC<EndpointModalProps> = ({
  isOpen,
  initialTab,
  endpointUrl,
  onClose,
  onSaveEndpoint,
  onInjectManual,
}) => {
  const [tab, setTab] = useState<'endpoint' | 'manual'>(initialTab);
  const [urlInput, setUrlInput] = useState(endpointUrl);
  const [manualJson, setManualJson] = useState(() =>
    JSON.stringify(INITIAL_SEED_PAYLOAD, null, 2)
  );
  const [manualError, setManualError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setUrlInput(endpointUrl);
      setManualError(null);
    }
  }, [isOpen, initialTab, endpointUrl]);

  if (!isOpen) return null;

  const handleEndpointSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveEndpoint(urlInput);
    onClose();
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      onInjectManual(manualJson);
      setManualError(null);
      onClose();
    } catch (err) {
      setManualError(
        err instanceof Error ? err.message : 'Gagal memproses JSON.'
      );
    }
  };

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(ESP_CORS_SNIPPET);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="w-full max-w-lg bg-white dark:bg-[#0F1523] border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <h2 id="modal-title" className="text-base font-semibold text-slate-900 dark:text-white">
            Konfigurasi Sumber Data
          </h2>
          <button
            onClick={onClose}
            aria-label="Tutup dialog"
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-5 pt-4">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#090D16] border border-slate-200 dark:border-slate-800 rounded-md w-fit">
            <button
              type="button"
              onClick={() => setTab('endpoint')}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors ${
                tab === 'endpoint'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              URL Endpoint API
            </button>
            <button
              type="button"
              onClick={() => setTab('manual')}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors ${
                tab === 'manual'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Kirim JSON Manual
            </button>
          </div>
        </div>

        {tab === 'endpoint' ? (
          <form onSubmit={handleEndpointSubmit} className="p-5 space-y-4">
            <div>
              <label
                htmlFor="endpoint-url-input"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Alamat Endpoint Perangkat
              </label>
              <input
                id="endpoint-url-input"
                type="url"
                required
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder={DEFAULT_ENDPOINT_URL}
                className="w-full px-3 py-2 font-mono text-xs bg-slate-50 dark:bg-[#090D16] border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
              />
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Default AP: {DEFAULT_ENDPOINT_URL}
                </span>
                <button
                  type="button"
                  onClick={() => setUrlInput(DEFAULT_ENDPOINT_URL)}
                  className="text-[11px] font-medium text-cyan-600 dark:text-cyan-400 hover:underline"
                >
                  Gunakan Default
                </button>
              </div>
            </div>

            <div className="p-3.5 rounded-md bg-slate-50 dark:bg-[#090D16] border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                  Header CORS Firmware (ESP8266 / ESP32)
                </span>
                <button
                  type="button"
                  onClick={handleCopySnippet}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-600 dark:text-cyan-400 hover:underline"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3" /> Disalin
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" /> Salin Kode
                    </>
                  )}
                </button>
              </div>
              <pre className="font-mono text-[11px] text-slate-600 dark:text-slate-300 overflow-x-auto leading-relaxed">
                {ESP_CORS_SNIPPET}
              </pre>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                Jika mengakses dashboard melalui browser modern ke IP lokal <span className="font-mono">http://192.168.4.1</span>, jalankan dashboard pada HTTP lokal atau pastikan firmware mengirimkan header CORS di atas.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  const html = generateStandaloneLocalHtml(urlInput || DEFAULT_ENDPOINT_URL);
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
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Unduh HTML Lokal</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium rounded-md bg-cyan-600 hover:bg-cyan-500 text-white transition-colors"
                >
                  Simpan &amp; Hubungkan
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleManualSubmit} className="p-5 space-y-4">
            <div>
              <label
                htmlFor="manual-json-input"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Tempel Payload JSON dari Endpoint
              </label>
              <textarea
                id="manual-json-input"
                rows={11}
                value={manualJson}
                onChange={(e) => setManualJson(e.target.value)}
                className="w-full p-3 font-mono text-xs bg-slate-50 dark:bg-[#090D16] border border-slate-200 dark:border-slate-700 rounded-md text-slate-900 dark:text-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
              />
              {manualError && (
                <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                  {manualError}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium rounded-md bg-cyan-600 hover:bg-cyan-500 text-white transition-colors"
              >
                Proses Payload
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
