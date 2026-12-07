'use strict';

const { ok, fail, withHandler } = require('../lib/response');
const ah = require('../lib/animeheaven');

const CACHE = { stream: 300, home: 120, latest: 60, popular: 60, search: 120, anime: 300 };

module.exports = withHandler(async (req, res) => {
    const { cmd, id, ep, q } = req.query;

    if (!cmd) return fail(res, 400, 'cmd required', { hint: ['home', 'latest', 'popular', 'search', 'fastsearch', 'anime', 'stream'] });

    try {
        if (cmd === 'home') return ok(res, { data: await ah.home() }, { cache: CACHE.home });
        if (cmd === 'latest') return ok(res, { data: await ah.latest() }, { cache: CACHE.latest });
        if (cmd === 'popular') return ok(res, { data: await ah.popular() }, { cache: CACHE.popular });

        if (cmd === 'search') {
            if (!q) return fail(res, 400, 'q required');
            return ok(res, { data: await ah.search(q) }, { cache: CACHE.search });
        }
        if (cmd === 'fastsearch') {
            if (!q) return fail(res, 400, 'q required');
            return ok(res, { data: await ah.fastSearch(q) }, { cache: CACHE.search });
        }
        if (cmd === 'anime') {
            if (!id) return fail(res, 400, 'id required');
            return ok(res, { data: await ah.animeDetail(id) }, { cache: CACHE.anime });
        }
        if (cmd === 'stream') {
            if (!id || !ep) return fail(res, 400, 'id & ep required');
            return ok(res, { data: await ah.streamEpisode(id, ep) }, { cache: CACHE.stream });
        }
        return fail(res, 400, 'unknown cmd');
    } catch (e) {
        return fail(res, 502, `upstream_error: ${e.message}`);
    }
});