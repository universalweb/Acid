/**
 * <i0-component name="icon" tag="ui-icon" version="1.16.0">
 *
 * NAME: icon
 * TAG: ui-icon
 * VERSION: 1.16.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * An icon from the Lucide set, a brand or social logo, or a short text
 * glyph such as a currency code, all in the same box. Icons are SVG
 * from the Lucide sprite, brand / social glyphs (github, discord,
 * brand-x …) come from brands.svg, and text glyphs from state.text or
 * currency-<code>. A glyph change cross-fades the shown glyph with the
 * incoming one. The back layer is built only while a swap shows both.
 * At rest an icon holds one layer. The layer a finished swap no longer
 * needs leaves the tree and stays cached, so the next swap draws on it
 * again. The shown glyph stays drawn until the new one has ink. A
 * circle fill is part of that glyph. A level name (wifi-level-1 to
 * wifi-level-4) draws one part of a glyph over the whole glyph, faint.
 * Strokes read --icon-stroke-width (2) and --icon-stroke-linecap
 * (round). A host sets each the same way.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-icon
 *   .state.name=${'arrow-up'}
 *   .state.size=${'lg'}
 *   .state.tone=${'success'}></ui-icon>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-24
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
import { isFunction } from 'uwc/core/utilities.js';
import {
	ANIMATED_ICONS,
	ENTRANCE_FALLBACK,
	ENTRANCE_RECIPES,
	entranceRecipe,
	resolveAnimatedIcon,
} from './animated.js';
import { resolveBrandIcon } from './brands.js';
import { resolveCurrencyText } from './currency.js';
import { LEVEL_ICONS, resolveLevelIcon } from './levels.js';
const SPRITE_URL = new URL('./sprite.svg', import.meta.url).href;
// Brand / social glyphs live apart from the generated Lucide sprite (brands.js).
const BRAND_SPRITE_URL = new URL('./brands.svg', import.meta.url).href;
export {
	ANIMATED_ICONS,
	ENTRANCE_FALLBACK,
	ENTRANCE_RECIPES,
	entranceRecipe,
	LEVEL_ICONS,
	resolveAnimatedIcon,
	resolveLevelIcon,
};
/**
 * Read layout so a style change just applied is the transition's "from"
 * before the "to" is set. Without it the two declarations land in one
 * recalc and the browser skips the transition.
 * @param {Element} element - The element to flush.
 * @returns {number} Offset width, read for the flush.
 */
function forceReflow(element) {
	return element.offsetWidth;
}
/**
 * Resolve once CSS transitions on `element` finish. An empty list means no
 * transition ran, and the caller retires the layer on the next frame instead.
 * @param {Element} element - The outgoing glyph layer.
 * @returns {Promise<boolean>} True when at least one animation was awaited.
 */
async function settleGlyphMotion(element) {
	forceReflow(element);
	const animations = element.getAnimations();
	const count = animations.length;
	if (!count) {
		return false;
	}
	const waits = [];
	for (let index = 0; index < count; index += 1) {
		waits.push(animations[index].finished);
	}
	await Promise.allSettled(waits);
	return true;
}
/**
 * The fill belongs to the glyph identity. An outline glyph and its filled
 * one then compare as different keys and cross-fade.
 * @param {string} base - Path, text, or use key.
 * @param {boolean} filled - True when that glyph is drawn filled.
 * @returns {string} The base key, or the base key plus the fill mark.
 */
function glyphKeyWithFill(base, filled) {
	if (!base || filled !== true) {
		return base;
	}
	return `${base}|filled`;
}
function queueGlyphWaiter(owner, accept) {
	owner.glyphWaiters.push(accept);
}
/*
 * Once the page has been idle, WebKit paints nothing for a frame (on a slow
 * device, several) after a <use> is created or re-pointed, while an untouched
 * <use> keeps its ink. So the outgoing glyph is never a new or re-pointed
 * <use>: the new glyph is drawn on the hidden layer, and the cross-fade waits
 * until it has ink, for at most this many frames.
 */
