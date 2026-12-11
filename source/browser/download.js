/**
 * Triggers a browser download for a Blob or string content.
 *
 * @function download
 * @category browser
 * @ignoreTest
 * @type {Function}
 * @param {Blob|String} source - Blob or string contents to download.
 * @param {String} filename - Suggested filename.
 * @param {String} [mime='application/octet-stream'] - MIME type when source is a string.
 * @returns {undefined}
 *
 * @example
 * import { download } from 'Acid';
 * download('hello world', 'hello.txt', 'text/plain');
 */
export function download(source, filename, mime = 'application/octet-stream') {
	const blob = source instanceof Blob ? source : new Blob([source], {
		/* eslint-disable-next-line no-restricted-syntax -- native Blob option */
		type: mime,
	});
	const url = URL.createObjectURL(blob);
	const link = document.createElement('a');
	link.href = url;
	link.download = filename;
	document.body.appendChild(link);
	link.click();
	link.remove();
	// Revoking in the same task as click() can cancel the download in some browsers.
	setTimeout(URL.revokeObjectURL, 0, url);
}
