/**
 * <i0-component name="floating-button" tag="ui-floating-button" version="1.2.4">
 *
 * NAME: floating-button
 * TAG: ui-floating-button
 * VERSION: 1.2.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-floating-button — A button that floats in a corner of the screen:
 * an icon disc, or an icon and text pill when extended. It is composed
 * over ui-button and parked in a viewport corner by an inner position:
 * fixed wrapper while the host stays display: contents. position static
 * keeps it inline. text is the words. The default slot is those words
 * too and wins when it has words. An icon-only disc keeps the words as
 * its tooltip, which is its accessible name. aria forwards to ui-button
 * and overrides that name. There is no caption.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-floating-button .state.icon=${'plus'} .state.text=${'New'} @floating-button:click=${this.create}></ui-floating-button>
 *   <ui-floating-button .state.icon=${'edit'} .state.extended=${true} .state.position=${'bottom-start'}>Compose</ui-floating-button>
 *   <ui-floating-button .state.icon=${'plus'} .state.position=${'static'}></ui-floating-button>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIFloatingButton } from './index.js';
 *   const host = new UIFloatingButton({ icon: 'plus', text: 'New' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * floating-button:click
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-button
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import { SlotText, WebComponent } from 'uwc';
export class UIFloatingButton extends WebComponent {
	static url = import.meta.url;
	static styles = {
		'floating-button': './index.css',
	};
	static state = {
		icon: '',
		text: '',
		tone: 'primary',
		size: 'lg',
		extended: false,
		// bottom-end (default) · bottom-start · top-end · top-start · static (inline)
		position: 'bottom-end',
		disabled: false,
		/* Author aria. The tooltip name stays a computed default on ui-button. */
		aria: {},
	};
	/*
	 * Light-DOM text is the words. The first sync is onRendered.
	 * Each branch has its own slot. slotchange follows the live one.
	 */
	slotText = new SlotText(this);
	handleClick(domEvent) {
		// Swallow the composed button's bubbling button:click so only floating-button:click surfaces.
		domEvent.stopPropagation();
		this.emit('floating-button:click', {});
	}
	handleLabelSlot(domEvent) {
		this.slotText.sync(domEvent.target);
	}
	/*
	 * The slot is in the shadow now. A branch swap is a patch, so this
	 * hook does not run again; the new slot's slotchange does.
	 */
	onRendered() {
		this.slotText.sync(this.refs.label_slot);
	}
	/* Icon-only name. Slotted words win. The tooltip is that name. */
	iconTooltip() {
		return this.slotText.words() || this.state.text;
	}
	render() {
		if (this.state.extended) {
			this.html`
				<div class="floating-button" data-position=${this.state.position} data-extended>
					<ui-button
						class="floating-button-trigger"
						.state.variant=${'solid'}
						.state.tone=${this.state.tone}
						.state.size=${this.state.size}
						.state.circle=${false}
						.state.leadicon=${this.state.icon}
						.state.text=${this.state.text}
						.state.tooltip=${''}
						.state.aria=${this.state.aria}
						.state.disabled=${this.state.disabled}
						@button:click=${this.handleClick}><slot #label_slot @slotchange=${this.handleLabelSlot}></slot></ui-button>
				</div>
			`;
			return;
		}
		this.html`
			<div class="floating-button" data-position=${this.state.position}>
				<span hidden><slot #label_slot @slotchange=${this.handleLabelSlot}></slot></span>
				<ui-button
					class="floating-button-trigger"
					.state.variant=${'solid'}
					.state.tone=${this.state.tone}
					.state.size=${this.state.size}
					.state.circle=${true}
					.state.leadicon=${this.state.icon}
					.state.text=${''}
					.state.tooltip=${this.iconTooltip()}
					.state.aria=${this.state.aria}
					.state.disabled=${this.state.disabled}
					@button:click=${this.handleClick}></ui-button>
			</div>
		`;
	}
}
customElements.define('ui-floating-button', UIFloatingButton);
