/**
 * <i0-component name="button" tag="ui-button" version="2.1.1">
 *
 * NAME: button
 * TAG: ui-button
 * VERSION: 2.1.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-button — a button for an action or a link, with variants, tones,
 * icons, picture faces, a hold press, and iris or spotlight hovers.
 * Inner native button or anchor carries data-variant, data-tone, and
 * data-size; the component sheet is structure only. text and the
 * default slot are both supported. text is rendered beside the slot.
 * The slot wins when it has words; whitespace-only light DOM does not
 * count. <ui-button>Save</ui-button> needs no state. An empty face
 * hides the label so an icon-only button gains no gap. Visible text
 * names the control. aria is the screen-reader object. aria.label
 * overrides that name. An icon-only control with no aria.label uses a
 * text tooltip as its name. Pressed, disabled, expanded and haspopup
 * stay on the component. Tooltip rides state onto the inner control,
 * not a host tooltip= attribute. href renders a real <a> so
 * modifier-click and middle-click work. image covers the face with a
 * picture and gradient paints a CSS gradient, over the picture when
 * both are set; the words take a light ink on that art in every theme.
 * hoverVariant is wash (default), iris or spotlight. iris grows a
 * circle of fill from where the pointer came in and draws it back
 * toward where it left. spotlight dims a picture or gradient face and a
 * soft light follows the pointer to show it at full brightness, fading
 * in where the pointer comes in and out where it leaves; a plain face
 * takes a soft glow in its own ink. The variant link and a fill of
 * inset or core keep the wash. A touch never opens either. blur gives a
 * see-through face a glass blur: true is the house 3px, a number is
 * pixels, and a px, rem or em length is used as given, even inside a
 * container that turns the button glass off; an opaque solid, a picture
 * face and a link take none.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-button>Save</ui-button>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIButton } from './index.js';
 *   const host = new UIButton();
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * button:click { href:string or undefined }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import {
	classList,
	composeAria,
	focusControl,
	SlotText,
	WebComponent,
} from 'uwc';
import { blank, textOf } from 'uwc/core/format/text.js';
import { holdDuration, HoldPress } from 'uwc/core/gestures/holdPress.js';
import { pictureUrl } from 'uwc/core/media/pictureUrl.js';
import { tooltipName } from 'uwc/core/tooltips/tooltip-service.js';
import {
	isFalse,
	isFiniteNumber,
	isString,
	isTrue,
} from 'uwc/core/utilities.js';
import { UIIcon } from 'uwc/icon/index.js';
const BUTTON_OWNED_ARIA = [
	'pressed',
	'disabled',
	'expanded',
	'haspopup',
];
const GRADIENT_START = /^(?:repeating-)?(?:linear|radial|conic)-gradient\(/i;
/* A gradient never needs a quote or a url(): either one could fetch. */
const GRADIENT_FETCH = /url\(|["']/i;
/**
 * The gradient a face may paint: text that opens with a CSS gradient and
 * holds nothing that fetches, so the picture stays the one thing a face
 * loads. Several gradients, comma-separated, stack as layers. Anything else
 * is ''.
 * @param {*} value - A gradient state value.
 * @returns {string} The gradient, trimmed, or ''.
 */
export function gradientLayer(value) {
	const text = textOf(value).trim();
	if (GRADIENT_START.test(text) && !GRADIENT_FETCH.test(text)) {
		return text;
	}
	return '';
}
/**
 * The aria-pressed value for a `pressed` state. true and 'true' are on; false
 * and 'false' are off and still render, so an off toggle keeps its toggle
 * role. Anything else is not a toggle.
 * @param {boolean|string|null|undefined} pressed - A `pressed` state value.
 * @returns {'true'|'false'|undefined} The attribute value, or undefined to omit it.
 */
export function pressedAttribute(pressed) {
	if (isTrue(pressed) || pressed === 'true') {
		return 'true';
	}
	if (isFalse(pressed) || pressed === 'false') {
		return 'false';
	}
	return undefined;
}
/**
 * Which parts a face shows. An explicit display wins. Otherwise an icon and
 * a label show both, an icon alone is icon, and anything else is label. An
 * icon-only face still has its label as the accessible name.
 * @param {string} display - '' (infer), 'icon', 'label' or 'icon-label'.
 * @param {string} icon - Icon name, or empty.
 * @param {string} label - Label text, or empty.
 * @returns {'icon'|'label'|'icon-label'} The parts to show.
 */
export function faceDisplay(display, icon, label) {
	if (display === 'icon' || display === 'label' || display === 'icon-label') {
		return display;
	}
	if (icon && label) {
		return 'icon-label';
	}
	if (icon) {
		return 'icon';
	}
	return 'label';
}
/**
 * The corner a button or a button cluster draws. circle: true is the older
 * disc flag, radius is the attribute, and anything else is the slight rounded
 * corner.
 * @param {object} state - The component's state: circle and radius.
 * @returns {'circle'|'square'|'rounded'} The corner.
 */
export function buttonRadius(state) {
	if (state.circle === true || state.radius === 'circle') {
		return 'circle';
	}
	if (state.radius === 'square') {
		return 'square';
	}
	return 'rounded';
}
/* A blur amount: digits, or digits with px, rem or em. Nothing else reaches the style. */
const BLUR_LENGTH = /^(\d+(?:\.\d+)?|\.\d+)(px|rem|em)?$/;
/**
 * The blur a see-through face takes behind it. true and 'true' are the house
 * slight glass, ''. A number of 0 or more is that many pixels, and so is a
 * string of digits; a string with px, rem or em is that length. Anything else,
 * a negative or another unit included, is off.
 * @param {*} value - A `blur` state value.
 * @returns {string|null} '' for the house glass, a CSS length, or null for off.
 */
export function buttonBlur(value) {
	if (isTrue(value) || value === 'true') {
		return '';
	}
	if (isFiniteNumber(value)) {
		return value >= 0 ? `${value}px` : null;
	}
	if (!isString(value)) {
		return null;
	}
	const match = BLUR_LENGTH.exec(value.trim());
	if (!match) {
		return null;
	}
	return `${match[1]}${match[2] ?? 'px'}`;
}
export class UIButton extends WebComponent {
	static url = import.meta.url;
	static styles = {
		button: './index.css',
	};
	/*
	 * Per-theme RULE overrides live in `./themes/{id}.css`, adopted into the
	 * shadow root by theme (unlayered, so they beat the uwc.base button module).
	 * Dark flattens the icon-variant hover — no wash, no border.
	 */
	static themes = ['dark'];
	static state = {
		tone: 'neutral',
		variant: 'solid',
		size: 'md',
		text: '',
		leadicon: '',
		trailicon: '',
		disabled: false,
		loading: false,
		fullwidth: false,
		// A long label runs onto more lines and the face grows with it. Off, the label stays on one line.
		wrap: false,
		// Radius style on the inner control: rounded (slight), square (none),
		// circle (a disc; a face with words grows square to fit them).
		// circle: true is the same as radius circle.
		radius: '',
		circle: false,
		// Icon-only glyph step. Empty lets the glyph track the button size.
		// Set only to override that. Renders data-icon-size.
		iconSize: '',
		// inset paints a core that grows to the border on hover. Empty is a
		// normal fill.
		fill: '',
		/*
		 * A blur behind a see-through face: ghost and icon at rest as well as
		 * under a pointer, the outline, and the neutral and subtle solids. true
		 * is the house slight glass (3px), a number is pixels, and a string is a
		 * px, rem or em length. Off leaves the face as it is: an outline or a
		 * neutral solid keeps its glass, and a ghost blurs only under a pointer.
		 * An opaque solid, a picture face and a link take none.
		 */
		blur: false,
		/*
		 * How the face answers a pointer. wash is the framework hover. iris is
		 * the core iris hover: the hover colour opens as a circle from where the
		 * pointer came in and closes toward where it went out. spotlight is the
		 * core spotlight hover: a soft light follows the pointer across the face
		 * and fades out where it leaves; on a face with art the art rests dimmed
		 * and the light shows it undimmed. A link and an inset or core fill keep
		 * wash.
		 */
		hoverVariant: 'wash',
		/*
		 * The face's art. image is a picture address: it covers the face,
		 * centred and cropped to its shape. gradient is a CSS gradient. With
		 * both, the gradient lies over the picture. A link takes neither.
		 */
		image: '',
		gradient: '',
		// Tooltip text — pass via `.tooltip` / `.state` (NOT a bare `tooltip=`
		// attribute). The global `tooltip=` behavior attaches to whatever element
		// carries it; a bare attribute lands on the HOST, but the inner <button> is
		// the innermost hover target and wins the tooltip service's "latest-entered"
		// race — so it must carry the text itself via `tooltip=${this.state.tooltip}`
		// below. Hence the text has to reach STATE. (`title` is a native HTMLElement
		// property — a `title=`/`.title=` binding sets the OS tooltip and never reaches
		// state, leaving this one empty; that's the trap this key name avoids.)
		tooltip: '',
		/*
		 * Screen-reader attributes. label overrides the computed name.
		 * Pressed, disabled, expanded and haspopup stay on the component.
		 */
		aria: {},
		// Forced tooltip SIDE (top|bottom|left|right). Empty = automatic, which
		// requests top and lets the engine flip/search. Rides the same inner
		// element as `tooltip` for the same reason: the <button> is the hover
		// target, so it must carry both halves or the side never reaches the
		// element the service looks up.
		tooltipPlacement: '',
		// The tooltip's follow arrow (tooltipArrow=), on the same inner element for the same reason.
		tooltipArrow: false,
		/*
		 * Press and hold (hold=): milliseconds the press must last before
		 * button:click fires. true is the default duration; 0 answers on a click.
		 * While it is on, a solid face is drawn as its outline and fills as the
		 * press runs. Ignored on a link variant and with href.
		 */
		hold: 0,
		// The side the hold fill comes from: start, end, top, bottom or center.
		holdFill: 'start',
		// Native Popover API invoker — must land on the real <button>, not a CE host
		// (light-dismiss + toggle race). Empty = attribute omitted.
		popoverTarget: '',
		// Optional expanded mirror for menu invokers (string 'true'|'false'|'').
		expanded: '',
		hasPopup: '',
		// Toggle state. true or false makes the <button> a toggle button
		// (aria-pressed); null keeps it a plain button. The consumer flips it:
		// ui-button never does, so a refused toggle cannot show the wrong state.
		pressed: null,
		// Host tabIndex never reaches the inner <button>/<a>. Forward it so a
		// consumer can make that control -1 or 0. Default 0 matches a native button.
		tabIndex: 0,
		// When set, render a real <a data-variant> (⌘-click / middle-click work).
		href: '',
		target: '',
	};
	constructor(state = {}, config = {}) {
		super(state, {
			...config,
			tooltips: config.tooltips ?? Boolean((state ?? {}).tooltip),
		});
	}
	/**
	 * Computed name. Visible text names the control, so this is empty then.
	 * An icon-only control uses a text tooltip. The author's aria.label is applied later.
	 * @returns {string|undefined} Accessible name, or undefined to omit it.
	 */
	accessibleLabel() {
		if (this.hasVisibleText()) {
			return undefined;
		}
		return tooltipName(this.state.tooltip, '') || undefined;
	}
	/**
	 * Screen-reader attributes for the inner control. Owned keys stay the
	 * component's, including an off toggle's pressed value.
	 * @returns {object} Normalized aria suffix map.
	 */
	ariaAttributes() {
		const computed = {
			label: this.accessibleLabel(),
			expanded: this.state.expanded || undefined,
			haspopup: this.state.hasPopup || undefined,
		};
		if (!this.state.href) {
			computed.pressed = this.pressedState();
		}
		if (this.state.href) {
			computed.disabled = this.state.disabled || this.state.loading ? 'true' : 'false';
		} else if (this.state.disabled || this.state.loading) {
			computed.disabled = 'true';
		}
		return composeAria(computed, this.state.aria, BUTTON_OWNED_ARIA);
	}
	/* Slotted words beside state text. The controller owns the fill flag. */
	slotText = new SlotText(this);
	/*
	 * True when the face shows words: non-blank state text, or a default
	 * slot that holds words. Whitespace-only light DOM is not words.
	 */
	hasVisibleText() {
		return this.slotText.hasWords(this.state.text);
	}
	/*
	 * The label stays a hidden attribute (keep:slot): it wraps the default slot,
	 * whose slotchange tells slotText whether the face has words, so an absent
	 * label could never return for slotted words.
	 */
	hideLabel() {
		return !this.hasVisibleText();
	}
	/*
	 * State text sits beside the slot. A slot that holds words wins, so
	 * the state text is left out.
	 */
	faceText() {
		return this.slotText.face(this.state.text);
	}
	onRendered() {
		this.slotText.sync(this.refs.label_slot);
	}
	// A button that left the page does not answer a press that was still down.
	onDisconnect() {
		this.cancelHold();
	}
	handleLabelSlot(domEvent) {
		this.slotText.sync(domEvent.target);
	}
	/*
	 * Lead/trail render as ELEMENTS via htmlElement, never as ^html strings —
	 * a string-built `<ui-icon name="x">` carries a bare HTML attribute, which does
	 * not reach ui-icon's state (there is no attribute→state mirror), so the icon
	 * renders blank. As an element it takes the `.state.name=` channel instead.
	 */
	renderLead() {
		if (this.state.loading) {
			return this.htmlElement`<span class="button-spinner" aria-hidden="true"></span>`;
		}
		if (this.state.leadicon) {
			return this.htmlElement`<ui-icon class="button-icon lead" .state.name=${this.state.leadicon} .state.size=${'sm'}></ui-icon>`;
		}
		return '';
	}
	renderTrail() {
		if (this.state.trailicon) {
			return this.htmlElement`<ui-icon class="button-icon trail" .state.name=${this.state.trailicon} .state.size=${'sm'}></ui-icon>`;
		}
		return '';
	}
	/*
	 * Hidden until a button-group sets --button-group-seam. The inner
	 * control already spends ::before and ::after on the ripple and the
	 * state layer, so the seam is a real node, same as ui-split-button.
	 */
	renderSeam() {
		return this.htmlElement`<span class="button-seam" aria-hidden="true"></span>`;
	}
	/*
	 * ::before is the ripple and ::after is the state layer. A radial
	 * gradient is always a circle, so it cannot follow square or rounded.
	 * This node inherits the control radius and the stylesheet scales it
	 * to the border. Absent unless the face is icon-only and fill is inset
	 * or core.
	 */
	renderInset() {
		if (!this.fillValue() || !isTrue(this.iconic())) {
			return '';
		}
		return this.htmlElement`<span class="button-inset" aria-hidden="true"></span>`;
	}
	/*
	 * A link has no face to fill, and an inset or core fill is already the
	 * hover, so neither takes the iris.
	 */
	irisOn() {
		return this.state.hoverVariant === 'iris' && this.state.variant !== 'link' && !this.fillValue();
	}
	// The lane the core iris paints its circle in. Absent unless the iris is on.
	renderIris() {
		if (!this.irisOn()) {
			return '';
		}
		return this.htmlElement`<span class="button-iris" data-iris-lane aria-hidden="true"></span>`;
	}
	/*
	 * The art's layers, top first: the gradient over the picture, either one
	 * alone, or '' for a face with none. A link has no face to fill.
	 */
	artLayers() {
		if (this.state.variant === 'link') {
			return '';
		}
		const layers = [];
		const gradient = gradientLayer(this.state.gradient);
		if (gradient) {
			layers.push(gradient);
		}
		if (!blank(this.state.image)) {
			layers.push(`${pictureUrl(textOf(this.state.image).trim())} center / cover no-repeat`);
		}
		return layers.join(', ');
	}
	artOn() {
		return this.artLayers() !== '';
	}
	// The sheet decides which faces honour data-blur, so a link and an opaque solid carry it and draw nothing.
	blurOn() {
		return buttonBlur(this.state.blur) !== null;
	}
	/*
	 * An object, never a string or '': the style spot then writes and clears
	 * only its own keys, and the point a hover behavior writes inline on the
	 * same control stays. A blur amount rides --button-glass-filter, which
	 * outranks the sheet's house glass. Art is opaque, so it writes none and the
	 * art rule's none holds.
	 */
	faceStyle() {
		const art = this.artLayers();
		const amount = buttonBlur(this.state.blur);
		return {
			'--button-art': art || null,
			'--button-glass-filter': amount && art === '' ? `blur(${amount})` : null,
		};
	}
	/*
	 * The art node, the first child of the face, so a hover lane painted
	 * after it lies over it. The framework button module paints it.
	 */
	renderArt() {
		if (!this.artOn()) {
			return '';
		}
		return this.htmlElement`<span class="button-art" aria-hidden="true"></span>`;
	}
	// A link has no face to light, and an inset or core fill is already the hover.
	spotlightOn() {
		return this.state.hoverVariant === 'spotlight' && this.state.variant !== 'link' && !this.fillValue();
	}
	/*
	 * The lane the core spotlight paints its light in, and the art the light
	 * shows undimmed. A face with no art leaves that node empty, so the light
	 * is only its glow. Absent unless the spotlight is on.
	 */
	renderSpotlight() {
		if (!this.spotlightOn()) {
			return '';
		}
		return this.htmlElement`<span class="button-spotlight" data-spotlight-lane aria-hidden="true"><span data-spotlight-beam><span data-spotlight-art></span></span></span>`;
	}
	/*
	 * htmlElement so the text is escaped. The face is read here, not as a
	 * bare method ref: a same-function spot is skipped, and the slot fill
	 * is not state, so only a new value patches on invalidateRender.
	 */
	renderLabel() {
		return this.htmlElement`<span class="button-label" #label ?hidden=${this.hideLabel()}>${this.faceText()}<slot #label_slot @slotchange=${this.handleLabelSlot}></slot></span>`;
	}
	handleClick(domEvent) {
		if (this.state.disabled || this.state.loading) {
			domEvent.preventDefault();
			domEvent.stopImmediatePropagation();
			return;
		}
		this.emit('button:click', {
			href: this.state.href || undefined,
		});
	}
	// A link has no face to fill, so it never holds.
	holds() {
		return this.state.variant !== 'link' && holdDuration(this.state.hold) > 0;
	}
	holdValue() {
		return this.holds() ? this.state.hold : 0;
	}
	holdFillValue() {
		const side = this.state.holdFill;
		if (side === 'end' || side === 'top' || side === 'bottom' || side === 'center') {
			return side;
		}
		return 'start';
	}
	// A hold fills the face, so a solid face is drawn as its outline while hold is on.
	variantValue() {
		const variant = this.state.variant || 'solid';
		if (variant === 'solid' && this.holds()) {
			return 'outline';
		}
		return variant;
	}
	// The slotted words, else the state text: what the face shows.
	holdWords() {
		return this.slotText.words() || this.state.text;
	}
	/*
	 * The hold fill is the face again, in the tone as a fill and its ink. The
	 * shared sheet uncovers it over the hold (data-hold-fill), so the words
	 * turn to the ink exactly where the fill has reached. Slotted lead and
	 * trail content is not repeated here. Absent unless hold is on.
	 */
	renderHoldFill() {
		if (!this.holds()) {
			return '';
		}
		return this.htmlElement`<span class="button-hold-fill" aria-hidden="true" data-hold-fill=${this.holdFillValue()}>
			<span class="button-hold-face">
				${this.holdLeadPart}
				${this.holdLabelPart()}
				${this.holdTrailPart}
			</span>
		</span>`;
	}
	/*
	 * Each part of the hold face is in the DOM only while it shows. The label
	 * is called, not a bare method ref: its words follow the slot fill, which
	 * is not state, so only a new value patches on invalidateRender.
	 */
	holdLeadPart() {
		if (!this.state.leadicon) {
			return '';
		}
		return this.htmlElement`<ui-icon class="button-icon lead" .state.name=${this.state.leadicon} .state.size=${'sm'}></ui-icon>`;
	}
	holdLabelPart() {
		if (this.hideLabel()) {
			return '';
		}
		return this.htmlElement`<span class="button-label">${this.holdWords()}</span>`;
	}
	holdTrailPart() {
		if (!this.state.trailicon) {
			return '';
		}
		return this.htmlElement`<ui-icon class="button-icon trail" .state.name=${this.state.trailicon} .state.size=${'sm'}></ui-icon>`;
	}
	/*
	 * The hold completed, or a click with no press answered (a screen
	 * reader's activate, host.click()). The gesture takes every click on the
	 * control while hold is on, so this is the one place a hold button answers.
	 */
	handleHold(domEvent) {
		domEvent.stopPropagation();
		if (this.state.disabled || this.state.loading) {
			return;
		}
		this.emit('button:click', {
			href: undefined,
		});
	}
	/**
	 * Stop a running hold and answer nothing. An owner calls it when it resets.
	 * @returns {void}
	 */
	cancelHold() {
		const control = this.refs.control;
		if (control) {
			HoldPress.reset(control);
		}
	}
	/*
	 * HTMLElement.click() on a custom element does not click descendants.
	 * The inner native control owns @click / handleClick; host.click() must
	 * reach it or agents and tests that click the host are silent. When href
	 * is set the inner node is an <a>, so a forwarded click may navigate.
	 */
	click() {
		const control = this.refs.control;
		if (control) {
			control.click();
		}
	}
	/*
	 * HTMLElement.focus() on the host does not enter the shadow, so a menu
	 * that returns focus to this button would land on the host and the
	 * inner control would never show focus.
	 */
	/**
	 * Move focus to the inner control.
	 * @param {FocusOptions} [options] - Native focus options.
	 * @returns {void}
	 */
	focus(options) {
		focusControl(this, this.refs.control, options);
	}
	pressedState() {
		return pressedAttribute(this.state.pressed);
	}
	/*
	 * Icon-only is a shape, not a variant. data-iconic keeps solid,
	 * outline, and ghost available on the same control.
	 */
	iconic() {
		return !this.hasVisibleText();
	}
	radiusValue() {
		return buttonRadius(this.state);
	}
	// inset is the core inside the face's ring; core is the same core with no ring.
	fillValue() {
		if (this.state.fill === 'inset' || this.state.fill === 'core') {
			return this.state.fill;
		}
		return undefined;
	}
	iconSizeValue() {
		const iconSize = this.state.iconSize;
		if (iconSize === 'xs' || iconSize === 'sm' || iconSize === 'md' || iconSize === 'lg' || iconSize === 'xl') {
			return iconSize;
		}
		return undefined;
	}
	controlClass() {
		return classList(
			() => {
				return this.state.disabled && 'is-disabled';
			},
			() => {
				return this.state.loading && 'is-loading';
			},
			() => {
				return this.state.fullwidth && 'is-full';
			},
			() => {
				return !this.hasVisibleText() && 'is-icon-only';
			},
			() => {
				return this.radiusValue() === 'circle' && 'is-circle';
			}
		);
	}
	render() {
		this.toggleAttribute('data-fullwidth', this.state.fullwidth === true);
		// Real anchor when href is set — native ⌘-click / middle-click / status URL.
		if (this.state.href) {
			this.html`
				<a
					part="button"
					#control
					data-variant=${this.state.variant || 'solid'}
					data-tone=${this.state.tone || 'neutral'}
					data-size=${this.state.size || 'md'}
					data-radius=${this.radiusValue()}
					data-icon-size=${this.iconSizeValue()}
					data-fill=${this.fillValue()}
					?data-iconic=${this.iconic()}
					?data-multiline=${this.state.wrap === true}
					?data-art=${this.artOn()}
					?data-picture-ground=${this.artOn()}
					?data-blur=${this.blurOn()}
					style=${this.faceStyle()}
					class=${this.controlClass()}
					href=${this.state.href}
					target=${this.state.target || undefined}
					rel=${this.state.target === '_blank' ? 'noopener noreferrer' : undefined}
					aria=${this.ariaAttributes()}
					tooltip=${this.state.tooltip}
					tooltipPlacement=${this.state.tooltipPlacement}
					tooltipArrow=${this.state.tooltipArrow}
					tabindex=${this.state.tabIndex}
					iris=${this.irisOn()}
					spotlight=${this.spotlightOn()}
					@click=${this.handleClick}>
					${this.renderArt()}
					${this.renderIris()}
					${this.renderSpotlight()}
					${this.renderInset()}
					${this.renderSeam}
					${this.renderLead}
					<slot name="lead"></slot>
					${this.renderLabel()}
					${this.renderTrail}
					<slot name="trail"></slot>
				</a>
			`;
			return;
		}
		this.html`
			<button
				part="button"
				#control
				data-variant=${this.variantValue()}
				data-tone=${this.state.tone || 'neutral'}
				data-size=${this.state.size || 'md'}
				data-radius=${this.radiusValue()}
				data-icon-size=${this.iconSizeValue()}
				data-fill=${this.fillValue()}
				?data-iconic=${this.iconic()}
				?data-multiline=${this.state.wrap === true}
				?data-art=${this.artOn()}
				?data-picture-ground=${this.artOn()}
				?data-blur=${this.blurOn()}
				style=${this.faceStyle()}
				class=${this.controlClass()}
				?disabled=${this.state.disabled || this.state.loading}
				aria=${this.ariaAttributes()}
				tooltip=${this.state.tooltip}
				tooltipPlacement=${this.state.tooltipPlacement}
				tooltipArrow=${this.state.tooltipArrow}
				hold=${this.holdValue()}
				popovertarget=${this.state.popoverTarget || undefined}
				tabindex=${this.state.tabIndex}
				iris=${this.irisOn()}
				spotlight=${this.spotlightOn()}
				@click=${this.handleClick}
				@hold=${this.handleHold}>
				${this.renderArt()}
				${this.renderIris()}
				${this.renderSpotlight()}
				${this.renderInset()}
				${this.renderSeam}
				${this.renderLead}
				<slot name="lead"></slot>
				${this.renderLabel()}
				${this.renderTrail}
				<slot name="trail"></slot>
				${this.renderHoldFill()}
			</button>
		`;
	}
}
customElements.define('ui-button', UIButton);
/* Re-export so a UIButton import also registers <ui-icon>. */
export { UIIcon };

