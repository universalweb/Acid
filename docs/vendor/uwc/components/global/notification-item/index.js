/**
 * <i0-component name="notification-item" tag="ui-notification-item" version="1.1.5">
 *
 * NAME: notification-item
 * TAG: ui-notification-item
 * VERSION: 1.1.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A toast row. A press emits notification:activate. The close control
 * starts a remove. copy adds the copy icon immediately before that
 * close, and it copies the heading and the message. A timeout starts a
 * hide, or a remove when autoRemove is set.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-notification-item
 *   .state.itemId=${'note-1'}
 *   .state.heading=${'Quote'}
 *   .state.message=${'The quote settled.'}
 *   .state.itemType=${'success'}
 *   @notification:activate=${this.handleOpen}></ui-notification-item>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // notification:activate detail.data is id.
 * static state = {
 *   opened: '',
 * };
 * handleOpen(domEvent) {
 *   this.state.opened = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * notification:activate { id:string }
 * notification:hide { id:string }
 * notification:remove { id:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-01
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/close-button/index.js';
import 'uwc/copy-button/index.js';
import 'uwc/item/index.js';
import { stopEvent } from 'uwc/core/events/handlers.js';
import { NotificationRow } from './notificationRow.js';
/*
 * Toast row. Click body → hide or remove (host `clickAction`). Close always
 * removes via <ui-close-button> (same × as modal / panel-header).
 * Timeout auto-hides by default; pass `autoRemove: true` on show() to delete.
 */
export class NotificationItem extends NotificationRow {
	static url = import.meta.url;
	static styles = {
		notification: './index.css',
	};
	static state = {
		exiting: false,
		timeout: 0,
		autoRemove: false,
		// When the stack showed it, in ms since the epoch; 0 starts the timeout at connect.
		createdAt: 0,
	};
	/*
	 * The timeout runs from createdAt, so a card painted again elsewhere (a
	 * stack lending it to a modal's outlet, and back) keeps its time, and one
	 * whose time ran out meanwhile leaves at once.
	 */
	onConnect() {
		super.onConnect();
		const {
			timeout, createdAt,
		} = this.STATE;
		if (!(timeout > 0)) {
			return;
		}
		const left = createdAt > 0 ? timeout - (Date.now() - createdAt) : timeout;
		if (left <= 0) {
			this.beginTimeoutExit(this);
			return;
		}
		this.setTimeout(this.beginTimeoutExit, left);
	}
	/* Timer API invokes as callback(component, handle) — no `this` bind. */
	beginTimeoutExit(component) {
		if (component.state.exiting) {
			return;
		}
		if (component.state.autoRemove) {
			component.beginRemove();
			return;
		}
		component.beginHide();
	}
	beginHide() {
		if (this.state.exiting) {
			return;
		}
		this.state.exiting = true;
		this._exitKind = 'hide';
	}
	beginRemove() {
		if (this.state.exiting) {
			return;
		}
		this.state.exiting = true;
		this._exitKind = 'remove';
	}
	handleAnimationEnd(domEvent) {
		if (domEvent.animationName !== 'notification-out') {
			return;
		}
		const itemId = this.STATE.itemId;
		if (this._exitKind === 'remove') {
			this.emit('notification:remove', {
				id: itemId,
			});
			return;
		}
		this.emit('notification:hide', {
			id: itemId,
		});
	}
	handleCloseClick() {
		this.beginRemove();
	}
	copyFace() {
		if (this.state.copy !== true) {
			return '';
		}
		// Stop the native click from also activating the toast body.
		return this.htmlElement`<ui-copy-button
			slot="actions"
			class="notification-copy"
			.state.value=${this.copyWords}
			.state.display=${'icon'}
			.state.variant=${'ghost'}
			.state.size=${'sm'}
			.state.text=${'Copy notification'}
			@click=${stopEvent}></ui-copy-button>`;
	}
	// Stop the native click from also activating the toast body.
	render() {
		this.html`
			<div
				class="notification"
				data-type=${this.state.itemType}
				?data-exit=${this.state.exiting}
				role="button"
				tabindex="0"
				aria-label="Notification"
				@click=${this.handleActivate}
				@keydown=${this.handleActivate}
				@animationend=${this.handleAnimationEnd}>
				<ui-item
					.state.size=${'xs'}
					.state.align=${'start'}>
					<span slot="title" class="notification-title">${this.state.heading}</span>
					<span slot="description" class="notification-message">${this.state.message}</span>
					${this.copyFace()}
					<ui-close-button
						slot="actions"
						class="notification-close"
						.state.aria.label=${'Remove notification'}
						.state.size=${'sm'}
						@click=${stopEvent}
						@close-button:click=${this.handleCloseClick}></ui-close-button>
				</ui-item>
			</div>
		`;
	}
}
customElements.define('ui-notification-item', NotificationItem);
