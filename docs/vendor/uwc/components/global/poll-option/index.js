/**
 * <i0-component name="poll-option" tag="ui-poll-option" version="1.0.5">
 *
 * NAME: poll-option
 * TAG: ui-poll-option
 * VERSION: 1.0.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-poll-option — one choice in a poll: a label, description and vote
 * count, with its share shown once revealed. Selecting it emits
 * poll:select.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-poll
 *   .state.question=${'Which should we build first?'}
 *   .state.items=${this.state.choices}></ui-poll>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // ui-poll draws one ui-poll-option per item. A page does not place the row.
 * // poll:select detail.data is id. ui-poll handles that event.
 * static state = {
 *   choices: [
 *     {
 *       id: 'wallet',
 *       label: 'Wallet',
 *       description: 'Send and hold',
 *       votes: 12,
 *     },
 *     {
 *       id: 'stake',
 *       label: 'Staking',
 *       votes: 9,
 *     },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * poll:select { id:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
export class UIPollOption extends WebComponent {
	static url = import.meta.url;
	static styles = {
		pollOption: './index.css',
	};
	static state = {
		id: '',
		label: '',
		description: '',
		votes: 0,
		percentage: 0,
		selected: false,
		revealed: false,
	};
	/*
	 * Method ref → reactive spot: the bar's scale tracks `percentage`, so the
	 * lock-time write springs it open from zero through the CSS scale transition.
	 */
	barStyle() {
		return `--poll-option-ratio: ${(Number(this.state.percentage) || 0) / 100}`;
	}
	// A string, so an unpicked option still says aria-pressed="false": an attribute spot drops a false value.
	pressedFlag() {
		return this.state.selected === true ? 'true' : 'false';
	}
	handleClick() {
		// The child only announces intent; the parent owns selection in both
		// modes (single = exclusive, multi = toggle) via event-time deep writes.
		this.emit('poll:select', {
			id: this.state.id,
		});
	}
	descriptionPart() {
		if (!this.state.description) {
			return '';
		}
		return this.htmlElement`<span class="poll-option-description">${this.state.description}</span>`;
	}
	pctPart() {
		if (!this.state.revealed) {
			return '';
		}
		return this.htmlElement`<span class="poll-option-pct">${this.state.percentage}%</span>`;
	}
	render() {
		this.html`
			<button
				class="poll-option" type="button"
				?data-selected=${this.state.selected}
				?data-revealed=${this.state.revealed}
				aria-pressed=${this.pressedFlag}
				@click=${this.handleClick}>
				<span class="poll-option-bar" style=${this.barStyle} aria-hidden="true"></span>
				<span class="poll-option-face" data-direction="row" data-align="center" data-gap="xs">
					<span class="poll-option-mark" aria-hidden="true"></span>
					<span class="poll-option-text" data-direction="column" data-gap="2xs">
						<span class="poll-option-label">${this.state.label}</span>
						${this.descriptionPart}
					</span>
					${this.pctPart}
				</span>
			</button>
		`;
	}
}
customElements.define('ui-poll-option', UIPollOption);
