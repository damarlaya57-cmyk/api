'use strict';

const axios = require('axios');

const DEFAULT_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

async function httpGet(url, { headers = {}, timeout = 20000, retries = 2, retryDelay = 500 } = {}) {
    const opts = {
        timeout,
        responseType: 'text',
        maxRedirects: 5,
        decompress: true,
        headers: {
            'User-Agent': DEFAULT_UA,
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
            ...headers,
        },
        validateStatus: (s) => s >= 200 && s < 400,
    };

    let lastErr;
    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            const res = await axios.get(url, opts);
            return { status: res.status, body: typeof res.data === 'string' ? res.data : String(res.data), headers: res.headers };
        } catch (e) {
            lastErr = e;
            if (attempt < retries) await new Promise(r => setTimeout(r, retryDelay * (attempt + 1)));
        }
    }
    throw lastErr;
}

async function httpHead(url, { headers = {}, timeout = 15000 } = {}) {
    const res = await axios.head(url, {
        timeout,
        maxRedirects: 0,
        validateStatus: () => true,
        headers: { 'User-Agent': DEFAULT_UA, ...headers },
    });
    return { status: res.status, headers: res.headers };
}

module.exports = { httpGet, httpHead, DEFAULT_UA };