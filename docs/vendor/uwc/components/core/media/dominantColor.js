/*
 * dominantColor — the colour most of a picture is made of. The picture is
 * drawn small, its pixels are counted in coarse colour bins, and the average
 * of the fullest bin is the answer, so a cover on a yellow ground reads as
 * that yellow. A picture the page may not read (another origin that does not
 * allow it), or one that will not load, has no colour: the caller keeps its
 * own ground. Answers are cached per address. Members: ui-audio-player (the
 * band behind its cover takes the cover's colour until a banner is given).
 */
import { isString } from '../utilities.js';
import { decodePicture } from './decodePicture.js';
// The picture is read at this many pixels a side. A thousand pixels decide a colour as well as a million.
const SAMPLE_EDGE = 32;
// Each channel keeps its top three bits: eight steps a channel, 512 bins.
const BIN_SHIFT = 5;
const BIN_COUNT = 512;
// A pixel less than half opaque is not part of the picture's colour.
const ALPHA_FLOOR = 128;
const CACHE_LIMIT = 64;
const cache = new Map();
/**
 * The colour most of a run of pixels is made of.
 * @param {Uint8ClampedArray|number[]} pixels - RGBA bytes, four per pixel.
 * @returns {string} The fullest bin's average as `rgb(r g b)`, or '' when no pixel is opaque enough to count.
 */
export function dominantColorOf(pixels) {
	const counts = new Uint32Array(BIN_COUNT);
	const sums = new Uint32Array(BIN_COUNT * 3);
	const byteCount = pixels.length;
	let fullest = -1;
	let fullestCount = 0;
	for (let offset = 0; offset + 3 < byteCount; offset += 4) {
		if (pixels[offset + 3] >= ALPHA_FLOOR) {
			const red = pixels[offset];
			const green = pixels[offset + 1];
			const blue = pixels[offset + 2];
			const bin = ((red >> BIN_SHIFT) << 6) | ((green >> BIN_SHIFT) << 3) | (blue >> BIN_SHIFT);
			const count = counts[bin] + 1;
			counts[bin] = count;
			sums[bin * 3] += red;
			sums[(bin * 3) + 1] += green;
			sums[(bin * 3) + 2] += blue;
			if (count > fullestCount) {
				fullestCount = count;
				fullest = bin;
			}
		}
	}
	if (fullest < 0) {
		return '';
	}
	const averageRed = Math.round(sums[fullest * 3] / fullestCount);
	const averageGreen = Math.round(sums[(fullest * 3) + 1] / fullestCount);
	const averageBlue = Math.round(sums[(fullest * 3) + 2] / fullestCount);
	return `rgb(${averageRed} ${averageGreen} ${averageBlue})`;
}
/*
 * The picture is fetched for reading (crossOrigin anonymous), so a picture
 * from another origin that allows it can be read, and one that does not
 * fails to load here instead of leaving an unreadable canvas.
 */
async function sampleColor(src) {
	const OffscreenCanvasClass = globalThis.OffscreenCanvas;
	const ImageClass = globalThis.Image;
	if (!OffscreenCanvasClass || !ImageClass) {
		return '';
	}
	const picture = new ImageClass();
	picture.crossOrigin = 'anonymous';
	picture.decoding = 'async';
	picture.src = src;
	if (!(await decodePicture(picture))) {
		return '';
	}
	const canvas = new OffscreenCanvasClass(SAMPLE_EDGE, SAMPLE_EDGE);
	const context = canvas.getContext('2d', {
		willReadFrequently: true,
	});
	if (!context) {
		return '';
	}
	context.drawImage(picture, 0, 0, SAMPLE_EDGE, SAMPLE_EDGE);
	return readPixels(context);
}
/*
 * A canvas the browser still counts as tainted throws on read. The picture
 * was fetched for reading, so this is a browser's own refusal: the picture
 * keeps no colour and the caller keeps its ground.
 */
function readPixels(context) {
	try {
		return dominantColorOf(context.getImageData(0, 0, SAMPLE_EDGE, SAMPLE_EDGE).data);
	} catch {
		return '';
	}
}
/**
 * The colour most of the picture at src is made of. One read per address:
 * a later call for the same src gets the same answer.
 * @param {string} src - The picture's address.
 * @returns {Promise<string>} `rgb(r g b)`, or '' when the picture cannot be read.
 */
export function dominantColor(src) {
	if (!isString(src) || src === '') {
		return Promise.resolve('');
	}
	const known = cache.get(src);
	if (known) {
		return known;
	}
	const pending = sampleColor(src);
	cache.set(src, pending);
	if (cache.size > CACHE_LIMIT) {
		cache.delete(cache.keys().next().value);
	}
	return pending;
}
