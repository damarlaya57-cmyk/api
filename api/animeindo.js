'use strict';

const { ok, fail, withHandler } = require('../lib/response');
const ai = require('../lib/animeindo');

module.exports = withHandler(async (req, res) => {
    const { cmd, slug, q, page, limit } = req.query;
    if (!cmd) return fail(res, 400, 'cmd required', { hint: ['latest', 'search', 'detail', 'stream'] });

    try {
        if (cmd === 'latest') return ok(res, { data: await ai.latest(parseInt(page, 10) || 1) }, { cache: 120 });
        if (cmd === 'search') {
            if (!q) return fail(res, 400, 'q required');
            return ok(res, { data: await ai.search(q, parseInt(limit, 10) || 0) }, { cache: 120 });
        }
        if (cmd === 'detail') {
            if (!slug) return fail(res, 400, 'slug required');
            return ok(res, { data: await ai.detail(slug) }, { cache: 300 });
        }
        if (cmd === 'stream') {
            if (!slug) return fail(res, 400, 'slug required');
            return ok(res, { data: await ai.resolveEpisodeStream(slug) }, { cache: 300 });
        }
        return fail(res, 400, 'unknown cmd');
    } catch (e) {
        return fail(res, 502, `upstream_error: ${e.message}`);
    }
});