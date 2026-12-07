/**
 * <i0-component name="copy-button" tag="ui-copy-button" version="2.0.3">
 *
 * NAME: copy-button
 * TAG: ui-copy-button
 * VERSION: 2.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Copies a value to the clipboard and flashes a check, as an icon, as
 * words, or as both. A successful copy swaps to a check and copiedText,
 * then reverts. hoverVariant is wash or iris. A link keeps the wash.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-copy-button .state.value=${'0x9f3a'} .state.display=${'both'}></ui-copy-button>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UICopyButton } from './index.js';
 *   const host = new UICopyButton({
 *     value: '0x9f3a',
 *     display: 'both',
 *   });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * copy-button:copy { value:string }
 * copy-button:error { value:string }
 * toast:notify { message:string, itemType:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { syncSlotPresence, WebComponent } from 'uwc';
import { isNull, isString, isUndefined } from 'uwc/core/utilities.js';
const DEFAULT_DELAY_MS = 1200;
/**
 * @param {unknown} text - A label candidate.
 * @param {string} fallback - Used when text is missing or blank.
 * @returns {string} The label to show or announce.
 */
function labelOr(text, fallback) {
	if (isString(text) && text !== '') {
		return text;
	}
	return fallback;
}
// The glyph grows with the button: xs and sm keep the small glyph.
const GLYPH_SIZES = new Map([
	[
		'md',
		'sm',
	],
	[
		'lg',
		'md',
	],
]);
// Button tones that paint the face in their own colour; the check keeps the face's ink there.
const INKED_TONES = new Set([
	'primary',
	'success',
	'warning',
	'danger',
]);
/**
 * Shared button rules match any button that carries data-variant or data-size,
 * and an empty attribute still matches. Unset stays off the element so a copy
 * control without a variant does not pick up button chrome.
 * @param {unknown} token - Caller variant or size.
 * @returns {string|undefined} The token, or undefined to omit the attribute.
 */
