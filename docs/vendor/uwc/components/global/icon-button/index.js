/**
 * <i0-component name="icon-button" tag="ui-icon-button" version="2.1.1">
 *
 * NAME: icon-button
 * TAG: ui-icon-button
 * VERSION: 2.1.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-icon-button — A button that shows an icon. It is a thin
 * composition: a `<ui-button>` wrapping a `<ui-icon>`. Defaults to
 * variant `ghost` / tone `neutral` (dock, toolbar). Icon-only is
 * data-iconic on the inner button, not a variant. Size uses the same
 * steps as ui-button and changes the face; the glyph follows that face.
 * iconSize sets data-icon-size when the glyph should not follow. radius
 * is square, rounded, or circle (circle: true is circle). fill inset
 * grows a core that uses that radius to the border on hover; fill core
 * is that core with no ring. Solid, outline, ghost, and link paint the
 * same way they do on ui-button. A stored variant of icon renders as
 * ghost. A text tooltip names the button. hoverVariant is forwarded to
 * its ui-button. While it is iris the host carries data-hover-iris. A
 * hoverTone colours the circle (--iris-fill reads
 * --icon-button-hover-color), and the glyph-colour hover-tone rule
 * stands down.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-icon-button .state=${{ icon: 'settings', tooltip: 'Settings', variant: 'solid', tone: 'primary' }}></ui-icon-button>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { IconButtonBase } from './index.js';
 *   const host = new IconButtonBase({
 *     icon: 'settings',
 *     tooltip: 'Settings',
 *     variant: 'solid',
 *     tone: 'primary',
 *   });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import {
	classList,
	composeAria,
	focusControl,
	WebComponent,
} from 'uwc';
import { pressedAttribute } from 'uwc/button/index.js';
import { isTruthy } from 'uwc/core/utilities.js';
// Tones a glyph can take on hover; each reads its theme colour (--color-<tone>).
const HOVER_TONES = new Set([
	'danger',
	'warning',
	'success',
	'info',
]);
/*
 * `<ui-icon-button>` — a thin composition: a `<ui-button>` wrapping a `<ui-icon>`.
 * Defaults to variant `ghost` / tone `neutral` (dock, toolbar). Split-button and
 * other chrome can pass solid/outline + tone so the caret matches a primary.
 *
 * Configured by flat keys bound straight onto the children as direct
 * `.state.key=` reads. Style keys that ui-button already paints — variant,
 * tone, size, circle, fullwidth, loading, href, target — are forwarded
 * onto that inner control. Default chrome is ghost. data-iconic is the
 * icon-only shape, so solid, outline, and ghost all apply. A stored
 * variant of icon is ghost: icon is not a variant.
 *
 * The class is IconButtonBase because this module is both the shipped
 * element (`customElements.define('ui-icon-button', IconButtonBase)`) and
 * the extendable base (DockIconButton, toolbar / app-bar itemComponent).
 * The Base suffix is load-bearing, not naming debt — do not rename it to
 * UIIconButton. CATALOG_ALIASES maps IconButtonBase → UIIconButton.
 */
