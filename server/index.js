/*
	index.js
	Author: Thomas Marchi
	Date: 2026-12-07
	Demo server for docs/ on node:http. Serves static files only, binds to localhost,
	and refuses any request path that resolves outside docs/.
*/
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
const DOCS_ROOT = path.resolve(import.meta.dirname, '../docs');
const DEFAULT_HOST = '127.0.0.1';
const DEFAULT_PORT = 8890;
const CONTENT_TYPES = new Map([
	['.css', 'text/css; charset=utf-8'],
	['.html', 'text/html; charset=utf-8'],
	['.ico', 'image/x-icon'],
	['.js', 'text/javascript; charset=utf-8'],
	['.json', 'application/json; charset=utf-8'],
	['.map', 'application/json; charset=utf-8'],
	['.png', 'image/png'],
	['.svg', 'image/svg+xml'],
	['.txt', 'text/plain; charset=utf-8'],
	['.woff2', 'font/woff2'],
]);
const BASE_HEADERS = Object.freeze({
	'Cache-Control': 'no-store',
	'X-Content-Type-Options': 'nosniff',
});
function returnNull() {
	return null;
}
function statOrNull(filePath) {
	return stat(filePath).catch(returnNull);
}
function decodePathname(requestUrl) {
	const { pathname } = new URL(requestUrl, 'http://localhost');
	try {
		return decodeURIComponent(pathname);
	} catch {
		/* A malformed percent-escape cannot name a file; the caller answers 400. */
		return null;
	}
}
function resolveInsideDocs(pathname) {
	const resolved = path.resolve(DOCS_ROOT, `.${pathname}`);
	if (resolved === DOCS_ROOT || resolved.startsWith(`${DOCS_ROOT}${path.sep}`)) {
		return resolved;
	}
	return null;
}
function sendStatus(response, statusCode, message, extraHeaders) {
	response.writeHead(statusCode, {
		...BASE_HEADERS,
		'Content-Type': 'text/plain; charset=utf-8',
		...extraHeaders,
	});
	response.end(message);
}
async function sendFile(request, response, filePath) {
	const body = await readFile(filePath);
	response.writeHead(200, {
		...BASE_HEADERS,
		'Content-Type': CONTENT_TYPES.get(path.extname(filePath).toLowerCase()) ?? 'application/octet-stream',
		'Content-Length': body.length,
	});
	if (request.method === 'HEAD') {
		response.end();
	} else {
		response.end(body);
	}
}
async function handleRequest(request, response) {
	if (request.method !== 'GET' && request.method !== 'HEAD') {
		sendStatus(response, 405, 'Method Not Allowed', {
			Allow: 'GET, HEAD',
		});
		return;
	}
	const pathname = decodePathname(request.url);
	if (pathname === null || pathname.includes('\0')) {
		sendStatus(response, 400, 'Bad Request');
		return;
	}
	const resolved = resolveInsideDocs(pathname);
	const resolvedStat = resolved ? await statOrNull(resolved) : null;
	if (resolvedStat?.isFile()) {
		await sendFile(request, response, resolved);
		return;
	}
	if (resolvedStat?.isDirectory()) {
		if (pathname.endsWith('/')) {
			const indexPath = path.join(resolved, 'index.html');
			const indexStat = await statOrNull(indexPath);
			if (indexStat?.isFile()) {
				await sendFile(request, response, indexPath);
				return;
			}
		} else {
			/* Relative URLs inside the directory's index resolve against the trailing slash. */
			sendStatus(response, 301, 'Moved Permanently', {
				Location: `${pathname}/`,
			});
			return;
		}
	}
	sendStatus(response, 404, 'Not Found');
}
function failRequest(response, error) {
	console.error(`[server] ${error.message}`);
	if (response.headersSent) {
		response.destroy();
	} else {
		sendStatus(response, 500, 'Internal Server Error');
	}
}
function onRequest(request, response) {
	handleRequest(request, response).catch((error) => {
		return failRequest(response, error);
	});
}
function logListening() {
	const address = this.address();
	console.log(`Serving docs/ at http://${address.address}:${address.port}/`);
}
/**
 * Starts the docs demo server.
 *
 * @function startServer
 * @param {Object} [options] - Listen options.
 * @param {String} [options.host='127.0.0.1'] - Interface to bind; localhost by default.
 * @param {Number} [options.port=8890] - Port; the PORT environment variable overrides the default.
 * @returns {import('node:http').Server} - The listening server.
 */
export function startServer(options = {}) {
	const {
		host = DEFAULT_HOST,
		port = Number(process.env.PORT) || DEFAULT_PORT,
	} = options;
	const server = createServer(onRequest);
	server.listen(port, host, logListening);
	return server;
}
if (import.meta.main) {
	startServer();
}
