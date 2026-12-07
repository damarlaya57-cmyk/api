'use strict';

const { httpGetAH } = require('./fetcher');
const { parseAnimeDetail, parseGate } = require('./parsers');
const { HOST } = require('./fetcher');

async function animeDetail(animeId) {
    const r = await httpGetAH(`/anime.php?${animeId}`);
    if (r.status !== 200) throw new Error(`anime.php HTTP ${r.status}`);
    return parseAnimeDetail(r.body);
}

async function streamEpisode(animeId, episodeNumber) {
    const detail = await animeDetail(animeId);
    if (!detail.episodes.length) throw new Error('episode list empty');

    let ep = detail.episodes.find(e => e.episode === Number(episodeNumber));
    if (!ep) ep = detail.episodes.find(e => e.episode === detail.max_episode) || detail.episodes[0];

    const cookie = `key=${ep.token}`;
    const gate = await httpGetAH('/gate.php', { Referer: `https://${HOST}/anime.php?${animeId}` }, cookie);
    if (gate.status !== 200) throw new Error(`gate.php HTTP ${gate.status}`);

    const parsed = parseGate(gate.body, ep.token);
    return {
        anime_id: animeId,
        anime_title: detail.title,
        episode: ep.episode,
        token: ep.token,
        ...parsed,
    };
}

module.exports = { animeDetail, streamEpisode };