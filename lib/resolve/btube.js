'use strict';

const { httpGet } = require('../http');

async function resolveBtube(embedUrl) {
    const r = await httpGet(embedUrl, { headers: { Referer: 'https://anime-indo.lol/' } });
    if (r.status !== 200) return { error: `embed_http_${r.status}` };

    const og = r.body.match(/<meta\s+property=["']og:video["']\s+content=["']([^"']+)["']/i);
    const src = r.body.match(/<source\s+src=["']([^"']+)["']/i);
    const file = r.body.match(/file\s*:\s*["']([^"']+)["']/i);
    const url = (og && og[1]) || (src && src[1]) || (file && file[1]) || null;

    if (!url) return { error: 'no_direct_url' };
    return { source: 'btube', mp4_url: url, referer: 'https://anime-indo.lol/' };
}

module.exports = { resolveBtube };