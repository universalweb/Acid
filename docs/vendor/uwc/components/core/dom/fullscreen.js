/*
 * Fullscreen — one element on the whole screen, and back.
 * The document's fullscreenElement is retargeted to the outermost shadow host,
 * so an element is asked of its own root: the document, or the shadow root it
 * sits in, reports it while it is on the screen. A toggle only asks. A request
 * the browser refuses (no user activation) changes nothing, so an owner writes
 * its state from the change it hears, never from the request.
 *
 * Where the platform puts no element on the whole screen (an iPhone, which
 * fullscreens only a video, or a frame that may not use it), the page does it
 * itself: the element rises into the top layer as a manual popover laid over
 * the viewport, in the box the platform would give it, and the page under it
 * stops scrolling. The toggle, Escape, or the owner leaving the page gives the
 * screen back. One element holds it at a time.
 *
 * An owner hears both through listenFullscreen, gives the screen back through
 * releaseFullscreen when it closes or disconnects, and styles both in its
 * sheet with :is(:fullscreen, [data-page-fullscreen]).
 * Members: ui-video-player (its shell), ui-metro and ui-task-board (their
 * hosts), ui-metro-tile (its panel) and ui-modal (its stage).
 * Module: core/dom/fullscreen
 * Author: Universal Web
 * Date: 2026-11-10
 */
import { closeLayer, openLayer } from '../layers/layerStack.js';
import { isFunction } from '../utilities.js';
import { lockScroll, unlockScroll } from './scrollLock.js';
// The page's own whole screen tells the document each time it changes, as the platform's sends fullscreenchange.
export const PAGE_FULLSCREEN_CHANGE = 'fullscreen:change';
/*
 * The box the platform gives a fullscreen element, written on the element
 * while the page holds the screen. It is important, as the platform's is, so
 * the element's own sheet cannot move it. A top-layer box fills the viewport
 * by its insets with auto sizes. The padding and the border undo the
 * popover's own chrome.
 */
const SCREEN_BOX = Object.freeze([
	[
		'position',
		'fixed',
	],
	[
		'inset',
		'0',
	],
	[
		'inline-size',
		'auto',
	],
	[
		'block-size',
		'auto',
	],
	[
		'min-inline-size',
		'0',
	],
	[
		'min-block-size',
		'0',
	],
	[
		'max-inline-size',
		'none',
	],
	[
		'max-block-size',
		'none',
	],
	[
		'margin',
		'0',
	],
	[
		'padding',
		'0',
	],
	[
		'border-width',
		'0',
	],
	[
		'transform',
		'none',
	],
]);
// The page's screen is a layer, so Escape gives it back.
const SCREEN_LAYER = Object.freeze({
	close: 'close',
	isOpen: 'isOpen',
});
// The screen the page holds for one element, or null.
let pageScreen = null;
/**
 * Write the screen's box on an element and keep what its own inline style
 * held, so the box can be given back.
 * @param {HTMLElement} element - The element.
 * @returns {Array<Array<string>>} Each property, its own value and its priority.
 */
function holdBox(element) {
	const style = element.style;
	const saved = [];
	const count = SCREEN_BOX.length;
	for (let index = 0; index < count; index++) {
		const [
			property,
			value,
		] = SCREEN_BOX[index];
		saved.push([
			property,
			style.getPropertyValue(property),
			style.getPropertyPriority(property),
		]);
		style.setProperty(property, value, 'important');
	}
	return saved;
}
/**
 * Give an element back the inline values the screen's box replaced.
 * @param {HTMLElement} element - The element.
 * @param {Array<Array<string>>} saved - What holdBox kept.
 * @returns {void}
 */
function giveBackBox(element, saved) {
	const style = element.style;
	const count = saved.length;
	for (let index = 0; index < count; index++) {
		const [
			property,
			value,
			priority,
		] = saved[index];
		if (value === '') {
			style.removeProperty(property);
		} else {
			style.setProperty(property, value, priority);
		}
	}
}
function announceScreen() {
	globalThis.document?.dispatchEvent(new Event(PAGE_FULLSCREEN_CHANGE));
}
/**
 * The page's own whole screen, held by one element. It is a layer of the
 * layer stack, which closes it on Escape and drops it once its element has
 * left the page.
 */
