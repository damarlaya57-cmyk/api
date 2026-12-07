'use strict';

function cors(res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function ok(res, data, { cache = 60 } = {}) {
    cors(res);
    res.setHeader('Cache-Control', `s-maxage=${cache}, stale-while-revalidate=300`);
    res.status(200).json({ success: true, ...data });
}

function fail(res, status, message, extra = {}) {
    cors(res);
    res.setHeader('Cache-Control', 'no-store');
    res.status(status).json({ success: false, error: message, ...extra });
}

function withHandler(fn) {
    return async (req, res) => {
        if (req.method === 'OPTIONS') {
            cors(res);
            return res.status(204).end();
        }
        try {
            await fn(req, res);
        } catch (e) {
            const status = e.status || 500;
            console.error('[handler]', e.message);
            fail(res, status, e.message || 'internal_error');
        }
    };
}

module.exports = { ok, fail, withHandler, cors };