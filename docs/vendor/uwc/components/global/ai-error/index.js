/**
 * <i0-component name="ai-error" tag="ui-ai-error" version="2.0.5">
 *
 * NAME: ai-error
 * TAG: ui-ai-error
 * CATEGORY: ai>messages>thread
 * TAGS: error, rate limit, quota, offline, retry, alert
 * VERSION: 2.0.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A banner for a failed AI reply: a stream error, a rate limit, a quota
 * or a lost connection, with a Retry action. It is drawn as a ui-alert:
 * the kind sets its tone, glyph and heading, the message is its body
 * and Retry sits in its actions. A message folds it in and an empty one
 * folds it away, and in a column the rows around it close up with the
 * fold. Retry emits ai-error:retry. Dismiss clears the message and
 * emits ai-error:dismiss.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-error
 *   .state.message=${this.state.notice}
 *   .state.kind=${'rate-limit'}
 *   @ai-error:retry=${this.handleRetry}
 *   @ai-error:dismiss=${this.handleDismiss}></ui-ai-error>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // ai-error:retry detail.data is kind, message.
 * // ai-error:dismiss detail.data is kind. The banner clears its own message. The handler clears the parent's key.
 * static state = {
 *   notice: 'Rate limit',
 *   tried: false,
 * };
 * handleRetry(domEvent) {
 *   this.state.tried = true;
 * }
 * handleDismiss(domEvent) {
 *   this.state.notice = '';
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-error:retry { kind:string, message:string }
 * ai-error:dismiss { kind:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-alert
 * ui-ai-chat
 * ui-button
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-01
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import { WebComponent } from 'uwc';
import { applyFoldGap } from 'uwc/alert/index.js';
// Each kind as an alert: its tone (which also sets how urgently it is announced), its glyph and its heading.
const KIND_VIEW = {
	error: {
		tone: 'danger',
		icon: 'circle-alert',
		heading: 'Error',
	},
	'rate-limit': {
		tone: 'warning',
		icon: 'timer',
		heading: 'Rate limited',
	},
	quota: {
		tone: 'warning',
		icon: 'gauge',
		heading: 'Quota exceeded',
	},
	offline: {
		tone: 'neutral',
		icon: 'wifi-off',
		heading: 'Offline',
	},
};
/*
 * An AI failure as a ui-alert: the kind names its tone, glyph and heading,
 * the message is the alert's body, and Retry sits in its actions. The alert
 * folds in when a message arrives and out when it clears. The banner sits in
 * the page's column, not the alert, so the banner hands its own column's gap
 * down to the alert's fold (applyFoldGap) and a cleared banner closes up with
 * the rows around it.
 */
export class UIAiError extends WebComponent {
	static url = import.meta.url;
	static styles = {
		error: './index.css',
	};
	static state = {
		message: '',
		// error | rate-limit | quota | offline
		kind: 'error',
		retryable: true,
		dismissible: true,
	};
	onConnect() {
		this.observe(['message'], this.syncFoldGap, {
			immediate: true,
		});
	}
	// The column's own sheet can land after the banner connects, so its gap is read again once the banner has painted.
	onMount() {
		this.nextFrame().then(() => {
			this.syncFoldGap();
		});
	}
	get kindView() {
		return KIND_VIEW[this.state.kind] || KIND_VIEW.error;
	}
	/* Never name this isVisible — base WebComponent owns isVisible as a lifecycle boolean. */
	get showError() {
		return Boolean(this.state.message);
	}
	syncFoldGap() {
		applyFoldGap(this);
	}
	handleRetry(domEvent) {
		domEvent.stopPropagation();
		this.emit('ai-error:retry', {
			kind: this.state.kind,
			message: this.state.message,
		});
	}
	// The alert has folded itself away; the banner clears its message and speaks for it.
	handleDismiss(domEvent) {
		domEvent.stopPropagation();
		this.state.message = '';
		this.emit('ai-error:dismiss', {
			kind: this.state.kind,
		});
	}
	/*
	 * Retry is in the DOM only while the error can be retried (?detached). The
	 * message stays a hidden attribute (keep:leave): the alert folds out when
	 * the message clears, and its text has to stay while it folds.
	 */
	render() {
		this.html`
			<ui-alert class="ai-error" data-kind=${this.state.kind}
				.state.tone=${this.kindView.tone}
				.state.icon=${this.kindView.icon}
				.state.heading=${this.kindView.heading}
				.state.dismissible=${this.state.dismissible}
				.state.open=${this.showError}
				@alert:dismiss=${this.handleDismiss}>
				<span class="ai-error-message" ?hidden=${!this.showError}>${this.state.message}</span>
				<ui-button slot="actions" class="ai-error-retry" ?detached=${!this.state.retryable}
					.state.text=${'Retry'} .state.variant=${'outline'} .state.tone=${this.kindView.tone} .state.size=${'sm'}
					@button:click=${this.handleRetry}></ui-button>
			</ui-alert>
		`;
	}
}
customElements.define('ui-ai-error', UIAiError);