class PageScreen {
	constructor(element) {
		this.element = element;
		// The element was no popover before, so the attribute leaves with the screen.
		this.addedPopover = !element.hasAttribute('popover');
		this.saved = [];
	}
	get isConnected() {
		return this.element.isConnected;
	}
	isOpen() {
		return pageScreen === this && this.element.isConnected;
	}
	enter() {
		const element = this.element;
		pageScreen = this;
		if (this.addedPopover) {
			element.setAttribute('popover', 'manual');
		}
		this.saved = holdBox(element);
		element.toggleAttribute('data-page-fullscreen', true);
		element.showPopover();
		lockScroll(element);
		openLayer(this, SCREEN_LAYER);
		announceScreen();
	}
	// The toggle, Escape (the layer stack passes its reason) or the owner leaving the page.
	close() {
		if (pageScreen !== this) {
			return;
		}
		pageScreen = null;
		const element = this.element;
		closeLayer(this);
		if (element.matches(':popover-open')) {
			element.hidePopover();
		}
		if (this.addedPopover) {
			element.removeAttribute('popover');
		}
		giveBackBox(element, this.saved);
		element.removeAttribute('data-page-fullscreen');
		unlockScroll();
		announceScreen();
	}
}
/**
 * Whether the platform puts this element on the whole screen: it has the
 * request, and the document may use it.
 * @param {Element} element - The element.
 * @returns {boolean} True where the platform's fullscreen is the one to ask.
 */
function platformScreens(element) {
	return isFunction(element.requestFullscreen) && globalThis.document?.fullscreenEnabled !== false;
}
/**
 * Whether an element is the one on the whole screen, the platform's or the page's.
 * @param {Element|null|undefined} element - The element.
 * @returns {boolean} True while it is fullscreen.
 */
export function isFullscreen(element) {
	if (!element) {
		return false;
	}
	if (pageScreen?.element === element) {
		return pageScreen.isOpen();
	}
	return element.getRootNode?.()?.fullscreenElement === element;
}
/*
 * The browser refused the request or the exit. Nothing changed and no
 * fullscreenchange follows, so there is nothing to undo: the owner's state
 * still says where the element is.
 */
function fullscreenRefused() {
	// A refusal is an answer, not a failure.
}
/**
 * Give back the whole screen when an element holds it, the page's own or the
 * platform's. A close path asks this, never the toggle, which would put an
 * element that holds no screen on it. An owner leaving the page asks it too:
 * the platform ended its own when the element left, so only the page's own
 * is still to give back.
 * @param {Element|null|undefined} element - The element.
 * @returns {Promise<void>} Settles once the screen is back, at once when the element holds none.
 */
export async function releaseFullscreen(element) {
	if (!element) {
		return;
	}
	if (pageScreen?.element === element) {
		pageScreen.close();
		return;
	}
	const doc = globalThis.document;
	if (isFullscreen(element) && isFunction(doc?.exitFullscreen)) {
		await doc.exitFullscreen()?.catch?.(fullscreenRefused);
	}
}
/**
 * Put an element on the whole screen, or take it off it. Where the platform
 * has no fullscreen for it, the page's own whole screen takes it.
 * @param {Element|null|undefined} element - The element.
 * @returns {void}
 */
export function toggleFullscreen(element) {
	if (!element) {
		return;
	}
	if (pageScreen?.element === element || isFullscreen(element)) {
		releaseFullscreen(element);
		return;
	}
	if (platformScreens(element)) {
		element.requestFullscreen()?.catch?.(fullscreenRefused);
		return;
	}
	if (!element.isConnected || !isFunction(element.showPopover)) {
		return;
	}
	pageScreen?.close();
	new PageScreen(element).enter();
}
/**
 * Hear every change of the whole screen, the platform's and the page's own.
 * The listeners leave with the owner.
 * @param {object} owner - The component that listens (its addEvent).
 * @param {Function} handler - The owner's method, called on each change.
 * @returns {void}
 */
export function listenFullscreen(owner, handler) {
	const doc = globalThis.document;
	if (!doc) {
		return;
	}
	owner.addEvent('fullscreenchange', handler, doc);
	owner.addEvent(PAGE_FULLSCREEN_CHANGE, handler, doc);
}
