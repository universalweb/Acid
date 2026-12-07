/*
 * PictureSwap — one picture change on two persistent layers. The leave half of
 * a panelSwitch transition plays on the picture going while the enter half
 * plays on the picture arriving. Not a custom element.
 *
 * The owner paints two layers in one cell from state.layerA and state.layerB
 * ({ src, alt }), with refs layer_a and layer_b on what moves and image_a and
 * image_b on the <img> inside. It shows the layer state.frontLayer names, and
 * the other layer too while state.swapping is true. It calls show() with the
 * picture its own state asks for and answers pictureSwapOptions() with the
 * panelSwitchFrames options for a change: the transition, its halves and the
 * direction. pictureSwapStarted(), when the owner has it, runs as the two
 * halves start. A state replaced whole drops the layers; they come back empty
 * with a in front. Members: ui-media-stage, ui-avatar.
 */
import {
	panelSwitchFrames,
	playPanelIn,
	playPanelOut,
	settlePanelOut,
} from '../dom/panelSwitch.js';
import { isFunction, isString } from '../utilities.js';
import { decodePicture } from './decodePicture.js';
/**
 * The layer behind one.
 * @param {string} layer - 'a' or 'b'.
 * @returns {string} The other layer.
 */
export function otherLayer(layer) {
	return layer === 'a' ? 'b' : 'a';
}
/**
 * The owner's state key that holds one layer's picture.
 * @param {string} layer - 'a' or 'b'.
 * @returns {string} 'layerA' or 'layerB'.
 */
export function layerKey(layer) {
	return layer === 'a' ? 'layerA' : 'layerB';
}
/**
 * A layer with no picture, for an owner's static state.
 * @returns {{ src: string, alt: string }} The empty layer.
 */
export function emptyPicture() {
	return {
		src: '',
		alt: '',
	};
}
export class PictureSwap {
	generation = 0;
	leaving = null;
	arriving = null;
	constructor(owner) {
		this.owner = owner;
	}
	/**
	 * A swap for one owner.
	 * @param {object} owner - The component that paints the two layers.
	 * @returns {PictureSwap} The swap.
	 */
	static create(owner) {
		return new PictureSwap(owner);
	}
	/*
	 * A state replaced whole drops the layers. They come back empty with a in
	 * front, and the generation moves on so a swap still decoding cannot land
	 * on them. A sound pair is left as it is.
	 */
	restoreLayers() {
		const state = this.owner.state;
		const frontNamed = state?.frontLayer === 'a' || state?.frontLayer === 'b';
		if (frontNamed === true && isString(state.layerA?.src) && isString(state.layerB?.src)) {
			return;
		}
		this.generation += 1;
		this.stopMotion();
		this.owner.assignState({
			layerA: emptyPicture(),
			layerB: emptyPicture(),
			frontLayer: 'a',
			swapping: false,
		});
	}
	// The layer the owner shows, or is heading to while a swap runs.
	headingLayer() {
		this.restoreLayers();
		const state = this.owner.state;
		return state.swapping ? otherLayer(state.frontLayer) : state.frontLayer;
	}
	headingPicture() {
		return this.owner.state[layerKey(this.headingLayer())];
	}
	/**
	 * Take the picture the owner's state asks for. The first picture, an empty
	 * one, and a change nobody can see (a hidden tab, the owner out of view)
	 * land at once. Any other change plays the owner's transition.
	 * @param {{ src: string, alt: string }} picture - The picture to show.
	 * @returns {void}
	 */
	show(picture) {
		const heading = this.headingPicture();
		if (picture.src === heading.src) {
			if (picture.alt !== heading.alt) {
				this.owner.state[layerKey(this.headingLayer())] = picture;
			}
			return;
		}
		const shown = this.owner.state[layerKey(this.owner.state.frontLayer)];
		if (!shown.src || !picture.src || !this.motionReady()) {
			this.showNow(picture);
			return;
		}
		this.swapTo(picture);
	}
	// The front layer takes the picture with no motion, and any swap stops.
	showNow(picture) {
		this.generation += 1;
		this.stopMotion();
		const front = this.owner.state.frontLayer;
		this.owner.assignState({
			[layerKey(front)]: picture,
			[layerKey(otherLayer(front))]: emptyPicture(),
			swapping: false,
		});
	}
	/*
	 * The new picture is drawn on the back layer, held on the first frame of its
	 * enter until it is decoded, while the old one stays whole. Then both halves
	 * play. A change during a swap finishes that swap at once and starts the
	 * next from it.
	 */
	async swapTo(picture) {
		if (this.owner.state.swapping) {
			this.complete();
		}
		this.generation += 1;
		const generation = this.generation;
		const front = this.owner.state.frontLayer;
		const back = otherLayer(front);
		const motion = panelSwitchFrames(this.owner.pictureSwapOptions());
		this.owner.assignState({
			[layerKey(back)]: picture,
			swapping: true,
		});
		this.arriving = playPanelIn(this.layerElement(back), motion);
		this.arriving?.pause();
		await this.decoded(back, picture.src);
		if (generation !== this.generation) {
			return;
		}
		this.leaving = playPanelOut(this.layerElement(front), motion);
		this.arriving?.play();
		this.owner.pictureSwapStarted?.();
		await Promise.all([
			settlePanelOut(this.leaving),
			settlePanelOut(this.arriving),
		]);
		if (generation !== this.generation) {
			return;
		}
		this.complete();
	}
	// The back layer becomes the front, and the old front lets its picture go.
	complete() {
		const front = this.owner.state.frontLayer;
		this.owner.assignState({
			[layerKey(front)]: emptyPicture(),
			frontLayer: otherLayer(front),
			swapping: false,
		});
		this.stopMotion();
	}
	stopMotion() {
		this.leaving?.cancel();
		this.arriving?.cancel();
		this.leaving = null;
		this.arriving = null;
	}
	/*
	 * The patch that paints the back layer lands on a microtask, or a frame
	 * later at most. A picture that fails to decode still swaps in, so the
	 * owner's own failure face shows.
	 */
	async decoded(layer, src) {
		await Promise.resolve();
		const image = this.imageElement(layer);
		if (image && image.getAttribute('src') !== src) {
			await this.owner.nextFrame();
		}
		if (!isFunction(image?.decode)) {
			return;
		}
		await decodePicture(image);
	}
	layerElement(layer) {
		return layer === 'a' ? this.owner.refs.layer_a : this.owner.refs.layer_b;
	}
	imageElement(layer) {
		return layer === 'a' ? this.owner.refs.image_a : this.owner.refs.image_b;
	}
	/*
	 * A swap moves only in a shown document while the owner is connected and in
	 * view. A hidden tab runs no frames, so a held enter would never start.
	 */
	motionReady() {
		const owner = this.owner;
		if (owner.isConnected !== true || !owner.refs.layer_b) {
			return false;
		}
		if (globalThis.document?.hidden === true) {
			return false;
		}
		return owner.checkVisibility?.() !== false;
	}
}
