/*
 * Key art behind a hero. One painter for ui-product-detail and ui-hero-section.
 * The caller passes the still and the loop, so each hero picks its own
 * sources. The video source matches reduced-motion to nothing, so that user
 * keeps the still and never loads the loop. The loop is not playback.
 * The sheet is key-art.css beside this file: the caller lists it in its
 * static styles.
 */
import { textOf } from '../format/text.js';
/**
 * The backdrop layer: a still, and a muted loop over it when there is one.
 * The caller may hand it a set of stills to hold instead (a ui-carousel with
 * the class key-art-set), which sits under the same scrim.
 * @param {WebComponent} host - The component whose template holds the layer.
 * @param {*} image - The still. It is also the loop's poster.
 * @param {*} video - The muted loop.
 * @param {*} [set] - Content the layer holds over the still: the caller's set of stills.
 * @returns {Element} The layer, hidden when it holds nothing.
 */
export function keyArtBackdrop(host, image, video, set = '') {
	const still = textOf(image);
	const loop = textOf(video);
	let videoNode = '';
	if (loop !== '') {
		videoNode = host.htmlElement`
			<video class="key-art-video" poster=${still} autoplay muted loop playsinline disablepictureinpicture>
				<source src=${loop} media="(prefers-reduced-motion: no-preference)">
			</video>
		`;
	}
	return host.htmlElement`
		<div class="key-art" aria-hidden="true" ?hidden=${still === '' && loop === '' && set === ''}>
			<img class="key-art-image" src=${still} alt="" ?hidden=${still === ''}>
			${set}
			${videoNode}
		</div>
	`;
}
