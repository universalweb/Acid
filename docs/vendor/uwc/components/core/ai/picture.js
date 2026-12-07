/*
 * picture.js — the AI layer's picture of an element. The picture module is
 * loaded the first time an agent asks for one, so a page no agent pictures
 * never loads it.
 * Author: Universal Web
 * Date: 2026-11-24
 */
/**
 * A picture of an element as it shows now (core/picture).
 * @param {Element} element - The element.
 * @param {object} [options] - padding, background, scale, mediaType, quality, as.
 * @returns {Promise<object>} The picture, or { ok: false, error, message }.
 */
export async function pictureOf(element, options) {
	const { takePicture } = await import('../picture/index.js');
	return takePicture(element, options);
}