export class IconButtonBase extends WebComponent {
	static url = import.meta.url;
	static styles = {
		iconButton: './index.css',
	};
	static state = {
		active: false,
		// Reactive class set: callers seed it with a context token (e.g.
		// `new Set(['rail-icon-button'])`); runtime code adds/removes modifiers.
		classes: new Set(),
		icon: '',
		// Words beside the glyph. Empty stays icon-only.
		text: '',
		tooltip: '',
		/*
		 * Author aria. A text tooltip already names the button. Set label
		 * here when the tooltip is rich content, which is a card, not a
		 * name. Empty leaves the tooltip to name it.
		 */
		aria: {},
		// Forced tooltip side (top|bottom|left|right); empty keeps the automatic
		// placement. Forwarded to ui-button, which owns the hover target.
		tooltipPlacement: '',
		// The tooltip's follow arrow, forwarded the same way.
		tooltipArrow: false,
		size: 'md',
		tone: 'neutral',
		/*
		 * The tone the glyph takes on hover only: danger, warning, success or info.
		 * A destructive action reads as one before the click and stays quiet at rest.
		 */
		hoverTone: '',
		// Quiet face. solid and outline are the same knobs as ui-button.
		// icon is not a variant; a stored icon value renders as ghost.
		variant: 'ghost',
		// Same radius styles as ui-button. circle: true still means circle.
		radius: '',
		circle: false,
		// Empty: the glyph tracks the button size. A step sets data-icon-size.
		iconSize: '',
		// Draws the glyph filled, forwarded to ui-icon. A flip cross-fades the two.
		iconFilled: false,
		// inset: a core that grows to the border on hover.
		fill: '',
		// A blur behind a see-through face, forwarded to ui-button: true is the house 3px, a number or a length sets it.
		blur: false,
		// wash, iris or spotlight, forwarded to ui-button: iris opens the hover colour as a circle from the pointer.
		hoverVariant: 'wash',
		// Same paint knobs as ui-button. Empty href keeps a <button>.
		loading: false,
		fullwidth: false,
		href: '',
		target: '',
		animated: '',
		// Forwarded to ui-icon. '' is the house cross-fade. spring and pop are its presets.
		swap: '',
		disabled: false,
		emitName: 'icon-button:click',
		// Forwarded to the real <button> (native popover invoker + a11y).
		popoverTarget: '',
		expanded: '',
		hasPopup: '',
		// Toggle state, forwarded to ui-button as aria-pressed; null is not a toggle.
		pressed: null,
		// Forwarded onto ui-button so the inner control, not this host, is -1 or 0.
		tabIndex: 0,
	};
	constructor(state = {}, config = {}) {
		super(state, {
			...config,
			tooltips: config.tooltips ?? true,
		});
	}
	onConnect() {
		super.onConnect();
		// Host-level `data-active` and `data-pressed` — reflected so parent CSS
		// (dock, toolbar, a row of toggles) can paint the control via
		// `ui-icon-button[data-active]` or `[data-pressed]`. A component can't
		// `?attr` its own host in its own template, so this reflection is the one
		// sanctioned imperative host-decoration path. It runs before the first
		// render, so a control that starts pressed is painted pressed and no
		// transition plays into it.
		this.observe([
			'active',
			'pressed',
			'fullwidth',
			'hoverTone',
			'hoverVariant',
		], this.syncHostFlags, {
			immediate: true,
		});
	}
	syncHostFlags() {
		this.toggleAttribute('data-active', isTruthy(this.state.active));
		this.toggleAttribute('data-pressed', pressedAttribute(this.state.pressed) === 'true');
		// The inner ui-button stretches to this host. The host has to stretch too,
		// or fullwidth only fills a shrink-wrapped icon.
		this.toggleAttribute('data-fullwidth', this.state.fullwidth === true);
		const hoverTone = this.hostHoverTone();
		if (HOVER_TONES.has(hoverTone)) {
			this.setAttribute('data-hover-tone', hoverTone);
		} else {
			this.removeAttribute('data-hover-tone');
		}
		// Under the iris, hoverTone colours the circle instead of the glyph.
		this.toggleAttribute('data-hover-iris', this.state.hoverVariant === 'iris');
	}
	/*
	 * The hover tone the host reflects. A subclass whose face would hide the
	 * tone returns '' here, so the flag is decided before it is written.
	 */
	hostHoverTone() {
		return this.state.hoverTone;
	}
	/**
	 * Aria forwarded to ui-button. Only the author's aria. An empty label
	 * is omitted, so a text tooltip still names the control.
	 * @returns {object} Normalized aria suffix map.
	 */
	iconAria() {
		return composeAria({}, this.state.aria, null);
	}
	/*
	 * HTMLElement.click() on this host does not click the inner ui-button.
	 * That button already forwards to the native control. A group or a test
	 * that clicks the icon-button host must land there or the press is silent.
	 */
	click() {
		const button = this.refs.button;
		if (button) {
			button.click();
		}
	}
	/**
	 * Move focus to the inner control.
	 * @param {FocusOptions} [options] - Native focus options.
	 * @returns {void}
	 */
	focus(options) {
		focusControl(this, this.refs.button, options);
	}
	/*
	 * Variant is the paint (ghost, solid, outline, link). icon was the
	 * old icon-only variant. The shape is data-iconic on ui-button.
	 */
	buttonVariant() {
		const variant = this.state.variant;
		if (!variant || variant === 'icon') {
			return 'ghost';
		}
		return variant;
	}
	// The tone ui-button paints. A subclass overrides it to give a state its own.
	buttonTone() {
		return this.state.tone || 'neutral';
	}
	/*
	 * The button size is the face. The glyph stays on the icon default
	 * unless iconSize names its own step.
	 */
	glyphSize() {
		const iconSize = this.state.iconSize;
		if (iconSize === 'xs' || iconSize === 'sm' || iconSize === 'md' || iconSize === 'lg' || iconSize === 'xl') {
			return iconSize;
		}
		return 'md';
	}
	handleActivate() {
		if (this.state.disabled || this.state.loading) {
			return;
		}
		const {
			id, icon, active, pressed,
		} = this.state;
		this.emit(this.state.emitName || 'icon-button:click', {
			id,
			icon,
			active,
			pressed,
		});
	}
	render() {
		this.html`
			<ui-button #button class=${classList('icon-button', this.state.classes, {
				active: this.state.active,
			})}
				exportparts="button"
				.state.variant=${this.buttonVariant}
				.state.tone=${this.buttonTone}
				.state.size=${this.state.size || 'md'}
				.state.text=${this.state.text}
				.state.radius=${this.state.radius}
				.state.circle=${this.state.circle}
				.state.iconSize=${this.state.iconSize}
				.state.fill=${this.state.fill}
				.state.blur=${this.state.blur}
				.state.hoverVariant=${this.state.hoverVariant}
				.state.loading=${this.state.loading}
				.state.fullwidth=${this.state.fullwidth}
				.state.href=${this.state.href}
				.state.target=${this.state.target}
				.state.disabled=${this.state.disabled}
				.state.tooltip=${this.state.tooltip}
				.state.aria=${this.iconAria()}
				.state.tooltipPlacement=${this.state.tooltipPlacement}
				.state.tooltipArrow=${this.state.tooltipArrow}
				.state.popoverTarget=${this.state.popoverTarget}
				.state.expanded=${this.state.expanded}
				.state.hasPopup=${this.state.hasPopup}
				.state.pressed=${this.state.pressed}
				.state.tabIndex=${this.state.tabIndex}
				@button:click=${this.handleActivate}>
				${this.glyphPart}
			</ui-button>
		`;
	}
	// The glyph is in the DOM only while the button is not loading: the button's own spinner takes its place.
	glyphPart() {
		if (this.state.loading) {
			return '';
		}
		return this.htmlElement`<ui-icon slot="lead" .state.name=${this.state.icon} .state.size=${this.glyphSize()} .state.animated=${this.state.animated} .state.swap=${this.state.swap} .state.filled=${this.state.iconFilled === true}></ui-icon>`;
	}
}
customElements.define('ui-icon-button', IconButtonBase);
