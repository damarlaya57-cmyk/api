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
    // normalize relative URL dulu
    let fullUrl = embedUrl;
    if (!/^https?:\/\//i.test(embedUrl)) {
        fullUrl = new URL(embedUrl, 'https://anime-indo.lol').toString();
    }

    const kind = classify(fullUrl);

    if (kind === 'yourupload') {
        return { kind, ...(await resolveYourupload(fullUrl)) };
    }

    if (kind === 'yup') {
        const u = new URL(fullUrl);
        const inner = u.searchParams.get('url');
        if (!inner) return { kind, error: 'no_url_param' };

        // inner juga bisa relatif — normalize
        let innerUrl = inner;
        if (!/^https?:\/\//i.test(inner)) {
            innerUrl = new URL(inner, 'https://anime-indo.lol').toString();
        }

        if (/yourupload\.com/i.test(innerUrl)) {
            return { kind, ...(await resolveYourupload(innerUrl)) };
        }
        return { kind, error: 'unknown_yup_target', target: innerUrl };
    }

    if (kind === 'btube') {
        return { kind, ...(await resolveBtube(fullUrl)) };
    }

    return { kind, error: 'unknown_host' };
}

module.exports = { resolveEmbed, classify };