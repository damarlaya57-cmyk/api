'use strict';

const { decodeEntities, stripTags } = require('../util');

const HOST = 'animeheaven.me';

function absoluteUrl(path) {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `https://${HOST}${path.startsWith('/') ? '' : '/'}${path}`;
}

function extractAnimeId(url) {
    if (!url) return null;
    const m = url.match(/anime\.php\?([a-zA-Z0-9]+)/);
    return m ? m[1] : null;
}

function parseFastSearch(html) {
    const results = [];
    const seen = new Set();
    const re = /<a class='ac' href='([^']+)'>([\s\S]*?)<\/a>/g;
    let m;
    while ((m = re.exec(html)) !== null) {
        const inner = m[2];
        const img = inner.match(/<img class='coverimg' src='([^']+)' alt='([^']*)'/);
        const name = inner.match(/<div class='fastname'>([\s\S]*?)<\/div>/);
        const id = extractAnimeId(m[1]);
        if (!id || seen.has(id)) continue;
        seen.add(id);
        results.push({
            id,
            title: name ? stripTags(name[1]) : (img ? decodeEntities(img[2]) : null),
            url: absoluteUrl(m[1]),
            thumbnail: img ? absoluteUrl(img[1]) : null,
        });
    }
    return results;
}

/**
 * Parse halaman /search.php.
 * Item dibungkus <div class='p1'> di dalam <div class='similarimg'>.
 * Jadi kita split per <div class='p1'>, bukan regex per similarimg.
 */
function parseFullSearch(html) {
    const results = [];
    const seen = new Set();
    const pageTitle = html.match(/<title>([^<]+)<\/title>/);
    const queryMatch = html.match(/<div class='linetitle c'>([\s\S]*?)<\/div>/);

    const parts = html.split("<div class='p1'>");
    for (let i = 1; i < parts.length; i++) {
        const chunk = parts[i];
        const link = chunk.match(/<a href='(anime\.php\?[a-zA-Z0-9]+)'/);
        const img = chunk.match(/<img class='coverimg' src='([^']+)' alt='([^']*)'/);
        const name = chunk.match(/<div class='similarname c'>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/);
        if (!link) continue;
        const id = extractAnimeId(link[1]);
        if (!id || seen.has(id)) continue;
        seen.add(id);
        results.push({
            id,
            title: name ? stripTags(name[1]) : (img ? decodeEntities(img[2]) : null),
            url: absoluteUrl(link[1]),
            thumbnail: img ? absoluteUrl(img[1]) : null,
        });
    }
    return {
        page_title: pageTitle ? decodeEntities(pageTitle[1]) : null,
        query: queryMatch ? stripTags(queryMatch[1]) : null,
        total: results.length,
        results,
    };
}

function parseRelatedShows(html, sectionTitle) {
    const re = new RegExp(`<div class='linetitle c'>${sectionTitle}<\\/div>\\s*<div class='info3 bc1'>([\\s\\S]*?)<\\/div>`, 'i');
    const block = html.match(re);
    if (!block) return [];
    const items = [];
    const seen = new Set();
    const parts = block[1].split("<div class='p1'>");
    for (let i = 1; i < parts.length; i++) {
        const chunk = parts[i];
        const link = chunk.match(/<a href='(anime\.php\?[a-zA-Z0-9]+)'/);
        const img = chunk.match(/<img class='coverimg' src='([^']+)' alt='([^']*)'/);
        const name = chunk.match(/<div class='similarname c'>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/);
        if (!link) continue;
        const id = extractAnimeId(link[1]);
        if (!id || seen.has(id)) continue;
        seen.add(id);
        items.push({
            id,
            title: name ? stripTags(name[1]) : (img ? decodeEntities(img[2]) : null),
            url: absoluteUrl(link[1]),
            thumbnail: img ? absoluteUrl(img[1]) : null,
        });
    }
    return items;
}

