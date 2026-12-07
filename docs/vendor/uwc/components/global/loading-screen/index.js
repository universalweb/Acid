/**
 * <i0-component name="loading-screen" tag="ui-loading-screen" version="1.1.1">
 *
 * NAME: loading-screen
 * TAG: ui-loading-screen
 * VERSION: 1.1.1
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-loading-screen — a loading state: a ring spinner over a heading
 * ('Loading' by default) and a message, announced as a polite status.
 * variant picks the presentation (overlay by default) and blocking
 * stops interaction underneath while open.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-loading-screen .state.heading=${'Loading'} .state.message=${'Fetching the index.'}></ui-loading-screen>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * loading-screen:open { open }
 * loading-screen:close { open }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/backdrop/index.js';
import 'uwc/spinner/index.js';
import { WebComponent } from 'uwc';
export class UILoadingScreen extends WebComponent {
	static url = import.meta.url;
	static styles = {
		loadingScreen: './index.css',
	};
	static state = {
		blocking: true,
		message: '',
		open: false,
		heading: 'Loading',
		variant: 'overlay',
	};
	onConnect() {
		super.onConnect();
		this.observe('open', this.syncOpenAttr);
		this.syncOpenAttr();
	}
	syncOpenAttr() {
		this.toggleAttribute('data-open', this.state.open === true);
	}
	scrimTone() {
		if (this.state.variant === 'inline') {
			return 'clear';
		}
		return 'dim';
	}
	scrimContained() {
		return this.state.variant === 'inline';
	}
	// open() and close() report a change as loading-screen:open and loading-screen:close. A write to open reports nothing.
	open(detail = {}) {
		const wasOpen = this.state.open === true;
		this.assignState({
			...detail,
			open: true,
		});
		if (!wasOpen) {
			this.emit('loading-screen:open', {
				open: true,
			});
		}
	}
	close() {
		if (this.state.open !== true) {
			return;
		}
		this.state.open = false;
		this.emit('loading-screen:close', {
			open: false,
		});
	}
	render() {
		this.html`
			<div
				class="loading-screen"
				data-variant=${this.state.variant}
				?data-open=${this.state.open}
				?data-blocking=${this.state.blocking}
				role="status"
				aria-live="polite"
				aria-hidden=${this.state.open ? 'false' : 'true'}>
				<ui-backdrop
					.state.open=${this.state.open}
					.state.tone=${this.scrimTone}
					.state.contained=${this.scrimContained}
					.state.dismissable=${false}></ui-backdrop>
				<div class="loading-card" data-direction="column" data-align="center" data-gap="base">
					<ui-spinner .state=${{
						label: '',
						size: 'lg',
						variant: 'ring',
					}}></ui-spinner>
					<div class="loading-text">
						<div class="loading-title">${this.state.heading}</div>
						${this.state.message ? this.htmlElement`<div class="loading-message">${this.state.message}</div>` : ''}
					</div>
				</div>
			</div>
		`;
	}
}
customElements.define('ui-loading-screen', UILoadingScreen);