function buttonToken(token) {
	if (isString(token) && token !== '') {
		return token;
	}
	return undefined;
}
export class UICopyButton extends WebComponent {
	static url = import.meta.url;
	static styles = {
		copyButton: './index.css',
	};
	static state = {
		value: '',
		display: 'both',
		text: 'Copy',
		copiedText: 'Copied',
		delay: DEFAULT_DELAY_MS,
		toast: false,
		toastMessage: '',
		/*
		 * Empty omits the attribute. solid/md would paint button chrome on
		 * every existing copy control.
		 */
		variant: '',
		size: '',
		// The framework button tone (primary, neutral, success, warning, danger, subtle). Empty omits it.
		tone: '',
		// wash or iris: iris opens the hover colour as a circle from the pointer. A link keeps wash.
		hoverVariant: 'wash',
		// start leads with the glyph; end trails it after the words.
		iconPosition: 'start',
		/*
		 * Chrome flash. Not a caller flag: a parent that stamps this onto its
		 * own items would write owner state into the caller's row.
		 */
		copied: false,
		// True while the default slot holds a value. The slot writes it; not a caller flag.
		slotted: false,
	};
	/* One handle. A second success calls run() and the previous fire is dropped. */
	flashTimer = null;
	onConnect() {
		this.observe('copied', this.syncCopiedAttr, {
			immediate: true,
		});
	}
	beforeRender() {
		this.syncCopiedAttr();
	}
	/**
	 * Host flag for the label cross-fade. The observer writes it inside the
	 * state change, before paint.
	 */
	syncCopiedAttr() {
		this.toggleAttribute('data-copied', this.state.copied === true);
	}
	onDisconnect() {
		if (this.state.copied === true) {
			this.state.copied = false;
		}
		/*
		 * Subscriptions are already cleared, so the copied observer does not
		 * run for this write. Reflect the reset directly.
		 */
		this.syncCopiedAttr();
	}
	/**
	 * @returns {number} Flash length in milliseconds.
	 */
	flashMs() {
		const raw = Number(this.state.delay);
		if (Number.isFinite(raw) && raw >= 0) {
			return raw;
		}
		return DEFAULT_DELAY_MS;
	}
	/**
	 * @returns {'icon'|'text'|'both'} Normalised display mode.
	 */
	displayMode() {
		const mode = this.state.display;
		if (mode === 'icon' || mode === 'text') {
			return mode;
		}
		return 'both';
	}
	/*
	 * Icon mode has no visible label, so the labels stay out.
	 */
	labelsHidden() {
		return this.displayMode() === 'icon';
	}
	/*
	 * The face is the glyph alone: icon mode with nothing slotted. With a
	 * variant that is the framework's icon-only face (data-iconic), a square
	 * of the size step, and the glyph sits in its middle. A slotted value is
	 * the face's words, so the face keeps the value's width.
	 */
	iconOnly() {
		return this.labelsHidden() && this.state.slotted !== true;
	}
	/**
	 * @returns {boolean} Text mode has no glyph.
	 */
	iconHidden() {
		return this.displayMode() === 'text';
	}
	/**
	 * @returns {string} Glyph while the flash is on or off.
	 */
	glyphName() {
		if (this.state.copied === true) {
			return 'check';
		}
		return 'copy';
	}
	/**
	 * The success green while the check shows, on a face that has no tone
	 * of its own: bare, neutral, subtle or muted. A face painted in primary,
	 * success, warning or danger keeps its own ink for the check, which reads
	 * on that face; a green check would sit on a green, white, amber or red
	 * fill, or beside a tone it does not match.
	 * @returns {string} The glyph's ui-icon tone.
	 */
	glyphTone() {
		if (this.state.copied !== true) {
			return 'default';
		}
		if (buttonToken(this.state.variant) && INKED_TONES.has(this.hitTone())) {
			return 'default';
		}
		return 'success';
	}
	/**
	 * Icon-only has no visible name. Text and both already show the label,
	 * so an aria-label there would hide the slotted value.
	 * @returns {string|undefined} Accessible name, or undefined to omit it.
	 */
	accessibleName() {
		if (this.displayMode() !== 'icon') {
			return undefined;
		}
		return labelOr(this.state.text, 'Copy');
	}
	/**
	 * @returns {string} Polite announcement. Empty when the flash is off.
	 */
	statusText() {
		if (this.state.copied === true) {
			return labelOr(this.state.copiedText, 'Copied');
		}
		return '';
	}
	/**
	 * @returns {string} toast:notify message.
	 */
	toastText() {
		return labelOr(this.state.toastMessage, labelOr(this.state.copiedText, 'Copied'));
	}
	/**
	 * @returns {string} Clipboard payload.
	 */
	copyValue() {
		const raw = this.state.value;
		if (isNull(raw) || isUndefined(raw)) {
			return '';
		}
		return String(raw);
	}
	/**
	 * An empty slot is still a flex item, and the row gap would open beside
	 * the icon. The slot is the wrapper, so presence hides it. An empty host
	 * attribute skips a host flag.
	 * @param {Event} slotEvent - slotchange on the default slot.
	 */
	onContentSlot(slotEvent) {
		const slot = slotEvent.currentTarget;
		this.state.slotted = syncSlotPresence(this, slot, slot, '');
	}
	/**
	 * @param {UICopyButton} component - Timer callback receives the owner.
	 */
	clearCopied(component) {
		component.state.copied = false;
	}
	armFlash() {
		const delayMs = this.flashMs();
		const timer = this.flashTimer ??= this.createTimeout(this.clearCopied, delayMs);
		timer.run(this.clearCopied, delayMs);
	}
	async handleClick() {
		const value = this.copyValue();
		const accepted = await this.copyTextAndToast(value, {
			toast: this.state.toast === true,
			message: this.toastText(),
		});
		if (this.isConnected !== true) {
			return;
		}
		if (accepted !== true) {
			this.emit('copy-button:error', {
				value,
			});
			return;
		}
		this.state.copied = true;
		this.emit('copy-button:copy', {
			value,
		});
		this.armFlash();
	}
	/*
	 * The glyph alone sits in the middle of its square. With words, slotted or
	 * the labels, the row ends on them, so a copy stretched across a cell (a
	 * ui-detail-list value) keeps its value at the cell's end.
	 */
	hitJustify() {
		return this.iconOnly() ? 'center' : 'end';
	}
	/*
	 * A variant puts the hit on the framework button, which paints its face
	 * only with a size and a tone. Unset, a variant brings md and neutral; with
	 * no variant both stay off, so a bare copy control keeps no chrome.
	 */
	hitSize() {
		const size = buttonToken(this.state.size);
		if (size) {
			return size;
		}
		return buttonToken(this.state.variant) ? 'md' : undefined;
	}
	hitTone() {
		const tone = buttonToken(this.state.tone);
		if (tone) {
			return tone;
		}
		return buttonToken(this.state.variant) ? 'neutral' : undefined;
	}
	irisOn() {
		return this.state.hoverVariant === 'iris' && this.state.variant !== 'link';
	}
	// The lane the core iris paints its circle in. Absent unless the iris is on.
	renderIris() {
		if (!this.irisOn()) {
			return '';
		}
		return this.htmlElement`<span class="copy-iris" data-iris-lane aria-hidden="true"></span>`;
	}
	glyphSize() {
		return GLYPH_SIZES.get(this.hitSize()) ?? 'xs';
	}
	// The idle and the done words are in the DOM only when the display shows words.
	labelsPart() {
		if (this.labelsHidden()) {
			return '';
		}
		return this.htmlElement`
			<span class="copy-labels">
				<span class="copy-label" data-phase="idle" data-collapse="inline" ?data-open=${this.state.copied !== true} ?aria-hidden=${this.state.copied === true}><span data-collapse-inner>${this.state.text}</span></span>
				<span class="copy-label" data-phase="done" data-collapse="inline" ?data-open=${this.state.copied === true} ?aria-hidden=${this.state.copied !== true}><span data-collapse-inner>${this.state.copiedText}</span></span>
			</span>
		`;
	}
	// The glyph is in the DOM only when the display shows an icon.
	glyphPart() {
		if (this.iconHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-icon
				class="copy-glyph"
				aria-hidden="true"
				.state.name=${this.glyphName}
				.state.size=${this.glyphSize}
				.state.tone=${this.glyphTone}
				.state.swap=${'pop'}>
			</ui-icon>
		`;
	}
	render() {
		this.html`
			<button
				type="button"
				part="hit"
				class="copy-hit"
				data-variant=${buttonToken(this.state.variant)}
				data-size=${this.hitSize}
				data-tone=${this.hitTone}
				data-icon-position=${this.state.iconPosition === 'end' ? 'end' : 'start'}
				?data-iconic=${this.iconOnly}
				data-direction="row"
				data-align="center"
				data-justify=${this.hitJustify}
				data-gap="xs"
				aria-label=${this.accessibleName()}
				iris=${this.irisOn()}
				@click=${this.handleClick}>
				${this.renderIris()}
				<slot class="copy-slot" @slotchange=${this.onContentSlot}></slot>
				${this.labelsPart}
				${this.glyphPart}
			</button>
			<span class="copy-status visually-hidden" aria-live="polite" aria-atomic="true">${this.statusText()}</span>
		`;
	}
}
customElements.define('ui-copy-button', UICopyButton);
