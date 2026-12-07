/*
	Media item bookkeeping shared by every thumbs rail: ui-gallery,
	ui-media-lightbox and ui-product-detail's edition strip. Paint flags are
	the list's rowState. The caller's item is never written, so two rails can
	share one array. pictureItems turns a set of pictures into ui-gallery
	items (ui-audio-player's covers and banners), and pictureSlides into the
	slides of a ui-carousel (ui-hero-section's backdrops). neighborSrc names
	the pictures a ui-media-stage drag brings in.
*/
import { textOf } from '../format/text.js';
import { isArray } from '../utilities.js';
/**
 * The items a ui-gallery shows for a set of pictures: one for each row that
 * names a picture, keyed by its place and its address. A row is an address,
 * or an object that carries one as src and may carry its alt.
 * @param {Array<string|{src: string, alt?: string}>} pictures - The set.
 * @returns {Array<{id: string, src: string, alt: string}>} The items, empty for no set.
 */
export function pictureItems(pictures) {
	const items = [];
	const count = isArray(pictures) ? pictures.length : 0;
	for (let index = 0; index < count; index += 1) {
		const row = pictures[index];
		const src = textOf(row?.src ?? row);
		if (src !== '') {
			items.push({
				id: `${index}:${src}`,
				src,
				alt: textOf(row?.alt),
			});
		}
	}
	return items;
}
/**
 * The slides a ui-carousel shows for a set of pictures, read as pictureItems
 * reads them.
 * @param {Array<string|{src: string}>} pictures - The set.
 * @returns {Array<{id: string, image: string}>} The slides, empty for no set.
 */
export function pictureSlides(pictures) {
	const items = pictureItems(pictures);
	const count = items.length;
	const slides = [];
	for (let index = 0; index < count; index += 1) {
		slides.push({
			id: items[index].id,
			image: items[index].src,
		});
	}
	return slides;
}
/**
 * The address of the picture a step away in a set that wraps at its ends. A
 * set of fewer than two has none.
 * @param {Array<{src: string}>} items - The set.
 * @param {number} index - The picture in view.
 * @param {number} step - 1 for the next picture, -1 for the previous one.
 * @returns {string} Its src, or ''.
 */
export function neighborSrc(items, index, step) {
	const count = isArray(items) ? items.length : 0;
	if (count < 2) {
		return '';
	}
	const place = ((((Number(index) || 0) + step) % count) + count) % count;
	return textOf(items[place]?.src);
}
/**
 * Presentation for one thumb. The owner passes its own selection index.
 * @param {number} activeIndex - That rail's selected index.
 * @param {number} index - Source index.
 * @returns {{active: boolean, thumbIndex: number}} Flags merged into the thumb.
 */
export function thumbRowFlags(activeIndex, index) {
	return {
		active: index === activeIndex,
		thumbIndex: index,
	};
}
// The row a gallery-thumb:select names: by id first, then by src. -1 when absent.
export function indexOfMedia(items, src, id) {
	if (!isArray(items)) {
		return -1;
	}
	const count = items.length;
	if (id) {
		for (let index = 0; index < count; index += 1) {
			if (String(items[index].id) === String(id)) {
				return index;
			}
		}
	}
	for (let index = 0; index < count; index += 1) {
		if (items[index].src === src) {
			return index;
		}
	}
	return -1;
}
