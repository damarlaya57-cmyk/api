'use strict';

const { withHandler } = require('../lib/response');

const endpoints = {
    animeheaven: {
        path: '/api/animeheaven',
        description: 'AnimeHeaven scraper (home, latest, popular, search, anime, stream)',
        commands: {
            home: { query: {}, desc: 'banner + schedule + popular' },
            latest: { query: {}, desc: 'episode terbaru' },
            popular: { query: {}, desc: 'ranking hari ini' },
            search: { query: { q: 'string' }, desc: 'pencarian lengkap' },
            fastsearch: { query: { q: 'string' }, desc: 'pencarian cepat' },
            anime: { query: { id: 'string' }, desc: 'detail + episode list' },
            stream: { query: { id: 'string', ep: 'number' }, desc: 'resolve stream → MP4' },
        },
        examples: [
            '?cmd=stream&id=1ht8d&ep=1100',
            '?cmd=search&q=one+piece',
            '?cmd=anime&id=1ht8d',
        ],
    },
    animeindo: {
        path: '/api/animeindo',
        description: 'anime-indo.lol scraper (latest, search, detail, stream)',
        commands: {
            latest: { query: { page: 'number (opt)' }, desc: 'episode terbaru' },
            search: { query: { q: 'string', limit: 'number (opt)' }, desc: 'pencarian' },
            detail: { query: { slug: 'string' }, desc: 'detail + episode list' },
            stream: { query: { slug: 'string' }, desc: 'resolve embed → MP4' },
        },
        examples: [
            '?cmd=stream&slug=one-piece-episode-1100',
            '?cmd=detail&slug=one-piece',
            '?cmd=latest&page=1',
        ],
    },
    resolve: {
        path: '/api/resolve',
        description: 'Resolve satu embed URL ke direct MP4',
        commands: {
            resolve: { query: { url: 'string' }, desc: 'resolve YouUpload / B-TUBE' },
        },
        examples: [
            '?url=https://www.yourupload.com/embed/rfFxr2umI706',
        ],
    },
    health: {
        path: '/api/health',
        description: 'Health check',
        commands: {},
        examples: [],
    },
};

function renderHtml(BASE) {
    return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Anime API</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:#0b0e14;color:#c9d1d9;line-height:1.6}
  .wrap{max-width:960px;margin:0 auto;padding:48px 24px}
  h1{margin:0 0 8px;font-size:2rem;color:#fff}
  .lead{color:#8b949e;margin:0 0 32px}
  .lead code{background:#161b22;padding:2px 6px;border-radius:4px;color:#79c0ff;font-size:.9em}
  .card{background:#161b22;border:1px solid #30363d;border-radius:8px;padding:20px 24px;margin-bottom:16px}
  .card h2{margin:0 0 4px;font-size:1.1rem;color:#fff}
  .card .path{font-family:ui-monospace,monospace;color:#79c0ff;font-size:.9em;margin-bottom:4px}
  .card .desc{color:#8b949e;font-size:.9rem;margin-bottom:12px}
  table{width:100%;border-collapse:collapse;font-size:.85rem;margin-bottom:12px}
  th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #21262d}
  th{color:#8b949e;font-weight:600}
  td code{background:#0d1117;padding:2px 6px;border-radius:3px;color:#a5d6ff;font-family:ui-monospace,monospace}
  .example{font-family:ui-monospace,monospace;font-size:.8rem;background:#0d1117;padding:8px 12px;border-radius:4px;color:#7ee787;margin:4px 0;word-break:break-all}
  .example::before{content:'GET ';color:#8b949e}
  .badge{display:inline-block;padding:2px 8px;border-radius:12px;font-size:.75rem;font-weight:600;margin-left:8px;vertical-align:middle}
  .badge.ok{background:#1f6feb33;color:#79c0ff;border:1px solid #1f6feb}
  footer{color:#484f58;font-size:.8rem;text-align:center;margin-top:48px}
  a{color:#58a6ff;text-decoration:none}
  a:hover{text-decoration:underline}
</style>
</head>
<body>
<div class="wrap">
  <h1>Anime API</h1>
  <p class="lead">Scraping API untuk AnimeHeaven + anime-indo. Semua endpoint return JSON. Base URL: <code>${BASE}</code></p>

  <div class="card">
    <h2>Quick Start</h2>
    <div class="example">${BASE}/api/animeheaven?cmd=search&q=one+piece</div>
    <div class="example">${BASE}/api/animeheaven?cmd=stream&id=1ht8d&ep=1100</div>
    <div class="example">${BASE}/api/animeindo?cmd=stream&slug=one-piece-episode-1100</div>
  </div>

  ${Object.entries(endpoints).map(([key, ep]) => `
  <div class="card">
    <h2>${key}<span class="badge ok">JSON</span></h2>
    <div class="path">${ep.path}</div>
    <div class="desc">${ep.description}</div>
    ${Object.keys(ep.commands).length ? `
    <table>
      <thead><tr><th>cmd</th><th>query</th><th>deskripsi</th></tr></thead>
      <tbody>
        ${Object.entries(ep.commands).map(([cmd, c]) => `
        <tr>
          <td><code>${cmd}</code></td>
          <td>${Object.entries(c.query).map(([k, v]) => `<code>${k}</code>: ${v}`).join(', ') || '—'}</td>
          <td>${c.desc}</td>
        </tr>`).join('')}
      </tbody>
    </table>` : ''}
    ${ep.examples.length ? `
    <div style="margin-top:8px">
      ${ep.examples.map(e => `<div class="example">${BASE}${ep.path}${e}</div>`).join('')}
    </div>` : ''}
  </div>
  `).join('')}

  <div class="card">
    <h2>Catatan</h2>
    <ul style="margin:0;padding-left:20px;color:#8b949e;font-size:.9rem">
      <li><strong>AnimeHeaven</strong>: stream URL langsung MP4 — tidak butuh Referer.</li>
      <li><strong>anime-indo</strong>: YouUpload MP4 butuh header <code>Referer: https://www.yourupload.com/</code> saat playback.</li>
      <li>Semua response di-cache (stream 5 menit, metadata 1-5 menit).</li>
      <li>Samehadaku <strong>tidak</strong> tersedia di sini — butuh Chromium (VPS terpisah).</li>
      <li>Rate limit: tidak ada. Gunakan wajar.</li>
    </ul>
  </div>

  <footer>Anime API v1.0.0 · by zynos</footer>
</div>
</body>
</html>`;
}

module.exports = withHandler(async (req, res) => {
    const host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000';
    const proto = (req.headers['x-forwarded-proto'] || 'http').split(',')[0].trim();
    const BASE = `${proto}://${host}`;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=3600');
    res.status(200).send(renderHtml(BASE));
});