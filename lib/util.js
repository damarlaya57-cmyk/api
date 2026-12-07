'use strict';

function decodeEntities(s) {
    return String(s || '')
        .replace(/&#039;/g, "'")
        .replace(/&#8217;/g, "'")
        .replace(/&#8216;/g, "'")
        .replace(/&#8220;/g, '"')
        .replace(/&#8221;/g, '"')
        .replace(/&#8211;/g, '-')
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&nbsp;/g, ' ')
        .replace(/&hellip;/g, '...')
        .replace(/&raquo;/g, '»')
        .replace(/&laquo;/g, '«');
}

function stripTags(s) {
    return decodeEntities(String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
}

module.exports = { decodeEntities, stripTags };