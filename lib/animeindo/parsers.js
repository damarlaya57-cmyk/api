'use strict';

const cheerio = require('cheerio');
const { absolutize, slugFromUrl } = require('./fetcher');

function parseLatest(html) {
    const $ = cheerio.load(html);
    const items = [];
    $('.ngiri .list-anime').each((_, el) => {
        const e = $(el);
        const a = e.closest('a');
        const href = a.attr('href') || '';
        if (!href) return;
        const img = e.find('img').first();
        const poster = img.attr('data-original') || img.attr('src') || '';
        const title = e.find('p').first().text().trim();
        const episode = e.find('span.eps').first().text().trim() || null;
        if (!title) return;
        items.push({
            title,
            slug: href.replace(/^\/+|\/+$/g, '').split('/').pop() || null,
            url: absolutize(href),
            poster: absolutize(poster),
            episode,
        });
    });

    const $pag = $('.pag');
    let currentPage = 1, totalPage = 1, nextUrl = null, prevUrl = null;
    const cur = $pag.find('span.cur').first().text().trim();
    if (cur) currentPage = parseInt(cur, 10) || 1;
    $pag.find('a').each((_, a) => {
        const n = parseInt($(a).text().trim(), 10);
        if (!isNaN(n) && n > totalPage) totalPage = n;
    });
    $pag.find('a').each((_, a) => {
        const href = $(a).attr('href') || '';
        const txt = $(a).text().trim();
        if (txt === '»' && href) nextUrl = absolutize(href);
        else {
            const m = href.match(/\/page\/(\d+)\//);
            if (m && parseInt(m[1], 10) === currentPage + 1) nextUrl = absolutize(href);
        }
    });
    $pag.find('a').each((_, a) => {
        const href = $(a).attr('href') || '';
        const txt = $(a).text().trim();
        if (txt === '«' && href) prevUrl = absolutize(href);
        else {
            const m = href.match(/\/page\/(\d+)\//);
            if (m && parseInt(m[1], 10) === currentPage - 1) prevUrl = absolutize(href);
        }
    });

    return {
        items,
        pagination: { current_page: currentPage, total_page: totalPage, has_next: currentPage < totalPage, has_prev: currentPage > 1, next_url: nextUrl, prev_url: prevUrl },
    };
}

function parseSearch(html) {
    const $ = cheerio.load(html);
    const items = [];
    $('table.otable').each((_, el) => {
        const card = $(el);
        const thumbA = card.find('td.vithumb a').first();
        const descTd = card.find('td.videsc').first();
        if (!thumbA.length || !descTd.length) return;
        const href = thumbA.attr('href') || '';
        const title = descTd.find('a').first().text().trim();
        if (!title) return;
        const labels = [];
        descTd.find('span.label').each((__, s) => labels.push($(s).text().trim()));
        const synopsis = descTd.find('p.des').first().text().replace(/\s+/g, ' ').trim() || null;
        items.push({
            title,
            slug: slugFromUrl(href),
            url: absolutize(href),
            poster: absolutize(thumbA.find('img').attr('src')),
            type: labels[0] || null,
            duration: labels[1] || null,
            year: labels[2] || null,
            synopsis,
        });
    });
    return items;
}

function parseDetail(html) {
    const $ = cheerio.load(html);
    const title = $('h1.title, h2.title').first().text().trim() || null;
    const poster = absolutize($('.detail img').first().attr('src'));
    let synopsis = $('.detail p').first().text().replace(/\s+/g, ' ').trim();
    if (!synopsis) synopsis = $('.videsc p').first().text().replace(/\s+/g, ' ').trim();
    const genres = [];
    $('.detail a[href*="/list-genre/"]').each((_, a) => {
        const g = $(a).text().trim();
        if (g) genres.push(g);
    });
    const episodes = [];
    $('.ep a').each((_, a) => {
        const href = $(a).attr('href') || '';
        if (!href) return;
        episodes.push({ label: $(a).text().trim(), url: absolutize(href) });
    });
    return { title, poster, synopsis: synopsis || null, genres: [...new Set(genres)], episodes };
}

function parseStream(html) {
    const $ = cheerio.load(html);
    const title = $('h1.title').first().text().trim() || $('title').first().text().trim() || null;
    const poster = absolutize($('.detail img').first().attr('src'));
    const synopsis = $('.detail p').first().text().replace(/\s+/g, ' ').trim() || null;
    const defaultEmbed = $('#tontonin').attr('src') || null;
    const streams = [];
    $('a.server').each((_, a) => {
        const name = $(a).text().trim() || null;
        const video = $(a).attr('data-video');
        if (name && video) streams.push({ name, embed_url: video });
    });
    const seen = new Set();
    const unique = streams.filter(s => { if (seen.has(s.embed_url)) return false; seen.add(s.embed_url); return true; });
    let download = null;
    $('.nav a').each((_, a) => { if ($(a).text().toLowerCase().includes('download')) download = absolutize($(a).attr('href')); });
    let prev = null;
    $('.nav a').each((_, a) => { if ($(a).text().toLowerCase().includes('prev')) { const h = $(a).attr('href'); if (h) prev = absolutize(h); } });
    let all = null;
    $('.nav a').each((_, a) => { if ($(a).text().toLowerCase().includes('semua episode')) all = absolutize($(a).attr('href')); });
    const animeSlug = all ? slugFromUrl(all) : null;
    return { title, anime_slug: animeSlug, poster, synopsis, default_embed: defaultEmbed, streams: unique, download, prev_episode: prev, all_episodes: all };
}

module.exports = { parseLatest, parseSearch, parseDetail, parseStream };