function parseAnimeDetail(html) {
    const result = {
        id: null,
        title: null,
        poster: null,
        synopsis: null,
        tags: [],
        episodes_count: null,
        year: null,
        score: null,
        default_key: null,
        max_episode: null,
        episodes: [],
        related_shows: [],
        similar_shows: [],
    };

    const canonical = html.match(/<link rel='canonical' href='([^']+)'/);
    if (canonical) result.id = extractAnimeId(canonical[1]);

    const title = html.match(/<meta property='og:title' content='([^']+)'/);
    if (title) result.title = decodeEntities(title[1]);

    const poster = html.match(/<img class='posterimg' src='([^']+)'/);
    if (poster) result.poster = absoluteUrl(poster[1]);

    const syn = html.match(/<div class='infodes c'>([\s\S]*?)<\/div>/);
    if (syn) result.synopsis = stripTags(syn[1]);

    const tags = html.match(/<div class='infotags c'>Tags:([\s\S]*?)<\/div><div class='infoyear/);
    if (tags) {
        result.tags = [...tags[1].matchAll(/<div class='boxitem bc2 c1'>([^<]+)<\/div>/g)].map(t => stripTags(t[1]));
    }

    const y = html.match(/Episodes:\s*<div class='inline c2'>(\d+)<\/div>\s*Year:\s*<div class='inline c2'>([^<]+)<\/div>\s*Score:\s*<div class='inline c2'>([^<]+)<\/div>/);
    if (y) {
        result.episodes_count = parseInt(y[1], 10);
        result.year = y[2].trim();
        result.score = y[3].trim();
    }

    const dfkey = html.match(/var dfkey="([a-f0-9]+)"/);
    if (dfkey) result.default_key = dfkey[1];

    const maxep = html.match(/var maxep=(\d+)/);
    if (maxep) result.max_episode = parseInt(maxep[1], 10);

    const epRe = /id\s*=\s*"([a-f0-9]{32})"[\s\S]*?>(\d+(?:\.\d+)?)<\/div>/g;
    const seen = new Set();
    let em;
    while ((em = epRe.exec(html)) !== null) {
        const token = em[1];
        const num = parseFloat(em[2]);
        if (seen.has(token) || !num) continue;
        seen.add(token);
        result.episodes.push({ episode: num, token });
    }
    result.episodes.sort((a, b) => b.episode - a.episode);

    result.related_shows = parseRelatedShows(html, 'Related Shows');
    result.similar_shows = parseRelatedShows(html, 'Similar Shows');
    return result;
}

function parseGate(html, expectedToken = null) {
    const sourceMatches = [...html.matchAll(/<source\s+src='([^']+)'/g)];
    const sources = sourceMatches.map(m => m[1]);

    // pilih source yang token-nya cocok dulu (bukan preview)
    let videoUrl = null;
    if (expectedToken) {
        videoUrl =
            sources.find(s => s.includes(expectedToken) && !/&(?:error2?|d)\b/.test(s)) ||
            sources.find(s => s.includes(expectedToken));
    }
    if (!videoUrl) {
        videoUrl = sources.find(s => /\/video\.mp4\?/.test(s) && !/&(?:error2?|d)\b/.test(s)) || sources[0] || null;
    }

    const animeMatch = html.match(/<a href='anime\.php\?([^']+)' class='c2 ac2'>([^<]+)<\/a>\s*Episode\s*(\d+(?:\.\d+)?)/);
    let anime_id = null, anime_title = null, episode = null;
    if (animeMatch) {
        anime_id = animeMatch[1];
        anime_title = decodeEntities(animeMatch[2]);
        episode = parseFloat(animeMatch[3]);
    }

    const share = html.match(/id='shrt'[^>]*value='([^']+)'/);
    const share_url = share ? share[1] : null;

    const dl = html.match(/<a href='([^']+)'><div class='boxitem bc2 c1 mar0' onclick='dwn\(\)'>Download Episode/);
    const download_url = dl ? dl[1] : null;

    return { anime_id, anime_title, episode, video_url: videoUrl, all_sources: sources, download_url, share_url };
}

