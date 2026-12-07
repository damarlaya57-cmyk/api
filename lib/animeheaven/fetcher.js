'use strict';

const https = require('https');

const HOST = 'animeheaven.me';
const UA = 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const TIMEOUT = 15000;

function httpGetAH(path, headers = {}, cookie = null) {
    return new Promise((resolve, reject) => {
        const reqHeaders = {
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
            'User-Agent': UA,
            'Referer': `https://${HOST}/`,
            ...headers,
        };
        if (cookie) reqHeaders['Cookie'] = cookie;

        const req = https.request({
            hostname: HOST,
            port: 443,
            path,
            method: 'GET',
            headers: reqHeaders,
        }, (res) => {
            const chunks = [];
            res.on('data', (c) => chunks.push(c));
            res.on('end', () => resolve({
                status: res.statusCode,
                headers: res.headers,
                body: Buffer.concat(chunks).toString('utf8'),
            }));
        });
        req.on('error', reject);
        req.setTimeout(TIMEOUT, () => req.destroy(new Error('animeheaven timeout')));
        req.end();
    });
}

module.exports = { httpGetAH, HOST, UA };