const INK_FRAME_LIMIT = 6;
/**
 * What a glyph layer draws. An empty paint has no sprite reference. The back
 * layer holds one at rest, when it is not built.
 * @returns {object} key, href, path, text, textSize, filled, animate.
 */
function emptyPaint() {
	return {
		key: '',
		href: '',
		path: '',
		text: '',
		textSize: 17,
		filled: false,
		animate: '',
	};
}
function otherLayer(layer) {
	return layer === 'a' ? 'b' : 'a';
}
function paintKey(layer) {
	return layer === 'a' ? 'paintA' : 'paintB';
}
/**
 * Font size, in the 24-unit viewBox, that fits a text glyph in the icon box.
 * One sign fills it; a code like CHF shrinks to fit.
 * @param {string} text - The glyph text.
 * @returns {number} Size in user units.
 */
function textGlyphSize(text) {
	const glyphCount = [...text].length;
	if (glyphCount <= 1) {
		return 17;
	}
	if (glyphCount === 2) {
		return 12.5;
	}
	if (glyphCount === 3) {
		return 9.5;
	}
	return 8;
}
/**
 * The sprite reference for a glyph name: a brand glyph from brands.svg, any
 * other from the Lucide sprite.
 * @param {string} iconName - A sprite or brand glyph name.
 * @returns {string} The href for a <use>.
 */
