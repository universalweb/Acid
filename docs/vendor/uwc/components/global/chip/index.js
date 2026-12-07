/**
 * <i0-component name="chip" tag="ui-chip" version="1.6.0">
 *
 * NAME: chip
 * TAG: ui-chip
 * VERSION: 1.6.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-chip — an interactive pill. Distinct from ui-badge (a passive
 * status pill): a chip can be CLICKED to toggle selected (filter chips)
 * and/or REMOVED via a trailing control (input/token chips), and
 * carries a leading slot for an avatar/icon. The remove is a
 * ui-icon-button in the chip's own ink. removeText names that control.
 * Empty is Remove and the chip's words. Shares badge's tone/size
 * vocabulary but owns its own behavior. A chip is never wider than the
 * box it sits in: text longer than that is cut with an ellipsis and the
 * remove control stays inside the pill. A chip that fits keeps its full
 * width. The check is built only while the chip is selected and
 * interactive, and kept for the next selection. A chip joins a form
 * only while it is interactive, a selected chip submits its value the
 * way a checkbox does, and its HTML default attribute is selected.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-chip .state.text=${'Red'} .state.value=${'red'} .state.removable=${true}
 *     @chip:remove=${this.handleRemove}></ui-chip>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIChip } from './index.js';
 *   const chip = new UIChip({ text: 'Red', value: 'red', removable: true });
 *   document.body.append(chip);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * chip:click { value:string, selected }
 * chip:remove { value:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-03
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import 'uwc/icon-button/index.js';
import { CheckableControl, SlotText } from 'uwc';
import { hasFocusWithin } from 'uwc/core/dom/focus.js';
import { mergeObserved } from 'uwc/core/forms/formControl.js';
import { isNumber, isString } from 'uwc/core/utilities.js';
// The remove's glyph step at each chip size, so the x keeps to the size of the words. The sheet's --chip-remove-glyph is the same step.
const REMOVE_GLYPH_STEPS = {
	sm: 'xs',
	md: 'sm',
	lg: 'md',
};
export class UIChip extends CheckableControl {
	static checkedKey = 'selected';
	static url = import.meta.url;
	static styles = {
		chip: './index.css',
	};
	static state = {
		text: '',
		value: '',
		tone: 'neutral',
		size: 'md',
		removable: false,
		// Empty names the remove control Remove and the chip's words.
		removeText: '',
		interactive: false,
		selected: false,
		disabled: false,
		/* True once the leading slot has a child. A shadow sheet's :has() cannot see slotted children, so slotchange sets this and the sheet reads it. */
		hasLeading: false,
		/* True while that child is a ui-icon: a glyph, drawn smaller than a disc and centred in the start cap. */
		leadingGlyph: false,
	};
	/* Slotted words beside state text. The controller owns the fill flag. */
	slotText = new SlotText(this);
	/**
	 * The form attributes, plus interactive.
	 * @returns {string[]} The observed attribute names.
	 */
	static get observedAttributes() {
		return mergeObserved(super.observedAttributes, ['interactive']);
	}
	/**
	 * Reflected keys, then interactive when its attribute is set.
	 * @returns {void}
	 */
	seedFormAttributes() {
		super.seedFormAttributes();
		if (this.hasAttribute('interactive')) {
			this.applyReflectedAttribute('interactive');
		}
	}
	/**
	 * The flag follows the attribute. Every other name stays on the base.
	 * @param {string} attributeName - The attribute that changed.
	 * @returns {void}
	 */
	applyFormAttribute(attributeName) {
		if (attributeName === 'interactive') {
			this.applyReflectedAttribute('interactive');
			return;
		}
		super.applyFormAttribute(attributeName);
	}
	/**
	 * A display chip submits nothing. A pressable chip joins the form.
	 * @returns {boolean} Whether this chip publishes.
	 */
	isFormControl() {
		return this.state.interactive === true && super.isFormControl();
	}
	/**
	 * The face a validation bubble focuses.
	 * @returns {HTMLElement|null} The press target, or null before render.
	 */
	validityAnchor() {
		return this.refs.face ?? null;
	}
	/**
	 * A chip that becomes pressable after connect starts publishing.
	 * @returns {void}
	 */
	onConnect() {
		super.onConnect();
		this.observe('interactive', this.syncFormControl);
	}
	handleClick() {
		if (this.state.interactive !== true || this.controlDisabled() === true) {
			return;
		}
		this.state.selected = !this.state.selected;
		this.emit('chip:click', {
			value: this.state.value,
			selected: this.state.selected,
		});
	}
	handleRemove(domEvent) {
		// Don't let the ✕ also trip the chip's own click/toggle.
		domEvent.stopPropagation();
		if (this.controlDisabled() === true) {
			return;
		}
		this.emit('chip:remove', {
			value: this.state.value,
		});
	}
	hoverToken() {
		return this.state.interactive ? 'wash' : '';
	}
	hideCheck() {
		return !(this.state.selected && this.state.interactive);
	}
	/*
	 * The check, built while the chip is selected and interactive, so a chip
	 * that is never selected holds none. It is kept for the next selection.
	 */
	checkFace() {
		if (this.hideCheck()) {
			return '';
		}
		return this.htmlElement`<span class="chip-check" aria-hidden="true">
			<ui-icon .state.name=${'check'} .state.size=${'sm'}></ui-icon>
		</span>`;
	}
	syncLeading() {
		const slot = this.refs.lead;
		const count = slot ? slot.assignedNodes().length : 0;
		const next = count > 0;
		if (this.state.hasLeading !== next) {
			this.state.hasLeading = next;
		}
		const glyph = slot?.assignedElements()[0]?.localName === 'ui-icon';
		if (this.state.leadingGlyph !== glyph) {
			this.state.leadingGlyph = glyph;
		}
	}
	/*
	 * True when the face shows words: non-blank state text, or a default
	 * slot that holds words. Whitespace-only light DOM is not words.
	 */
	hasVisibleText() {
		return this.slotText.hasWords(this.state.text);
	}
	/* The text span stays a hidden attribute (keep:slot): it wraps the label slot that slotText reads to decide whether the face shows words. */
	hideText() {
		return !this.hasVisibleText();
	}
	/*
	 * State text sits beside the slot. A slot that holds words wins, so
	 * the state text is left out.
	 */
	faceText() {
		return this.slotText.face(this.state.text);
	}
	handleTextSlot(domEvent) {
		this.slotText.sync(domEvent.target);
	}
	onRendered() {
		this.syncLeading();
		this.slotText.sync(this.refs.text_slot);
	}
	/*
	 * htmlElement so the text is escaped. The face is read here, not as a
	 * bare method ref: a same-function spot is skipped, and the slot fill
	 * is not state, so only a new value patches on invalidateRender.
	 */
	renderText() {
		return this.htmlElement`<span class="chip-text truncate" ?hidden=${this.hideText()}>${this.faceText()}<slot
			#text_slot @slotchange=${this.handleTextSlot}></slot></span>`;
	}
	hideRemove() {
		return !this.state.removable;
	}
	removeGlyphStep() {
		return REMOVE_GLYPH_STEPS[this.state.size] ?? 'sm';
	}
	/*
	 * A plain chip's face is not a tab stop, so the remove is. An interactive
	 * chip keeps the one stop on its face. A disabled chip answers neither.
	 */
	removeTabIndex() {
		if (this.state.interactive === true || this.controlDisabled() === true) {
			return -1;
		}
		return 0;
	}
	/**
	 * Move focus to the remove control.
	 * ui-icon-button forwards focus() to the inner button, and that button
	 * forwards it to the native control.
	 * @returns {boolean} True when focus landed inside this chip.
	 */
	focusRemove() {
		if (this.hideRemove()) {
			return false;
		}
		const remove = this.refs.remove;
		if (!remove) {
			return false;
		}
		remove.focus();
		return hasFocusWithin(this);
	}
	/*
	 * The remove control is in the DOM only while the chip is removable. render
	 * calls this, not a bare method ref: its name follows the slot fill, which
	 * is not state, so only a new value patches on invalidateRender.
	 */
	removePart() {
		if (this.hideRemove()) {
			return '';
		}
		return this.htmlElement`<ui-icon-button #remove class="chip-remove"
			.state.icon=${'x'} .state.size=${'xs'} .state.iconSize=${this.removeGlyphStep} .state.tone=${'inherit'} .state.circle=${true}
			.state.tabIndex=${this.removeTabIndex}
			.state.aria=${this.removeAria()} @click=${this.handleRemove}></ui-icon-button>`;
	}
	/*
	 * Words the remove is named for. A filled slot wins, including a slot
	 * whose text is blank. Otherwise the state text. A finite number is
	 * read as its digits. Blank is no words.
	 */
	removeWords() {
		if (this.slotText.filled === true) {
			return this.slotText.words();
		}
		const text = this.state.text;
		if (isNumber(text) === true && Number.isFinite(text) === true) {
			return String(text);
		}
		if (isString(text) !== true) {
			return '';
		}
		return text.trim();
	}
	/**
	 * Aria of the remove control: its name. removeText overrides.
	 * Empty is Remove and the chip's words.
	 * removePart calls it: the slot fill is not state, so only a new value patches on invalidateRender.
	 * @returns {{label: string}} The aria the remove button takes.
	 */
	removeAria() {
		const override = this.state.removeText;
		if (isString(override) && override !== '') {
			return {
				label: override,
			};
		}
		const words = this.removeWords();
		if (words !== '') {
			return {
				label: `Remove ${words}`,
			};
		}
		return {
			label: 'Remove',
		};
	}
	handleKey(domEvent) {
		if (this.controlDisabled() === true) {
			return;
		}
		const { key } = domEvent;
		if (this.state.interactive && (key === 'Enter' || key === ' ')) {
			domEvent.preventDefault();
			this.handleClick();
		} else if (this.state.removable && (key === 'Backspace' || key === 'Delete')) {
			domEvent.preventDefault();
			this.handleRemove(domEvent);
		}
	}
	/*
	 * A button or link wrapped around a chip is named by the words inside
	 * it, and Chrome leaves out words under role=group. A plain face has no
	 * role. A removable chip groups its words with the remove. An
	 * interactive chip is the button.
	 */
	faceRole() {
		if (this.state.interactive) {
			return 'button';
		}
		if (this.state.removable) {
			return 'group';
		}
		return null;
	}
	/*
	 * A span with tabindex -1 takes the click focus away from a button
	 * wrapped around the chip. A plain chip sets none. An interactive chip
	 * is the tab stop. A disabled one stays out of Tab.
	 */
	faceTabIndex() {
		if (!this.state.interactive) {
			return null;
		}
		if (this.controlDisabled() === true) {
			return '-1';
		}
		return '0';
	}
	/*
	 * On an interactive chip the remove is not a tab stop, so nothing else
	 * announces Delete and Backspace. A plain chip's remove is the control.
	 * A disabled chip answers no key, so it does not announce them.
	 */
	faceShortcuts() {
		if (this.state.interactive === true && this.state.removable === true && this.controlDisabled() !== true) {
			return 'Delete Backspace';
		}
		return null;
	}
	render() {
		this.html`
			<span #face class="chip"
				data-hover=${this.hoverToken}
				data-tone=${this.state.tone}
				data-size=${this.state.size}
				?data-interactive=${this.state.interactive}
				?data-removable=${this.state.removable}
				?data-selected=${this.state.selected}
				?data-disabled=${this.controlDisabled}
				?data-leading=${this.state.hasLeading}
				?data-leading-glyph=${this.state.leadingGlyph}
				role=${this.faceRole}
				tabindex=${this.faceTabIndex}
				aria-keyshortcuts=${this.faceShortcuts}
				aria-pressed=${this.state.interactive ? String(this.state.selected) : null}
				@click=${this.handleClick}
				@keydown=${this.handleKey}>
				${this.checkFace}
				<span class="chip-leading"><slot #lead name="leading" @slotchange=${this.syncLeading}></slot></span>
				${this.renderText()}
				${this.removePart()}
			</span>
		`;
	}
}
customElements.define('ui-chip', UIChip);
