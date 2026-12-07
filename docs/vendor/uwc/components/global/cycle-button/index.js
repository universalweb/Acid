/**
 * <i0-component name="cycle-button" tag="ui-cycle-button" version="2.1.1">
 *
 * NAME: cycle-button
 * TAG: ui-cycle-button
 * VERSION: 2.1.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A button that steps to its next state each time it is pressed,
 * showing that state's words and icon. The states are an ordered
 * states[] list. The face is a ui-button whose words and icon are the
 * current state. Not a checkbox and not a picker — visible choosers are
 * ui-tabs. hoverVariant is wash, iris or spotlight, forwarded to the
 * face ui-button.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-cycle-button
 *   .state.states=${this.state.states}
 *   .state.value=${this.state.value}
 *   @cycle-button:change=${this.handleStatus}></ui-cycle-button>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // cycle-button:change detail.data is value, index.
 * static state = {
 *   value: 'draft',
 *   states: [
 *     {
 *       value: 'draft',
 *       label: 'Draft',
 *     },
 *     {
 *       value: 'review',
 *       label: 'Review',
 *     },
 *     {
 *       value: 'shipped',
 *       label: 'Shipped',
 *     },
 *   ],
 * };
 * handleStatus(domEvent) {
 *   this.state.value = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * cycle-button:change { value:string, index:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import { ValueControl } from 'uwc';
export class UICycleButton extends ValueControl {
	static url = import.meta.url;
	static styles = {
		cycleButton: './index.css',
	};
	static state = {
		states: [],
		disabled: false,
		size: 'md',
		variant: 'ghost',
		tone: 'neutral',
		// wash, iris or spotlight, forwarded to the face: iris opens the hover colour as a circle from the pointer.
		hoverVariant: 'wash',
	};
	constructor(state = {}, config = {}) {
		super(state, {
			...config,
			tooltips: config.tooltips ?? true,
		});
	}
	stateCount() {
		const states = this.state.states;
		if (!Array.isArray(states)) {
			return 0;
		}
		return states.length;
	}
	currentIndex() {
		const count = this.stateCount();
		if (count < 1) {
			return -1;
		}
		const states = this.state.states;
		const value = this.state.value;
		for (let index = 0; index < count; index += 1) {
			if (states[index]?.value === value) {
				return index;
			}
		}
		return 0;
	}
	/**
	 * el.value is the value of the state the button shows. An unknown value
	 * shows the first state.
	 * @returns {*} The shown state's value, or the raw value with no states.
	 */
	readValue() {
		const entry = this.currentEntry();
		return entry ? entry.value : this.state.value;
	}
	currentEntry() {
		const index = this.currentIndex();
		if (index < 0) {
			return null;
		}
		return this.state.states[index] ?? null;
	}
	currentLabel() {
		const entry = this.currentEntry();
		if (!entry) {
			return '';
		}
		return entry.label || entry.value || '';
	}
	currentTooltip() {
		return this.currentEntry()?.tooltip || '';
	}
	currentIcon() {
		return this.currentEntry()?.icon || '';
	}
	currentHeading() {
		return this.currentEntry()?.title || '';
	}
	currentDescription() {
		return this.currentEntry()?.description || '';
	}
	currentSubtitle() {
		return this.currentEntry()?.subtitle || '';
	}
	headingHidden() {
		return !this.currentHeading();
	}
	descriptionHidden() {
		return !this.currentDescription();
	}
	subtitleHidden() {
		return !this.currentSubtitle();
	}
	copyHidden() {
		return this.headingHidden() && this.descriptionHidden() && this.subtitleHidden();
	}
	advance(step) {
		if (this.state.disabled) {
			return;
		}
		const count = this.stateCount();
		if (count < 2) {
			return;
		}
		const index = Math.max(0, this.currentIndex());
		const nextIndex = (index + step + count) % count;
		if (nextIndex === index) {
			return;
		}
		const next = this.state.states[nextIndex];
		this.state.value = next.value;
		this.emit('cycle-button:change', {
			value: next.value,
			index: nextIndex,
		});
	}
	handleClick() {
		this.advance(1);
	}
	handleKeydown(domEvent) {
		if (this.state.disabled) {
			return;
		}
		const key = domEvent.key;
		if (key === 'ArrowRight' || key === 'ArrowDown') {
			domEvent.preventDefault();
			this.advance(1);
			return;
		}
		if (key === 'ArrowLeft' || key === 'ArrowUp') {
			domEvent.preventDefault();
			this.advance(-1);
		}
	}
	cycleView() {
		if (this.stateCount() < 1) {
			return '';
		}
		return this.htmlElement`
			<div class="cycle" data-direction="column" data-align="start" data-gap="xs">
				<ui-button class="cycle-face"
					.state.text=${this.currentLabel}
					.state.leadicon=${this.currentIcon}
					.state.tooltip=${this.currentTooltip}
					.state.variant=${this.state.variant}
					.state.tone=${this.state.tone}
					.state.size=${this.state.size}
					.state.disabled=${this.state.disabled}
					.state.hoverVariant=${this.state.hoverVariant}
					@button:click=${this.handleClick}
					@keydown=${this.handleKeydown}></ui-button>
				${this.copyPart}
			</div>
		`;
	}
	// The words under the face, and each line of them, are in the DOM only while the current state has them.
	copyPart() {
		if (this.copyHidden()) {
			return '';
		}
		return this.htmlElement`
			<div class="cycle-copy" data-direction="column" data-gap="2xs">
				${this.headingPart}
				${this.descriptionPart}
				${this.subtitlePart}
			</div>
		`;
	}
	headingPart() {
		if (this.headingHidden()) {
			return '';
		}
		return this.htmlElement`<span class="cycle-heading">${this.currentHeading}</span>`;
	}
	descriptionPart() {
		if (this.descriptionHidden()) {
			return '';
		}
		return this.htmlElement`<span class="cycle-description">${this.currentDescription}</span>`;
	}
	subtitlePart() {
		if (this.subtitleHidden()) {
			return '';
		}
		return this.htmlElement`<span class="cycle-subtitle">${this.currentSubtitle}</span>`;
	}
	render() {
		this.html`${this.cycleView}`;
	}
}
customElements.define('ui-cycle-button', UICycleButton);
