/**
 * <i0-component name="toast-item" tag="ui-toast-item" version="1.2.3">
 *
 * NAME: toast-item
 * TAG: ui-toast-item
 * VERSION: 1.2.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-toast-item — One toast: a short message that shows for a moment,
 * then leaves. It is one toast card in a row of them. Emits
 * toast-item:dismiss | toast-item:action. copy adds the copy icon
 * immediately before close, and it copies the title and the
 * description. Host stack owns the list.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-toast-item
 *   .state.toastId=${'note-1'}
 *   .state.title=${'Quote'}
 *   .state.description=${'The yard is open.'}
 *   .state.timeout=${0}
 *   @toast-item:dismiss=${this.handleDismiss}></ui-toast-item>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // toast-item:dismiss detail.data is id.
 * // The stack holds each card.
 * static state = {
 *   gone: '',
 * };
 * handleDismiss(domEvent) {
 *   this.state.gone = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * toast-item:dismiss { id:string }
 * toast-item:action { id:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-01
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/close-button/index.js';
import 'uwc/copy-button/index.js';
import 'uwc/icon/index.js';
import 'uwc/item/index.js';
import { WebComponent } from 'uwc';
import { stopEvent } from 'uwc/core/events/handlers.js';
const TYPE_ICONS = {
	success: 'circle-check',
	info: 'info',
	warning: 'triangle-alert',
	error: 'circle-x',
	loading: 'loader-circle',
};
export class UIToastItem extends WebComponent {
	static url = import.meta.url;
	static styles = {
		toastItem: './index.css',
	};
	static state = {
		toastId: null,
		title: '',
		description: '',
		// default | success | info | warning | error | loading
		itemType: 'default',
		timeout: 4000,
		actionLabel: '',
		exiting: false,
		// Opt-in. The copy icon sits immediately before close.
		copy: false,
		// When the stack showed it, in ms since the epoch; 0 starts the timeout at connect.
		createdAt: 0,
	};
	/*
	 * The timeout runs from createdAt, so a toast painted again elsewhere (a
	 * stack lending it to a modal's outlet, and back) keeps its time, and one
	 * whose time ran out meanwhile leaves at once.
	 */
	onConnect() {
		super.onConnect();
		const timeout = Number(this.state.timeout) || 0;
		if (timeout <= 0 || this.state.itemType === 'loading') {
			return;
		}
		const createdAt = Number(this.state.createdAt) || 0;
		const left = createdAt > 0 ? timeout - (Date.now() - createdAt) : timeout;
		if (left <= 0) {
			this.beginExit(this);
			return;
		}
		this.setTimeout(this.beginExit, left);
	}
	/* Timer API: callback(component, handle). */
	beginExit(component) {
		if (component.state.exiting) {
			return;
		}
		component.state.exiting = true;
	}
	handleAnimationEnd(domEvent) {
		if (domEvent.animationName !== 'toast-out') {
			return;
		}
		this.emit('toast-item:dismiss', {
			id: this.state.toastId,
		});
	}
	handleClose() {
		this.beginExit(this);
	}
	/*
	 * The action answers the native click and stops it, as Dismiss does: a
	 * host that reacts to a click on the toast must not also hear its action.
	 */
	handleAction(domEvent) {
		domEvent.stopPropagation();
		this.emit('toast-item:action', {
			id: this.state.toastId,
		});
		this.beginExit(this);
	}
	hasAction() {
		return Boolean(this.state.actionLabel);
	}
	iconName() {
		return TYPE_ICONS[this.state.itemType] || '';
	}
	hideIcon() {
		return !this.iconName();
	}
	iconSpin() {
		return this.state.itemType === 'loading';
	}
	hideTitle() {
		return !this.state.title;
	}
	hideDescription() {
		return !this.state.description;
	}
	hideAction() {
		return !this.hasAction();
	}
	/*
	 * The clipboard text is the title and the description, one line each.
	 * A blank side is left out.
	 */
	copyWords() {
		const title = String(this.state.title ?? '').trim();
		const description = String(this.state.description ?? '').trim();
		if (title !== '' && description !== '') {
			return `${title}\n${description}`;
		}
		return title || description;
	}
	copyFace() {
		if (this.state.copy !== true) {
			return '';
		}
		return this.htmlElement`<ui-copy-button
			slot="actions"
			class="toast-copy"
			.state.value=${this.copyWords}
			.state.display=${'icon'}
			.state.variant=${'ghost'}
			.state.size=${'sm'}
			.state.text=${'Copy toast'}
			@click=${stopEvent}></ui-copy-button>`;
	}
	/* No media node when there is no icon, so the row gap does not open an empty column. */
	iconFace() {
		if (this.hideIcon()) {
			return '';
		}
		return this.htmlElement`
			<div slot="media" class="toast-icon" data-direction="row" data-align="center" data-justify="center" data-inline>
				<ui-icon
					.state.name=${this.iconName}
					.state.size=${'sm'}
					.state.spin=${this.iconSpin}></ui-icon>
			</div>
		`;
	}
	/* An empty title is omitted so the column does not keep a gap for it. */
	titleFace() {
		if (this.hideTitle()) {
			return '';
		}
		return this.htmlElement`
			<span slot="title" class="toast-title">${this.state.title}</span>
		`;
	}
	/* A promise toast is title-only. An empty element would still count as a filled slot. */
	descriptionFace() {
		if (this.hideDescription()) {
			return '';
		}
		return this.htmlElement`
			<span slot="description" class="toast-description">${this.state.description}</span>
		`;
	}
	render() {
		this.html`
			<div
				class="toast"
				data-type=${this.state.itemType}
				?data-exit=${this.state.exiting}
				role="status"
				aria-live="polite"
				@animationend=${this.handleAnimationEnd}>
				<ui-item
					.state.align=${'start'}>
					${this.iconFace()}${this.titleFace()}${this.descriptionFace()}
					${this.copyFace()}
					<ui-button
						class="toast-action"
						.state.variant=${'link'}
						.state.tone=${'primary'}
						.state.text=${this.state.actionLabel}
						?hidden=${this.hideAction}
						@click=${this.handleAction}></ui-button>
					<ui-close-button
						slot="actions"
						class="toast-close"
						.state.aria.label=${'Dismiss toast'}
						.state.size=${'sm'}
						@click=${stopEvent}
						@close-button:click=${this.handleClose}></ui-close-button>
				</ui-item>
			</div>
		`;
	}
}
customElements.define('ui-toast-item', UIToastItem);
