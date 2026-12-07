/*
 * NotificationRow — the row contract ui-notification-item (a toast) and
 * ui-notification-center-item (a center-pane row) share: the notification's
 * fields, the activate answer and the clipboard words. Each row keeps its own
 * face, what its close does and its timing; only the toast times out.
 * Not a custom element.
 *
 * Author: Universal Web
 * Date: 2026-11-09
 */
import { WebComponent } from 'uwc';
export class NotificationRow extends WebComponent {
	static state = {
		itemId: null,
		itemType: 'default',
		message: '',
		heading: 'Notification',
		muted: false,
		seen: false,
		// Opt-in. The copy icon sits immediately before close.
		copy: false,
	};
	/*
	 * A click, Enter or Space on the row's face activates it. A key pressed in
	 * a control the row holds (a link, a menu) is that control's, not the row's.
	 */
	handleActivate(domEvent) {
		if (domEvent.type === 'keydown' && domEvent.key !== 'Enter' && domEvent.key !== ' ') {
			return;
		}
		if (domEvent.type === 'keydown' && domEvent.target !== domEvent.currentTarget) {
			return;
		}
		if (domEvent.type === 'keydown') {
			domEvent.preventDefault();
		}
		this.emit('notification:activate', {
			id: this.STATE.itemId,
		});
	}
	/*
	 * The clipboard text is the heading and the message, one line each.
	 * A blank side is left out.
	 */
	copyWords() {
		const heading = String(this.state.heading ?? '').trim();
		const message = String(this.state.message ?? '').trim();
		if (heading !== '' && message !== '') {
			return `${heading}\n${message}`;
		}
		return heading || message;
	}
}