function parseHome(html) {
    const result = { page_title: null, banner: [], schedule: [], popular: [] };
    const t = html.match(/<title>([^<]+)<\/title>/);
    if (t) result.page_title = decodeEntities(t[1]);

    const banner = html.match(/<div id='slide'[^>]*>([\s\S]*?)<\/div><\/div>/);
    if (banner) {
        for (const l of banner[1].matchAll(/<a href='(anime\.php\?([a-zA-Z0-9]+))'><img class='bannerimg' src='(image\.php\?([a-zA-Z0-9]+))' alt='([^']*)'/g)) {
            result.banner.push({ id: l[2], title: decodeEntities(l[5]), url: absoluteUrl(l[1]), thumbnail: absoluteUrl(l[3]) });
        }
    }

    const chartRe = /<div class='chart bc1'>([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>\s*<\/div>/g;
    const seenChart = new Set();
    let cm;
    while ((cm = chartRe.exec(html)) !== null) {
        const block = cm[1];
        const link = block.match(/<a href='(anime\.php\?([a-zA-Z0-9]+))'/);
        const img = block.match(/<img class='coverimg' src='(image\.php\?([a-zA-Z0-9]+))' alt='([^']*)'/);
        const title = block.match(/<div class='charttitle c'><a[^>]*>([\s\S]*?)<\/a><\/div>/);
        const jp = block.match(/<div class='charttitlejp c'>([\s\S]*?)<\/div>/);
        const ep = block.match(/<div class='chartep c2'>(\d+)<\/div>/);
        const timer = block.match(/<div class='charttimer c2'>([^<]+)<\/div>/);
        if (!link || !img) continue;
        const id = link[2];
        if (seenChart.has(id)) continue;
        seenChart.add(id);
        result.schedule.push({
            id,
            title: title ? stripTags(title[1]) : decodeEntities(img[3]),
            title_jp: jp ? stripTags(jp[1]) : null,
            url: absoluteUrl(link[1]),
            thumbnail: absoluteUrl(img[1]),
            latest_episode: ep ? parseInt(ep[1], 10) : null,
            status: timer ? stripTags(timer[1]) : null,
        });
    }

    const popBlock = html.match(/<div class='popularbox bc1'>([\s\S]*?)<\/div>\s*<\/div>/);
    if (popBlock) {
        for (const it of popBlock[1].matchAll(/<div class='popularbox2'><a href='(anime\.php\?([a-zA-Z0-9]+))'><img class='coverimg popularimg' src='(image\.php\?([a-zA-Z0-9]+))' alt='([^']*)'/g)) {
            result.popular.push({ id: it[2], title: decodeEntities(it[5]), url: absoluteUrl(it[1]), thumbnail: absoluteUrl(it[3]) });
        }
    }
    return result;
}

function parseNew(html) {
    const result = { page_title: null, banner: [], new_episodes: [], popular: [] };
    const t = html.match(/<title>([^<]+)<\/title>/);
    if (t) result.page_title = decodeEntities(t[1]);

    const banner = html.match(/<div id='slide'[^>]*>([\s\S]*?)<\/div><\/div>/);
    if (banner) {
        for (const l of banner[1].matchAll(/<a href='anime\.php\?([a-zA-Z0-9]+)'><img class='bannerimg' src='image\.php\?([a-zA-Z0-9]+)' alt='([^']*)'/g)) {
            result.banner.push({ id: l[1], title: decodeEntities(l[3]), url: absoluteUrl(`anime.php?${l[1]}`), thumbnail: absoluteUrl(`image.php?${l[2]}`) });
        }
    }

    const chartRe = /<div class='chart bc1'>\s*<div class='chartimg'><a href='anime\.php\?([a-zA-Z0-9]+)'><img class='coverimg' src='image\.php\?([a-zA-Z0-9]+)' alt='([^']*)'[\s\S]*?<div class='chartepm bc2 c1[^']*'>([^<]+)<\/div><\/a>[\s\S]*?<div class='chartep c2'>([^<]+)<\/div><div class='chartinfo'>\s*<div class='charttitle c'><a[^>]*>([\s\S]*?)<\/a><\/div>\s*<div class='charttitlejp c'>([\s\S]*?)<\/div>\s*<div class='charttimer c2'>([^<]+)<\/div>/g;

    const seen = new Set();
    let m;
    while ((m = chartRe.exec(html)) !== null) {
        const id = m[1];
        if (seen.has(id)) continue;
        seen.add(id);
        const epStr = m[5].trim();
        const num = epStr.match(/^(\d+(?:\.\d+)?)/);
        result.new_episodes.push({
            id,
            title: stripTags(m[6]) || decodeEntities(m[3]),
            title_jp: stripTags(m[7]) || null,
            url: absoluteUrl(`anime.php?${id}`),
            thumbnail: absoluteUrl(`image.php?${m[2]}`),
            latest_episode: epStr,
            latest_episode_number: num ? parseFloat(num[1]) : null,
            is_raw: /raw/i.test(m[4]),
            released: stripTags(m[8]) || null,
        });
    }

    for (const p of html.matchAll(/<div class='popularbox2'><a href='anime\.php\?([a-zA-Z0-9]+)'><img class='coverimg popularimg' src='image\.php\?([a-zA-Z0-9]+)' alt='([^']*)'/g)) {
        result.popular.push({ id: p[1], title: decodeEntities(p[3]), url: absoluteUrl(`anime.php?${p[1]}`), thumbnail: absoluteUrl(`image.php?${p[2]}`) });
    }
    return result;
}

