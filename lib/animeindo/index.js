'use strict';

const { fetchHtml, episodeUrl, BASE_URL } = require('./fetcher');
const parsers = require('./parsers');
const stream = require('./stream');

async function latest(page = 1) {
    const url = page <= 1 ? `${BASE_URL}/` : `${BASE_URL}/page/${page}/`;
    const html = await fetchHtml(url);
    return { ...parsers.parseLatest(html), source_url: url };
}

async function search(q, limit = 0) {
    const slug = String(q || '').trim().toLowerCase().replace(/[^\p{L}\p{N}\s-]+/gu, '').replace(/\s+/g, '-');
    if (!slug) throw new Error('invalid query');
    const url = `${BASE_URL}/search/${slug}/`;
    const html = await fetchHtml(url);
    let items = parsers.parseSearch(html);
    if (limit > 0) items = items.slice(0, limit);
    return { query: q, slug, source_url: url, total: items.length, results: items };
}

async function detail(slug) {
    const clean = String(slug).replace(/[^a-z0-9\-_]/gi, '');
    if (!clean) throw new Error('invalid slug');
    const url = `${BASE_URL}/anime/${clean}/`;
    const html = await fetchHtml(url);
    return { slug: clean, source_url: url, ...parsers.parseDetail(html) };
}

module.exports = {
    latest, search, detail,
    resolveEpisodeStream: stream.resolveEpisodeStream,
};