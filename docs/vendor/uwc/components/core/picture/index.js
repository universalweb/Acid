/*
 * picture — a picture of any element as a person sees it: its box, shadow
 * roots, slotted content and pseudo-elements, as a PNG (or another image
 * type). The page's own renderer draws the picture from a copy held in an SVG
 * image, so it needs no library and asks no permission. Standalone: any
 * page, component or agent imports it; a component's el.ai.picture() calls it.
 * ── USAGE ────────────────────────────────────────────────────────────
 *   const shot = await takePicture(element, { padding: 16 });
 *   if (shot.ok) downloadBlob(shot.blob, 'button.png');
 *   await takePicture(element, { as: 'dataUrl' }); // adds url, for an agent
 * ── OPTIONS ──────────────────────────────────────────────────────────
 *   padding     CSS pixels of room around the element (0)
 *   background  'transparent' (default), 'page' (the colour behind it), or any CSS colour
 *   scale       device pixels per CSS pixel (the screen's, at most 4)
 *   mediaType   'image/png' (default), 'image/jpeg' or 'image/webp'
 *   quality     0 to 1, for jpeg and webp
 *   as          'dataUrl' adds the picture as a data URL
 * ── RESULT ───────────────────────────────────────────────────────────
 *   { ok: true, blob, width, height, scale, mediaType, skipped, url? }
 *   { ok: false, error, message }  error: no-element, no-box, decode, unreadable
 * A source the page may not read (a cross-origin image, canvas or video
 * without CORS) is left out and its url listed in skipped. Scrolled content
 * shows from its start.
 * ─────────────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-24
 */
import { flatParent } from '../dom/flatTree.js';
import { isElement, isFiniteNumber, isString } from '../utilities.js';
import { PictureCopy } from './copy.js';
import { blobToDataUrl } from './inline.js';
const SVG_NS = 'http://www.w3.org/2000/svg';
const TRANSPARENT = 'transparent';
const MAX_SCALE = 4;
// A canvas past about 32 million pixels fails in some browsers, so a large picture takes a lower scale.
const MAX_PIXELS = 33554432;
function failure(error, message) {
	return {
		ok: false,
		error,
		message,
	};
}
// Whether a computed colour lets what is behind it show through entirely.
function isSeeThrough(color) {
	if (color === '' || color === TRANSPARENT) {
		return true;
	}
	const slashIndex = color.lastIndexOf('/');
	if (slashIndex >= 0) {
		return parseFloat(color.slice(slashIndex + 1)) === 0;
	}
	if (color.startsWith('rgba(') || color.startsWith('hsla(')) {
		const parts = color.slice(color.indexOf('(') + 1, -1).split(',');
		return parts.length === 4 && parseFloat(parts[3]) === 0;
	}
	return false;
}
/**
 * The colour the picture is laid on.
 * @param {Element} target - The element.
 * @param {string} [asked] - 'transparent', 'page' or a CSS colour.
 * @returns {string} A CSS colour, or 'transparent'.
 */
function groundOf(target, asked) {
	if (!isString(asked) || asked === '' || asked === TRANSPARENT) {
		return TRANSPARENT;
	}
	if (asked !== 'page') {
		return asked;
	}
	let current = flatParent(target);
	while (current) {
		if (isElement(current)) {
			const color = getComputedStyle(current).backgroundColor;
			if (!isSeeThrough(color)) {
				return color;
			}
		}
		current = flatParent(current);
	}
	return 'Canvas';
}
// The element's own box, before any transform: its layout size, else its painted rect.
function boxOf(target) {
	const rect = target.getBoundingClientRect();
	let width = rect.width;
	let height = rect.height;
	if (isFiniteNumber(target.offsetWidth) && target.offsetWidth > 0) {
		width = target.offsetWidth;
		height = target.offsetHeight;
	}
	return {
		width,
		height,
	};
}
function scaleFor(width, height, asked) {
	let scale = globalThis.devicePixelRatio || 1;
	if (isFiniteNumber(asked) && asked > 0) {
		scale = asked;
	}
	return Math.min(scale, MAX_SCALE, Math.sqrt(MAX_PIXELS / (width * height)));
}
/**
 * Draw the copy: an SVG image holding it, decoded, then drawn on a canvas
 * at the picture's scale over its ground.
 * @param {string} markup - The copy's XHTML.
 * @param {number} width - CSS pixels.
 * @param {number} height - CSS pixels.
 * @param {object} options - The picture's options.
 * @param {string} ground - The colour under it, or 'transparent'.
 * @returns {Promise<object>} The picture or a failure.
 */
async function drawPicture(markup, width, height, options, ground) {
	const svgText = `<svg xmlns="${SVG_NS}" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><foreignObject x="0" y="0" width="${width}" height="${height}">${markup}</foreignObject></svg>`;
	const image = new Image();
	image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;
	try {
		await image.decode();
	} catch {
		// The page's renderer could not draw the copy; the caller gets the reason as a result.
		return failure('decode', 'The copy of the element could not be drawn as an image.');
	}
	const scale = scaleFor(width, height, options.scale);
	const canvas = new OffscreenCanvas(Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale)));
	const context = canvas.getContext('2d');
	if (ground !== TRANSPARENT) {
		context.fillStyle = ground;
		context.fillRect(0, 0, canvas.width, canvas.height);
	}
	context.drawImage(image, 0, 0, canvas.width, canvas.height);
	// Blob options use the DOM's own key name; a property write keeps the eslint ban on a type key in a literal.
	const blobOptions = {};
	blobOptions.type = isString(options.mediaType) && options.mediaType !== '' ? options.mediaType : 'image/png';
	if (isFiniteNumber(options.quality)) {
		blobOptions.quality = options.quality;
	}
	let blob = null;
	try {
		blob = await canvas.convertToBlob(blobOptions);
	} catch {
		// A canvas that drew something the page may not read back cannot be saved.
		return failure('unreadable', 'The picture holds something the page may not read back.');
	}
	return {
		ok: true,
		blob,
		width,
		height,
		scale,
		mediaType: blob.type,
	};
}
/**
 * A picture of an element as it shows now.
 * @param {Element} target - The element.
 * @param {object} [options] - padding, background, scale, mediaType, quality, as (see the head).
 * @returns {Promise<object>} { ok: true, blob, width, height, scale, mediaType, skipped, url? } or { ok: false, error, message }.
 */
export async function takePicture(target, options = {}) {
	if (!isElement(target) || !target.isConnected) {
		return failure('no-element', 'takePicture needs an element on the page.');
	}
	const box = boxOf(target);
	if (box.width <= 0 || box.height <= 0) {
		return failure('no-box', 'The element has no box to take a picture of.');
	}
	const padding = isFiniteNumber(options.padding) && options.padding > 0 ? options.padding : 0;
	const width = Math.ceil(box.width + (padding * 2));
	const height = Math.ceil(box.height + (padding * 2));
	const copy = new PictureCopy(target);
	const markup = await copy.markup(width, height, padding);
	const shot = await drawPicture(markup, width, height, options, groundOf(target, options.background));
	if (shot.ok !== true) {
		return shot;
	}
	shot.skipped = copy.skipped;
	if (options.as === 'dataUrl') {
		shot.url = await blobToDataUrl(shot.blob);
	}
	return shot;
}
