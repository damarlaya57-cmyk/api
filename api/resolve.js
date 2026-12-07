'use strict';

const { ok, fail, withHandler } = require('../lib/response');
const { resolveEmbed } = require('../lib/resolve');

module.exports = withHandler(async (req, res) => {
    const { url } = req.query;
    if (!url) return fail(res, 400, 'url required');
    try {
        const r = await resolveEmbed(url);
        if (r.error) return fail(res, 422, r.error, r);
        return ok(res, { data: r }, { cache: 300 });
    } catch (e) {
        return fail(res, 502, `resolve_error: ${e.message}`);
    }
});