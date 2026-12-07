'use strict';

const { httpGetAH } = require('./fetcher');
const parsers = require('./parsers');
const stream = require('./stream');

async function home() {
    const r = await httpGetAH('/');
    if (r.status !== 200) throw new Error(`HTTP ${r.status}`);
    return parsers.parseHome(r.body);
}

async function latest() {
    const r = await httpGetAH('/new.php');
    if (r.status !== 200) throw new Error(`HTTP ${r.status}`);
    return parsers.parseNew(r.body);
}

async function popular() {
    const r = await httpGetAH('/popular.php');
    if (r.status !== 200) throw new Error(`HTTP ${r.status}`);
    return parsers.parsePopular(r.body);
}

async function fastSearch(q) {
    const r = await httpGetAH(`/fastsearch.php?xhr=1&s=${encodeURIComponent(q)}`, {
        'X-Requested-With': 'XMLHttpRequest',
        'Accept': 'text/html, */*; q=0.01',
    });
    if (r.status !== 200) throw new Error(`HTTP ${r.status}`);
    const results = parsers.parseFastSearch(r.body);
    return { query: q, total: results.length, results };
}

async function search(q) {
    const r = await httpGetAH(`/search.php?s=${encodeURIComponent(q)}`);
    if (r.status !== 200) throw new Error(`HTTP ${r.status}`);
    return parsers.parseFullSearch(r.body);
}

module.exports = {
    home, latest, popular, fastSearch, search,
    animeDetail: stream.animeDetail,
    streamEpisode: stream.streamEpisode,
};