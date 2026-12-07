'use strict';

const { withHandler } = require('../lib/response');
const { httpGetAH } = require('../lib/animeheaven/fetcher');
const { parseFullSearch } = require('../lib/animeheaven/parsers');

module.exports = withHandler(async (req, res) => {
    const q = req.query.q || 'one piece';
    const url = `/search.php?s=${encodeURIComponent(q)}`;
    const r = await httpGetAH(url);
    const title = (r.body.match(/<title>([^<]+)<\/title>/) || [])[1] || null;
    const parsed = parseFullSearch(r.body);

    res.json({
        q,
        requested_path: url,
        upstream_status: r.status,
        upstream_len: r.body.length,
        upstream_title: title,
        upstream_has_overflow: r.body.includes('Overflow'),
        upstream_has_onepiece: r.body.includes('One Piece'),
        upstream_p1_count: (r.body.match(/<div class='p1'>/g) || []).length,
        parsed_page_title: parsed.page_title,
        parsed_query: parsed.query,
        parsed_total: parsed.total,
        parsed_first: parsed.results[0] || null,
    });
});