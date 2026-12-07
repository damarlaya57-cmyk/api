'use strict';

const { ok, withHandler } = require('../lib/response');

module.exports = withHandler(async (req, res) => {
    return ok(res, {
        status: 'ok',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        sources: ['animeheaven', 'animeindo'],
    }, { cache: 0 });
});