function spriteHref(iconName) {
	const brand = resolveBrandIcon(iconName);
	if (brand) {
		return `${BRAND_SPRITE_URL}#${brand}`;
	}
	return `${SPRITE_URL}#${iconName}`;
}
export class UIIcon extends WebComponent {
	static url = import.meta.url;
	static styles = {
		icon: './index.css',
	};
	static state = {
		name: '',
		size: 'md',
		tone: 'default',
		spin: false,
		animated: '',
		/*
		 * Inline path `d` (Lucide 24 viewBox). When set, the sprite `<use>` is
		 * omitted so CSS can interpolate `d` (sprite symbols cannot). Empty =
		 * sprite `<use>` as usual. The host `<svg>` always carries viewBox
		 * 0 0 24 24 so sprite `<use>` and inline path share one square mapping.
		 */
		path: '',
		/*
		 * A text glyph in the icon box instead of a drawn one: a currency sign,
		 * an initial, a short code. `currency-<code>` names resolve here too
		 * (currency.js), so any slot that takes an icon name can show one.
		 * path wins over text; text wins over the sprite.
		 */
		text: '',
		/*
		 * '' is the house cross-fade. 'spring' and 'pop' declare
		 * --icon-swap-preset-* on the host. Use sites read the public token,
		 * then the preset, then the house default.
		 */
		swap: '',
		/*
		 * Fills the sprite glyph with its own colour. For a glyph that is one
		 * closed shape: circle, heart, star. An inline path or a text glyph
		 * ignores it.
		 */
		filled: false,
		/*
		 * A sprite glyph drawn faint under the icon's own, in the same box: the
		 * whole that the glyph is one part of. A level name (levels.js) brings
		 * its own base, and base wins over it. Empty draws none.
		 */
		base: '',
		/*
		 * Internal. What each of the two glyph layers draws, which one is in
		 * front, and whether a swap is showing both. At rest only the front
		 * layer is built.
		 */
		paintA: emptyPaint(),
		paintB: emptyPaint(),
		frontLayer: 'a',
		swapping: false,
		/*
		 * Internal. The base layer's href, kept after the base goes so the
		 * layer fades out with its glyph, and whether the base shows.
		 */
		baseHref: '',
		baseShown: false,
	};
	glyphReady = false;
	swapGeneration = 0;
	// idle, loading (the back layer is drawing), or fading (the cross-fade runs).
	swapStage = 'idle';
	// Resolvers for glyphSettled(), released when the swap has finished.
	glyphWaiters = [];
	onConnect() {
		super.onConnect();
		this.observe('swap', this.syncSwapPreset, {
			immediate: true,
		});
		this.observe([
			'name',
			'path',
			'text',
			'filled',
			'animated',
		], this.syncGlyph);
		this.syncGlyph();
		this.observe(['name', 'base'], this.syncBase);
		this.syncBase();
	}
	onMount() {
		this.glyphReady = true;
	}
	/*
	 * Named presets paint --icon-swap-preset-* on the host. Any other value,
	 * including '', is the house cross-fade and must not leave a stale attribute.
	 */
	syncSwapPreset(swap) {
		if (swap === 'spring' || swap === 'pop') {
			this.setAttribute('data-swap', swap);
			return;
		}
		this.removeAttribute('data-swap');
	}
	glyphFilled() {
		if (this.state.filled !== true) {
			return false;
		}
		if (this.state.path || this.glyphText()) {
			return false;
		}
		return Boolean(this.glyphName());
	}
	onDisconnect() {
		this.glyphReady = false;
		this.swapGeneration += 1;
		if (this.state.swapping) {
			this.completeSwap();
		}
		this.releaseGlyphWaiters();
	}
	/**
	 * Settles once the glyph cross-fade has finished, or at once when none
	 * is in flight. A fill flip is that cross-fade. A menu awaits this so a
	 * pick shows the new lead before closing.
	 * @returns {Promise<void>} Resolves when no swap is in flight.
	 */
	glyphSettled() {
		if (this.swapStage === 'idle') {
			return Promise.resolve();
		}
		return new Promise((accept) => {
			queueGlyphWaiter(this, accept);
		});
	}
	releaseGlyphWaiters() {
		const waiters = this.glyphWaiters;
		const count = waiters.length;
		if (count === 0) {
			return;
		}
		this.glyphWaiters = [];
		for (let index = 0; index < count; index += 1) {
			waiters[index]();
		}
	}
	/*
	 * size / tone / animate are enumerated single-value dimensions, so they ride
	 * as data-* ATTRIBUTES (decorated by attribute selectors in icon.css), not
	 * classes. A `tone-*` CLASS would collide with the framework's uwc.util
	 * `.tone-*` text utilities (which win by layer order) and silently override
	 * the icon's intended tone; a `[data-tone]` attribute cannot be matched by a
	 * class selector, so the collision is structurally impossible. spin is an
	 * additive boolean → a boolean attribute. Bare reads keep every spot reactive
	 * through the patch pass — no imperative class-string getter needed.
	 */
	/*
	 * An UNNAMED icon must not emit a sprite reference. `<use href="sprite.svg#">`
	 * is a dangling external reference: the browser resolves it per instance and
	 * the cost is real and reproducible — 50 unnamed icons measured 104-262ms of
	 * main-thread blocking, while 50 NAMED ones measure 0ms. Unnamed icons are
	 * common (any component that passes an icon field only sometimes), and one
	 * page alone — the ui-tracker demo — mounts 78 of them, which was the whole
	 * of its ~600-1200ms navigation stall.
	 *
	 * Empty href resolves to no attribute at all through the attribute spot, so
	 * the `<use>` stays inert. The `<svg>` itself is always rendered: `:host` is
	 * inline-flex and `data-size` carries the box, so keeping it means an unnamed
	 * icon still reserves exactly the space it always did — a pure cost removal
	 * with no layout change.
	 */
	/*
	 * Name resolution: a level name (levels.js) supplies its part glyph, and
	 * its base is drawn under it. An `animation-*` registry hit supplies the
	 * Lucide glyph and the wallet recipe. Explicit `state.animated` still wins
	 * so the two-field form (`name: 'wallet', animated: 'bob'`) keeps working.
	 * Unregistered names are sprite ids, unchanged.
	 */
	glyphName() {
		const iconName = this.state.name;
		return resolveLevelIcon(iconName)?.glyph ?? resolveAnimatedIcon(iconName)?.glyph ?? iconName;
	}
	animateName() {
		if (this.state.animated) {
			return this.state.animated;
		}
		return resolveAnimatedIcon(this.state.name)?.animate ?? '';
	}
	/**
	 * The text glyph, if this icon paints one: state.text, else a
	 * `currency-<code>` name's sign.
	 * @returns {string} Glyph text, or '' for a drawn icon.
	 */
	glyphText() {
		if (this.state.path) {
			return '';
		}
		return this.state.text || resolveCurrencyText(this.glyphName());
	}
	iconHref() {
		if (this.state.path || this.glyphText()) {
			return '';
		}
		const iconName = this.glyphName();
		if (!iconName) {
			return '';
		}
		return spriteHref(iconName);
	}
	/**
	 * The href of the base the state asks for: state.base, else the level
	 * name's own base.
	 * @returns {string} Empty when no base is drawn.
	 */
	currentBaseHref() {
		const baseName = this.state.base || resolveLevelIcon(this.state.name)?.base;
		if (!baseName) {
			return '';
		}
		return spriteHref(baseName);
	}
	/*
	 * A base that goes keeps its href, so the layer fades out on the swap clock
	 * while the glyph above it swaps, instead of vanishing.
	 */
	syncBase() {
		const href = this.currentBaseHref();
		this.state.baseShown = href !== '';
		if (href) {
			this.state.baseHref = href;
		}
	}
	/*
	 * The base layer sits first in the cell, under both glyph layers, and takes
	 * no part in a swap: a level change moves the part while the whole holds
	 * still. An icon that never draws a base never builds this layer.
	 */
	renderBase() {
		if (!this.state.baseHref) {
			return '';
		}
		return this.htmlElement`
			<span class="icon-base" ?data-shown=${this.state.baseShown}>
				<svg
					class="icon"
					viewBox="0 0 24 24"
					preserveAspectRatio="xMidYMid meet"
					data-size=${this.state.size}
					data-tone=${this.state.tone}
					aria-hidden="true">
					<use href=${this.state.baseHref}></use>
				</svg>
			</span>
		`;
	}
	/**
	 * Identity of the glyph state wants to show. Path wins over the sprite,
	 * matching what render paints.
	 * @returns {string} Empty when nothing is drawn.
	 */
	glyphKey() {
		const drawn = this.state.path;
		if (drawn) {
			return `path:${drawn}`;
		}
		const text = this.glyphText();
		if (text) {
			return `text:${text}`;
		}
		const href = this.iconHref();
		if (!href) {
			return '';
		}
		return glyphKeyWithFill(`use:${href}`, this.glyphFilled());
	}
	/**
	 * What the state asks the icon to draw, as one layer's paint.
	 * @returns {object} key, href, path, text, textSize, filled, animate.
	 */
	currentPaint() {
		const text = this.glyphText();
		return {
			key: this.glyphKey(),
			href: this.iconHref(),
			path: this.state.path,
			text,
			textSize: textGlyphSize(text),
			filled: this.glyphFilled(),
			animate: this.animateName(),
		};
	}
	layerElement(layer) {
		return layer === 'a' ? this.refs.layer_a : this.refs.layer_b;
	}
	/*
	 * A swap moves only while the icon is mounted and rendered in a shown
	 * document. Before mount, out of view, or in a hidden tab (no frames run),
	 * the front layer takes the glyph at once.
	 */
	motionReady() {
		if (this.glyphReady !== true || this.isConnected !== true || !this.layerElement(this.state.frontLayer)) {
			return false;
		}
		if (globalThis.document?.hidden === true) {
			return false;
		}
		return this.checkVisibility?.() !== false;
	}
	/*
	 * The glyph the state asks for, against the glyph the icon is showing or
	 * heading to. A change of recipe alone repaints that layer in place.
	 */
	syncGlyph() {
		const paint = this.currentPaint();
		const front = this.state.frontLayer;
		const heading = this.state.swapping ? otherLayer(front) : front;
		if (paint.key === this.state[paintKey(heading)].key) {
			this.state[paintKey(heading)] = paint;
			return;
		}
		if (!this.motionReady()) {
			this.showNow(paint);
			return;
		}
		if (this.swapStage === 'loading' && paint.key === this.state[paintKey(front)].key) {
			this.showNow(paint);
			return;
		}
		this.swapTo(paint);
	}
	/**
	 * Plays the shown glyph's recipe again from the start, on the same box: a
	 * tick that draws itself on every save. The recipe leaves the glyph for
	 * one rendered frame, so the next one starts it over. A glyph that
	 * changes in that frame keeps its own recipe.
	 * @returns {Promise<void>} Settles once the recipe is back.
	 */
	async replay() {
		const key = paintKey(this.state.frontLayer);
		const paint = this.state[key];
		if (!paint.animate) {
			return;
		}
		this.state[key] = {
			...paint,
			animate: '',
		};
		// The first frame renders the glyph without the recipe; the second restores it.
		await this.nextFrame();
		await this.nextFrame();
		if (this.state[key].key === paint.key && this.state[key].animate === '') {
			this.state[key] = {
				...paint,
			};
		}
	}
	// The front layer takes the glyph with no motion, and any swap stops.
	showNow(paint) {
		this.swapGeneration += 1;
		const front = this.state.frontLayer;
		this.state[paintKey(front)] = paint;
		this.state[paintKey(otherLayer(front))] = emptyPaint();
		this.state.swapping = false;
		this.clearSwapPhases();
		this.swapStage = 'idle';
		this.releaseGlyphWaiters();
	}
	/*
	 * The new glyph is drawn on the back layer while the front keeps the old
	 * one at full strength. The patch these writes schedule builds the back
	 * layer on a microtask, before any frame, and it waits unseen. The
	 * cross-fade starts once the back has ink. A change during the fade
	 * finishes that fade at once and starts the next; a change while the back
	 * is still drawing re-points the back.
	 */
	async swapTo(paint) {
		if (this.swapStage === 'fading') {
			this.completeSwap();
		}
		this.swapGeneration += 1;
		const generation = this.swapGeneration;
		const front = this.state.frontLayer;
		const back = otherLayer(front);
		const outgoing = this.layerElement(front);
		outgoing.dataset.swap = 'hold';
		this.state[paintKey(back)] = paint;
		this.state.swapping = true;
		this.swapStage = 'loading';
		await Promise.resolve();
		if (generation !== this.swapGeneration) {
			return;
		}
		const incoming = this.layerElement(back);
		incoming.dataset.swap = 'from';
		await this.whenLayerInked(back, generation);
		if (generation !== this.swapGeneration) {
			return;
		}
		forceReflow(incoming);
		incoming.dataset.swap = 'in';
		outgoing.dataset.swap = 'out';
		this.swapStage = 'fading';
		const ran = await settleGlyphMotion(outgoing);
		if (!ran) {
			await this.nextFrame();
		}
		if (generation !== this.swapGeneration) {
			return;
		}
		this.completeSwap();
	}
	// The back layer becomes the front, and the old front lets its glyph go.
	completeSwap() {
		const front = this.state.frontLayer;
		this.state[paintKey(front)] = emptyPaint();
		this.state.frontLayer = otherLayer(front);
		this.state.swapping = false;
		this.clearSwapPhases();
		this.swapStage = 'idle';
		this.releaseGlyphWaiters();
	}
	clearSwapPhases() {
		this.refs.layer_a?.removeAttribute('data-swap');
		this.refs.layer_b?.removeAttribute('data-swap');
	}
	// A sprite glyph has ink once its <use> has a box.
	useInked(layer) {
		const glyph = layer === 'a' ? this.refs.use_a : this.refs.use_b;
		return isFunction(glyph?.getBBox) && glyph.getBBox().width > 0;
	}
	/*
	 * Only an incoming sprite glyph can lack ink; a path or a text glyph draws
	 * at once. The wait runs only while the outgoing glyph measures ink: then
	 * the engine measures, and there is a glyph worth holding. The back layer
	 * is built by now, so the check starts at once and repeats each frame.
	 */
	async whenLayerInked(layer, generation) {
		if (!this.state[paintKey(layer)].href || !this.useInked(otherLayer(layer))) {
			return;
		}
		for (let frame = 0; frame < INK_FRAME_LIMIT; frame += 1) {
			if (generation !== this.swapGeneration || this.useInked(layer)) {
				return;
			}
			await this.nextFrame();
		}
	}
	/*
	 * A glyph layer is built while it is in front or while a swap shows both,
	 * so a resting icon holds one layer. A layer a swap no longer needs leaves
	 * the tree and is kept for the next swap.
	 */
	layerBuilt(layer) {
		return this.state.frontLayer === layer || this.state.swapping === true;
	}
	/*
	 * The two layers are the same markup over paintA and paintB. Each has its
	 * own call site, because htmlElement keeps one element per call site. The
	 * inline `<path>` sits inside the layer's `<svg>`, so the parser emits
	 * SVGPathElement; a root `<path>` would be HTML namespace and paint nothing.
	 * So the path, the text and the use stay hidden attributes in both layers
	 * (keep:svg), and the use keeps its element for useInked, which measures it
	 * with getBBox while a swap waits for ink (keep:measure).
	 */
	renderLayerA() {
		if (!this.layerBuilt('a')) {
			return '';
		}
		return this.htmlElement`
			<span class="icon-layer" #layer_a ?data-front=${this.state.frontLayer === 'a'}>
				<svg
					class="icon"
					viewBox="0 0 24 24"
					preserveAspectRatio="xMidYMid meet"
					data-size=${this.state.size}
					data-tone=${this.state.tone}
					data-animate=${this.state.paintA.animate}
					?data-spin=${this.state.spin}
					?data-filled=${this.state.paintA.filled}
					aria-hidden="true">
					<path part="stroke" d=${this.state.paintA.path || undefined} ?hidden=${!this.state.paintA.path}></path>
					<text part="text" class="icon-text" x="12" y="12" font-size=${this.state.paintA.textSize} ?hidden=${!this.state.paintA.text}>${this.state.paintA.text}</text>
					<use #use_a href=${this.state.paintA.href} ?hidden=${!this.state.paintA.href}></use>
				</svg>
			</span>
		`;
	}
	renderLayerB() {
		if (!this.layerBuilt('b')) {
			return '';
		}
		return this.htmlElement`
			<span class="icon-layer" #layer_b ?data-front=${this.state.frontLayer === 'b'}>
				<svg
					class="icon"
					viewBox="0 0 24 24"
					preserveAspectRatio="xMidYMid meet"
					data-size=${this.state.size}
					data-tone=${this.state.tone}
					data-animate=${this.state.paintB.animate}
					?data-spin=${this.state.spin}
					?data-filled=${this.state.paintB.filled}
					aria-hidden="true">
					<path part="stroke" d=${this.state.paintB.path || undefined} ?hidden=${!this.state.paintB.path}></path>
					<text part="text" class="icon-text" x="12" y="12" font-size=${this.state.paintB.textSize} ?hidden=${!this.state.paintB.text}>${this.state.paintB.text}</text>
					<use #use_b href=${this.state.paintB.href} ?hidden=${!this.state.paintB.href}></use>
				</svg>
			</span>
		`;
	}
	render() {
		this.html`
			<span class="icon-box">
				${this.renderBase}
				${this.renderLayerA}
				${this.renderLayerB}
			</span>
		`;
	}
}
customElements.define('ui-icon', UIIcon);
