/**
 * <i0-component name="icon-tag" tag="ui-icon-tag" version="1.2.4">
 *
 * NAME: icon-tag
 * TAG: ui-icon-tag
 * VERSION: 1.2.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A tag: an icon in a cap filled with the tone and cut on a diagonal at
 * its end, then words on no fill, with a hairline border in the tone
 * around both. The words cut to one line with an ellipsis at either
 * end, and their tooltip shows all of them; the cap's tooltip says what
 * the icon stands for. With hold, the cap is a press-and-hold button
 * and the tone sweeps across the words until it fills the tag.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-icon-tag .state.icon=${'pencil'} .state.iconLabel=${'Editing'} .state.text=${'docs/components/global/menu/index.js'} .state.cut=${'start'} .state.tone=${'success'}></ui-icon-tag>
 *   <ui-icon-tag .state.icon=${'search'} .state.iconLabel=${'Searching'} .state.text=${'Searching for anchor'} .state.size=${'sm'}></ui-icon-tag>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * icon-tag:action { instant }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-badge
 * ui-status-cell
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/icon/index.js';
import { classList, WebComponent } from 'uwc';
import { blank, textOf } from 'uwc/core/format/text.js';
import { holdDuration, HoldPress } from 'uwc/core/gestures/holdPress.js';
// `<ui-icon-tag>` — the icon sits in a cap filled with the tone, cut on a
// diagonal at its end; the words stand beside it on no fill, and a hairline
// border in the tone runs around both. With hold, the cap is a button that
// must be held, and the tone sweeps across the words while it is.
export class UIIconTag extends WebComponent {
	static url = import.meta.url;
	static styles = {
		iconTag: './index.css',
	};
	static state = {
		// A Lucide name for the cap. Empty drops the cap.
		icon: '',
		// What the icon stands for (Editing): the cap's tooltip, and read before the words.
		iconLabel: '',
		text: '',
		// neutral, success, warning, danger, info or accent. Anything else is neutral.
		tone: 'neutral',
		// Any CSS colour. It wins over tone; empty keeps the tone's theme colour.
		color: '',
		// sm or md.
		size: 'md',
		// The words wrap instead of cutting to one line.
		wrap: false,
		// The end a cut line loses: end, or start to keep the end of a path in view.
		cut: 'end',
		// The words' hover text, a string or a rich card. Empty shows the words while they cut.
		tooltip: '',
		// Press and hold on the cap, in ms; true is the default duration. 0 keeps the tag passive.
		hold: 0,
		// What holding the cap does, its accessible name. Empty uses iconLabel, then the words.
		holdLabel: '',
		// How to use the cap, read after its name.
		holdHint: 'Press and hold',
		// Host tabIndex never reaches the cap. Forward it so a consumer can make the cap -1 or 0.
		tabIndex: 0,
	};
	onConnect() {
		super.onConnect();
		// A running press belongs to what the tag showed when it began.
		this.observe([
			'hold',
			'icon',
			'text',
		], this.cancelHold);
	}
	// A tag that left the page does not answer a press that was still down.
	onDisconnect() {
		this.cancelHold();
	}
	sizeAttr() {
		return this.state.size === 'sm' ? 'sm' : 'md';
	}
	iconSize() {
		return this.state.size === 'sm' ? 'xs' : 'sm';
	}
	// The cap takes a press only when it has a glyph to press.
	holds() {
		return holdDuration(this.state.hold) > 0 && !blank(this.state.icon);
	}
	// The passive cap. A held tag shows the press cap in its place.
	capHidden() {
		return blank(this.state.icon) || this.holds();
	}
	textHidden() {
		return blank(this.state.text);
	}
	textCut() {
		if (this.state.wrap === true) {
			return '';
		}
		return this.state.cut === 'start' ? 'truncate-start' : 'truncate';
	}
	// A set tooltip wins. Otherwise the words, unless they wrap and show in full.
	wordsTooltip() {
		if (this.state.wrap === true) {
			return this.state.tooltip || '';
		}
		return this.state.tooltip || textOf(this.state.text);
	}
	// What the icon stands for. Without a label the cap shows the words' tooltip.
	capTooltip() {
		return textOf(this.state.iconLabel) || this.wordsTooltip();
	}
	pressLabel() {
		return textOf(this.state.holdLabel) || textOf(this.state.iconLabel) || textOf(this.state.text);
	}
	// The fill reads the duration here: it is not inside the cap, where the gesture writes it.
	frameStyle() {
		return {
			'--icon-tag-color': textOf(this.state.color) || null,
			'--hold-duration': this.holds() ? `${holdDuration(this.state.hold)}ms` : null,
		};
	}
	/*
	 * The press cap is a ui-button and the hold= gesture sits on its host, so
	 * this sheet sees data-holding beside the words. The gesture takes every
	 * click, so the button never sends button:click. Absent unless hold is on.
	 */
	renderCap() {
		if (!this.holds()) {
			return '';
		}
		return this.htmlElement`<ui-button class="icon-tag-cap" #cap
			hold=${holdDuration(this.state.hold)}
			@hold=${this.handleHold}
			.state.leadicon=${this.state.icon}
			.state.iconSize=${this.iconSize()}
			.state.variant=${'ghost'}
			.state.size=${'xs'}
			.state.tooltip=${this.capTooltip()}
			.state.tabIndex=${this.state.tabIndex}
			.state.aria.label=${this.pressLabel()}
			.state.aria.description=${textOf(this.state.holdHint)}></ui-button>`;
	}
	/*
	 * The words again in the ink, on the tone, laid over the words. The
	 * sheet uncovers it from the cap's diagonal over the hold, so the words
	 * turn to the ink exactly where the tone has reached. Absent unless hold is on.
	 */
	renderFill() {
		if (!this.holds()) {
			return '';
		}
		return this.htmlElement`<span class="icon-tag-fill" aria-hidden="true"><span class="icon-tag-copy" data-direction="row"><span class=${classList('icon-tag-text', this.textCut())}><bdi>${this.state.text}</bdi></span></span></span>`;
	}
	// The hold completed, or a click with no press answered (a screen reader's activate).
	handleHold(domEvent) {
		domEvent.stopPropagation();
		if (!this.holds()) {
			return;
		}
		this.emit('icon-tag:action', {
			instant: domEvent.detail?.instant === true,
		});
	}
	/**
	 * Stop a running press on the cap and answer nothing.
	 * @returns {void}
	 */
	cancelHold() {
		const cap = this.refs.cap;
		if (cap) {
			HoldPress.reset(cap);
		}
	}
	render() {
		this.html`
			<span class="icon-tag" data-direction="row" data-inline data-align="stretch"
				data-tone=${this.state.tone}
				data-size=${this.sizeAttr}
				style=${this.frameStyle}>
				${this.renderCap}
				${this.capPart}
				${this.wordsPart}
			</span>
		`;
	}
	// The passive cap is in the DOM only while the tag has an icon and is not held; a held tag has the press cap instead.
	capPart() {
		if (this.capHidden()) {
			return '';
		}
		return this.htmlElement`
			<span class="icon-tag-cap" data-direction="row" data-align="center" data-shrink="0" tooltip=${this.capTooltip}>
				<ui-icon .state.name=${this.state.icon} .state.size=${this.iconSize}></ui-icon>
				<span class="visually-hidden">${this.state.iconLabel}</span>
			</span>
		`;
	}
	// The words are in the DOM only while the tag has text.
	wordsPart() {
		if (this.textHidden()) {
			return '';
		}
		return this.htmlElement`
			<span class="icon-tag-words" data-direction="row" tooltip=${this.wordsTooltip}>
				<span class=${classList('icon-tag-text', this.textCut)}><bdi>${this.state.text}</bdi></span>
				${this.renderFill}
			</span>
		`;
	}
}
customElements.define('ui-icon-tag', UIIconTag);
