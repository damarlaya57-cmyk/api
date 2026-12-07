'use strict';

const { resolveYourupload } = require('./yourupload');
const { resolveBtube } = require('./btube');

function classify(url) {
    if (/yourupload\.com\/embed/i.test(url)) return 'yourupload';
    if (/yup\.php/i.test(url)) return 'yup';
    if (/btube|xtwap\.top/i.test(url)) return 'btube';
    return 'unknown';
}

async function resolveEmbed(embedUrl) {
    const kind = classify(embedUrl);
    if (kind === 'yourupload') {
        return { kind, ...(await resolveYourupload(embedUrl)) };
    }
    if (kind === 'yup') {
        const u = new URL(embedUrl, 'https://anime-indo.lol');
        const inner = u.searchParams.get('url');
        if (!inner) return { kind, error: 'no_url_param' };
        if (/yourupload\.com/i.test(inner)) return { kind, ...(await resolveYourupload(inner)) };
        return { kind, error: 'unknown_yup_target', target: inner };
    }
    if (kind === 'btube') {
        return { kind, ...(await resolveBtube(embedUrl)) };
    }
    return { kind, error: 'unknown_host' };
}

module.exports = { resolveEmbed, classify };