function parsePopular(html) {
    const result = { page_title: null, banner: [], popular_today: [] };
    const t = html.match(/<title>([^<]+)<\/title>/);
    if (t) result.page_title = decodeEntities(t[1]);

    const banner = html.match(/<div id='slide'[^>]*>([\s\S]*?)<\/div><\/div>/);
    if (banner) {
        for (const l of banner[1].matchAll(/<a href='anime\.php\?([a-zA-Z0-9]+)'><img class='bannerimg' src='image\.php\?([a-zA-Z0-9]+)' alt='([^']*)'/g)) {
            result.banner.push({ id: l[1], title: decodeEntities(l[3]), url: absoluteUrl(`anime.php?${l[1]}`), thumbnail: absoluteUrl(`image.php?${l[2]}`) });
        }
    }

    const chartRe = /<div class='chart bc1'>\s*<div class='chartimg'><a href='anime\.php\?([a-zA-Z0-9]+)'><img class='coverimg' src='image\.php\?([a-zA-Z0-9]+)' alt='([^']*)'[\s\S]*?<div class='chartepm bc2 c1[^']*'>([^<]+)<\/div><\/a>[\s\S]*?<div class='chartep c2'>([^<]+)<\/div><div class='chartinfo'>\s*<div class='charttitle c'><a[^>]*>([\s\S]*?)<\/a><\/div>\s*<div class='charttitlejp c'>([\s\S]*?)<\/div>\s*<div class='charttimer c2'>\s*<div class='popi bc[23] c1'><img src='(arrow[a-z]\.svg)'[^>]*><\/div>\s*<div class='popi popt c'>([^<]+)<\/div>\s*<\/div>/g;

    const seen = new Set();
    let m;
    while ((m = chartRe.exec(html)) !== null) {
        const id = m[1];
        if (seen.has(id)) continue;
        seen.add(id);
        const rank = parseInt(m[5].trim(), 10);
        const arrow = m[8];
        const trend = arrow === 'arrowu.svg' ? 'up' : arrow === 'arrowd.svg' ? 'down' : arrow === 'arrowb.svg' ? 'same' : 'unknown';
        const changeStr = m[9].trim();
        result.popular_today.push({
            rank: Number.isNaN(rank) ? null : rank,
            id,
            title: stripTags(m[6]) || decodeEntities(m[3]),
            title_jp: stripTags(m[7]) || null,
            url: absoluteUrl(`anime.php?${id}`),
            thumbnail: absoluteUrl(`image.php?${m[2]}`),
            trend,
            change: changeStr,
            change_value: changeStr === '+∞' || changeStr === '∞' ? 'infinity' : parseInt(changeStr, 10),
        });
    }
    return result;
}

module.exports = {
    parseFastSearch, parseFullSearch, parseAnimeDetail, parseGate,
    parseHome, parseNew, parsePopular,
};