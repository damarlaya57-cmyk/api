'use strict';

const { httpGet } = require('../http');

const BASE_URL = 'https://anime-indo.lol';

async function fetchHtml(url, timeout = 20000) {
    const r = await httpGet(url, { timeout, retries: 2 });
    return r.body;
}

function absolutize(href) {
    const h = String(href || '').trim();
    if (!h) return null;
    if (/^https?:\/\//i.test(h)) return h;
    return BASE_URL + '/' + h.replace(/^\/+/, '');
}

function slugFromUrl(href) {
    const m = String(href || '').match(/\/anime\/([^/]+)\//);
    return m ? m[1] : null;
}

function episodeUrl(input) {
    const s = String(input || '').trim();
    if (/^https?:\/\//i.test(s)) return s;
    return `${BASE_URL}/${s.replace(/^\/+|\/+$/g, '')}/`;
}

module.exports = { fetchHtml, absolutize, slugFromUrl, episodeUrl, BASE_URL };