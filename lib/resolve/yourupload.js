'use strict';

const { httpGet, httpHead } = require('../http');

async function resolveYourupload(embedUrl) {
    const page = await httpGet(embedUrl, { headers: { Referer: 'https://anime-indo.lol/' } });
    if (page.status !== 200) return { error: `embed_http_${page.status}` };

    const m = page.body.match(/<meta\s+property=["']og:video["']\s+content=["']([^"']+)["']/i)
        || page.body.match(/<meta\s+content=["']([^"']+)["']\s+property=["']og:video["']/i);
    if (!m) return { error: 'no_og_video' };

    const playUrl = m[1];
    const head = await httpHead(playUrl, { headers: { Referer: 'https://www.yourupload.com/' } });
    let finalUrl = playUrl;
    const referer = 'https://www.yourupload.com/';

    if (head.status >= 300 && head.status < 400 && head.headers.location) {
        finalUrl = head.headers.location;
    } else if (head.status !== 200) {
        return { error: `play_http_${head.status}`, play_url: playUrl };
    }

    const verify = await httpHead(finalUrl, { headers: { Referer: referer } });
    return {
        source: 'yourupload',
        play_url: playUrl,
        mp4_url: finalUrl,
        referer,
        content_type: verify.headers['content-type'] || null,
        content_length: verify.headers['content-length'] ? parseInt(verify.headers['content-length'], 10) : null,
        size_mb: verify.headers['content-length'] ? +(parseInt(verify.headers['content-length'], 10) / 1024 / 1024).toFixed(1) : null,
        accept_ranges: verify.headers['accept-ranges'] || null,
        verified: verify.status === 200 && /video\/|octet-stream/i.test(verify.headers['content-type'] || ''),
        status: verify.status,
    };
}

module.exports = { resolveYourupload };