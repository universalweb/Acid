/*
 * pictureUrl — a picture address as a CSS url().
 * Home: docs/components/core/media/pictureUrl.js
 *
 * Quoted, with the characters that would end the string percent-encoded.
 * ui-swatch and ui-project-banner both paint a picture as a background.
 */
/**
 * A picture address as a quoted CSS url().
 * @param {string} address - The picture's address.
 * @returns {string} A CSS url() value.
 */
export function pictureUrl(address) {
	return `url("${String(address).replace(/["\\\n\r\f]/g, encodeURIComponent)}")`;
}
