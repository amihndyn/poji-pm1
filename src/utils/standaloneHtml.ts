export function generateStandaloneLocalHtml(defaultEndpoint = 'http://192.168.4.1/api/live'): string {
  const safeEndpoint = defaultEndpoint.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  return `<!doctype html>
<html lang="id">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>VoltMetric — Dashboard Lokal</title>
<style>
  :root {
    --bg: #090d16;
    --panel: #0f1523;
    --panel-alt: #0c111d;
    --border: #1e293b;
    --text: #f1f5f9;
    --muted: #94a3b8;
    --cyan: #06b6d4;
    --emerald: #10b981;
    --amber: #f59e0b;
    --rose: #f43f5e;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: var(--bg);
    color: var(--text);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    line-height: 1.5;
    min-height: 100vh;
  }
  .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-variant-numeric: tabular-nums; }
  header {
    border-bottom: 1px solid var(--border);
    background: #0b101b;
    padding: 0 20px;
  }
  .header-inner {
    max-width: 1320px;
    margin: 0 auto;
    height: 56px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  .brand { font-size: 18px; font-weight: 700; letter-spacing: -0.02em; }
  .toolbar {
    max-width: 1320px;
    margin: 0 auto;
    padding: 20px 20px 16px;
    border-bottom: 1px solid var(--border);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .status-line { font-size: 12px; color: var(--muted); display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .controls { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  input[type="url"], select {
    background: var(--panel);
    border: 1px solid var(--border);
    color: var(--text);
    border-radius: 6px;
    padding: 7px 10px;
    font-size: 12px;
  }
  input[type="url"] { width: 250px; }
  button {
    background: var(--panel);
    border: 1px solid var(--border);
    color: var(--text);
    border-radius: 6px;
    padding: 7px 12px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }
  button.primary { background: #0891b2; border-color: #0891b2; color: #fff; }
  button.primary:hover { background: #06b6d4; }
  main { max-width: 1320px; margin: 0 auto; padding: 20px; display: flex; flex-direction: column; gap: 20px; }
  .alert {
    border: 1px solid rgba(245, 158, 11, 0.35);
    background: rgba(120, 53, 15, 0.2);
    border-radius: 8px;
    padding: 14px 16px;
    font-size: 12px;
    color: #fcd34d;
    display: none;
  }
  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
    border: 1px solid var(--border);
    background: var(--panel);
    border-radius: 8px;
    overflow: hidden;
  }
  .kpi {
    padding: 18px;
    border-right: 1px solid var(--border);
    border-bottom: 1px solid var(--border);
  }
  .kpi-label { font-size: 12px; color: var(--muted); display: flex; justify-content: space-between; }
  .kpi-val { font-size: 28px; font-weight: 700; margin-top: 10px; }
  .kpi-unit { font-size: 12px; color: var(--muted); margin-left: 4px; font-weight: 500; }
  .kpi-sub { font-size: 11px; color: var(--muted); margin-top: 8px; }
  .split { display: grid; grid-template-columns: 2fr 1fr; gap: 20px; }
  @media (max-width: 960px) { .split { grid-template-columns: 1fr; } }
  .card {
    border: 1px solid var(--border);
    background: var(--panel);
    border-radius: 8px;
    overflow: hidden;
  }
  .card-head {
    padding: 14px 18px;
    border-bottom: 1px solid var(--border);
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  .card-title { font-size: 14px; font-weight: 600; }
  .kv-list { padding: 8px 18px 14px; }
  .kv {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 9px 0;
    border-bottom: 1px solid rgba(30, 41, 59, 0.7);
    font-size: 13px;
  }
  .kv:last-child { border-bottom: none; }
  .kv dt { color: var(--muted); }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  th, td { padding: 9px 12px; border-bottom: 1px solid rgba(30, 41, 59, 0.7); text-align: right; }
  th:first-child, td:first-child { text-align: left; }
  th { color: var(--muted); background: var(--panel-alt); font-weight: 500; }
  .chart-wrap { padding: 14px; }
  svg { width: 100%; height: 240px; display: block; }
  .ok { color: var(--emerald); }
  .err { color: var(--rose); }
  .warn { color: var(--amber); }
</style>
</head>
<body>
<header>
  <div class="header-inner">
    <div class="brand">VoltMetric · Mode Lokal Offline</div>
    <div class="status-line mono" id="connStatus">Menghubungkan...</div>
  </div>
</header>

<div class="toolbar">
  <div>
    <h1 style="font-size:20px;font-weight:700;">Pemantauan Daya AC Real-Time</h1>
    <div class="status-line mono">
      <span>Endpoint aktif:</span>
      <span id="activeUrlText">${safeEndpoint}</span>
      <span>·</span>
      <span>Jam perangkat: <strong id="devTime">—</strong></span>
    </div>
  </div>
  <div class="controls">
    <input type="url" id="urlInput" value="${safeEndpoint}" class="mono" />
    <select id="intervalSelect" class="mono">
      <option value="1000" selected>1s</option>
      <option value="2000">2s</option>
      <option value="5000">5s</option>
      <option value="0">Jeda</option>
    </select>
    <button class="primary" id="applyBtn">Hubungkan</button>
    <button id="fetchNowBtn">Ambil Data</button>
  </div>
</div>

<main>
  <div class="alert" id="errorBanner"></div>

  <section class="kpi-grid">
    <div class="kpi">
      <div class="kpi-label"><span>Daya Aktif</span><span class="mono">w</span></div>
      <div class="kpi-val mono"><span id="valW">—</span><span class="kpi-unit">W</span></div>
      <div class="kpi-sub mono" id="subVA">Semu: — VA</div>
    </div>
    <div class="kpi">
      <div class="kpi-label"><span>Tegangan AC</span><span class="mono">v</span></div>
      <div class="kpi-val mono"><span id="valV">—</span><span class="kpi-unit">V</span></div>
      <div class="kpi-sub mono" id="subV">Nominal 220 V</div>
    </div>
    <div class="kpi">
      <div class="kpi-label"><span>Arus Beban</span><span class="mono">a</span></div>
      <div class="kpi-val mono"><span id="valA">—</span><span class="kpi-unit">A</span></div>
      <div class="kpi-sub mono" id="subA">— mA</div>
    </div>
    <div class="kpi">
      <div class="kpi-label"><span>Frekuensi</span><span class="mono">f</span></div>
      <div class="kpi-val mono"><span id="valF">—</span><span class="kpi-unit">Hz</span></div>
      <div class="kpi-sub mono">Jala 50 Hz</div>
    </div>
    <div class="kpi">
      <div class="kpi-label"><span>Faktor Daya</span><span class="mono">pf</span></div>
      <div class="kpi-val mono"><span id="valPF">—</span><span class="kpi-unit">cos φ</span></div>
      <div class="kpi-sub mono" id="subPF">—</div>
    </div>
  </section>

  <section class="split">
    <div class="card">
      <div class="card-head">
        <span class="card-title">Grafik Daya Aktif (W)</span>
        <select id="chartChannel" class="mono">
          <option value="w">Daya (W)</option>
          <option value="v">Tegangan (V)</option>
          <option value="a">Arus (A)</option>
          <option value="pf">Faktor Daya (PF)</option>
        </select>
      </div>
      <div class="chart-wrap">
        <svg id="chartSvg" viewBox="0 0 760 240"></svg>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <span class="card-title">Tarif &amp; Diagnostik Perangkat</span>
      </div>
      <dl class="kv-list">
        <div class="kv"><dt>Tarif (trf)</dt><dd class="mono" id="valTrf">—</dd></div>
        <div class="kv"><dt>Konsumsi (kd)</dt><dd class="mono" id="valKd">—</dd></div>
        <div class="kv"><dt>Saldo / Selisih (sld)</dt><dd class="mono" id="valSld">—</dd></div>
        <div class="kv"><dt>Estimasi (est_d)</dt><dd class="mono" id="valEst">—</dd></div>
        <div class="kv"><dt>Sinkronisasi (sync)</dt><dd class="mono" id="valSync">—</dd></div>
        <div class="kv"><dt>Alamat IP (ip)</dt><dd class="mono" id="valIp">—</dd></div>
        <div class="kv"><dt>Sinyal Wi-Fi (rssi)</dt><dd class="mono" id="valRssi">—</dd></div>
      </dl>
    </div>
  </section>

  <section class="card">
    <div class="card-head">
      <span class="card-title">Log Paket Terbaru</span>
      <span class="mono" style="font-size:12px;color:var(--muted);" id="sampleCount">0 sampel</span>
    </div>
    <div style="overflow-x:auto;">
      <table>
        <thead>
          <tr>
            <th>Waktu</th><th>V</th><th>A</th><th>W</th><th>Hz</th><th>PF</th><th>KD</th><th>SLD</th><th>Sync</th>
          </tr>
        </thead>
        <tbody id="logBody" class="mono"></tbody>
      </table>
    </div>
  </section>
</main>

<script>
(function() {
  var endpoint = ${JSON.stringify(defaultEndpoint)};
  var intervalMs = 1000;
  var timer = null;
  var history = [];

  var el = function(id) { return document.getElementById(id); };
  var formatIDR = function(n) {
    return 'Rp ' + Number(n || 0).toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  function renderChart() {
    var svg = el('chartSvg');
    var ch = el('chartChannel').value;
    var pts = history.slice(-60);
    if (pts.length === 0) { svg.innerHTML = ''; return; }
    var vals = pts.map(function(p) { return Number(p[ch]) || 0; });
    var min = Math.min.apply(null, vals);
    var max = Math.max.apply(null, vals);
    var span = max - min || 1;
    min -= span * 0.15;
    max += span * 0.15;
    var w = 760, h = 240, pL = 12, pR = 52, pT = 14, pB = 22;
    var pw = w - pL - pR, ph = h - pT - pB;
    var coords = vals.map(function(v, i) {
      var x = pts.length === 1 ? pL + pw / 2 : pL + (i / (pts.length - 1)) * pw;
      var y = pT + ph - ((v - min) / (max - min)) * ph;
      return x.toFixed(1) + ',' + y.toFixed(1);
    });
    var d = 'M ' + coords.join(' L ');
    svg.innerHTML =
      '<line x1="' + pL + '" y1="' + pT + '" x2="' + (pL + pw) + '" y2="' + pT + '" stroke="#1e293b" />' +
      '<line x1="' + pL + '" y1="' + (pT + ph) + '" x2="' + (pL + pw) + '" y2="' + (pT + ph) + '" stroke="#1e293b" />' +
      '<text x="' + (pL + pw + 6) + '" y="' + (pT + 10) + '" fill="#64748b" font-size="10" font-family="monospace">' + max.toFixed(2) + '</text>' +
      '<text x="' + (pL + pw + 6) + '" y="' + (pT + ph) + '" fill="#64748b" font-size="10" font-family="monospace">' + min.toFixed(2) + '</text>' +
      (pts.length > 1
        ? '<path d="' + d + '" fill="none" stroke="#06b6d4" stroke-width="2" />'
        : '<circle cx="' + coords[0].split(',')[0] + '" cy="' + coords[0].split(',')[1] + '" r="4" fill="#06b6d4" />');
  }

  function updateUI(d) {
    var v = Number(d.v) || 0, a = Number(d.a) || 0, w = Number(d.w) || 0;
    var f = Number(d.f) || 0, pf = Number(d.pf) || 0;
    el('valW').textContent = w.toFixed(1);
    el('subVA').textContent = 'Semu: ' + (v * a).toFixed(2) + ' VA';
    el('valV').textContent = v.toFixed(1);
    el('subV').textContent = (((v - 220) / 220) * 100 >= 0 ? '+' : '') + (((v - 220) / 220) * 100).toFixed(1) + '% dari 220V';
    el('valA').textContent = a.toFixed(2);
    el('subA').textContent = Math.round(a * 1000) + ' mA';
    el('valF').textContent = f.toFixed(1);
    el('valPF').textContent = pf.toFixed(2);
    el('subPF').textContent = Math.round(pf * 100) + '% efektif';
    el('devTime').textContent = d.time || '—';

    el('valTrf').textContent = formatIDR(d.trf) + ' / kWh';
    el('valKd').textContent = (Number(d.kd) || 0).toFixed(4) + ' kWh';
    el('valSld').textContent = (Number(d.sld) || 0).toFixed(4);
    el('valEst').textContent = formatIDR(d.est_d);
    el('valSync').textContent = Number(d.sync) === 1 ? '1 · Tersinkron' : '0 · Tidak Sinkron';
    el('valIp').textContent = d.ip || '0.0.0.0';
    el('valRssi').textContent = (Number(d.rssi) || 0) + ' dBm';

    history.push(d);
    if (history.length > 100) history.shift();
    el('sampleCount').textContent = history.length + ' sampel';

    var rows = history.slice(-20).reverse().map(function(r) {
      return '<tr><td>' + (r.time || '—') + '</td><td>' + Number(r.v).toFixed(1) + '</td><td>' + Number(r.a).toFixed(2) + '</td><td>' + Number(r.w).toFixed(1) + '</td><td>' + Number(r.f).toFixed(1) + '</td><td>' + Number(r.pf).toFixed(2) + '</td><td>' + Number(r.kd).toFixed(4) + '</td><td>' + Number(r.sld).toFixed(4) + '</td><td>' + r.sync + '</td></tr>';
    }).join('');
    el('logBody').innerHTML = rows;
    renderChart();
  }

  async function poll() {
    try {
      var res = await fetch(endpoint, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var data = await res.json();
      el('connStatus').innerHTML = '<span class="ok">● Terhubung Live</span>';
      el('errorBanner').style.display = 'none';
      updateUI(data);
    } catch (e) {
      el('connStatus').innerHTML = '<span class="err">▲ Terputus</span>';
      el('errorBanner').style.display = 'block';
      el('errorBanner').textContent = 'Gagal mengambil data dari ' + endpoint + ' (' + (e.message || 'Network/CORS') + '). Pastikan Wi-Fi terhubung ke perangkat dan firmware mengirim header Access-Control-Allow-Origin: *.';
    }
  }

  function startTimer() {
    if (timer) clearInterval(timer);
    if (intervalMs > 0) {
      poll();
      timer = setInterval(poll, intervalMs);
    } else {
      el('connStatus').innerHTML = '<span class="warn">⏸ Dijeda</span>';
    }
  }

  el('applyBtn').onclick = function() {
    endpoint = el('urlInput').value.trim() || endpoint;
    el('activeUrlText').textContent = endpoint;
    startTimer();
  };
  el('fetchNowBtn').onclick = poll;
  el('intervalSelect').onchange = function() {
    intervalMs = Number(el('intervalSelect').value);
    startTimer();
  };
  el('chartChannel').onchange = renderChart;
  startTimer();
})();
</script>
</body>
</html>`;
}
