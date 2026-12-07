'use strict';

const { fetchHtml, episodeUrl } = require('./fetcher');
const { parseStream } = require('./parsers');
const { resolveEmbed } = require('../resolve');

async function resolveEpisodeStream(input) {
    const url = episodeUrl(input);
    const html = await fetchHtml(url);
    const parsed = parseStream(html);

    const resolved = [];
    for (const s of parsed.streams) {
        const embedUrl = s.embed_url.startsWith('http') ? s.embed_url : 'https://anime-indo.lol' + s.embed_url;
        try {
            const r = await resolveEmbed(embedUrl);
            resolved.push({ name: s.name, embed_url: s.embed_url, ...r });
        } catch (e) {
            resolved.push({ name: s.name, embed_url: s.embed_url, error: e.message });
        }
    }

    return { ...parsed, source_url: url, resolved };
}

module.exports = { resolveEpisodeStream };