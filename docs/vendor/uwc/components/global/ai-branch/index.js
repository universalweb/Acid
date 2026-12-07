/**
 * <i0-component name="ai-branch" tag="ui-ai-branch" version="1.0.2">
 *
 * NAME: ai-branch
 * TAG: ui-ai-branch
 * VERSION: 1.0.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-ai-branch — message-version navigator (n/total) for regenerated
 * responses. Hidden when count is less than 2.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-ai-branch .state.index=${1} .state.count=${3}></ui-ai-branch>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIAiBranch } from './index.js';
 *   const host = new UIAiBranch({ index: 1, count: 3 });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-branch:change { index:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon-button/index.js';
import { WebComponent } from 'uwc';
export class UIAiBranch extends WebComponent {
	static url = import.meta.url;
	static styles = {
		aiBranch: './index.css',
	};
	static state = {
		index: 0,
		count: 0,
	};
	onConnect() {
		this.observe('count', this.syncHost);
		this.observe('index', this.syncHost);
		this.syncHost();
	}
	get versionCount() {
		return Math.max(0, Number(this.state.count) || 0);
	}
	get currentIndex() {
		return Math.max(0, Number(this.state.index) || 0);
	}
	get lastIndex() {
		return Math.max(0, this.versionCount - 1);
	}
	get atStart() {
		return this.currentIndex <= 0;
	}
	get atEnd() {
		return this.currentIndex >= this.lastIndex;
	}
	get isCollapsed() {
		return this.versionCount < 2;
	}
	get displayLabel() {
		return `${this.currentIndex + 1}/${this.versionCount}`;
	}
	syncHost() {
		const last = this.lastIndex;
		if (this.currentIndex > last) {
			this.state.index = last;
		}
		this.toggleAttribute('hidden', this.isCollapsed);
	}
	goTo(nextIndex) {
		if (this.isCollapsed) {
			return;
		}
		const target = Math.min(Math.max(0, nextIndex), this.lastIndex);
		if (target === this.currentIndex) {
			return;
		}
		this.state.index = target;
		this.emit('ai-branch:change', {
			index: target,
		});
	}
	handlePrev() {
		this.goTo(this.currentIndex - 1);
	}
	handleNext() {
		this.goTo(this.currentIndex + 1);
	}
	render() {
		this.html`
			<nav
				data-direction="row"
				data-inline
				data-gap="xs"
				data-align="center"
				aria-label="Message version">
				<ui-icon-button
					.state.icon=${'chevron-left'}
					.state.size=${'sm'}
					.state.tooltip=${'Previous version'}
					.state.disabled=${this.atStart}
					@icon-button:click=${this.handlePrev}></ui-icon-button>
				<span class="ai-branch-label text-sm" aria-live="polite">${this.displayLabel}</span>
				<ui-icon-button
					.state.icon=${'chevron-right'}
					.state.size=${'sm'}
					.state.tooltip=${'Next version'}
					.state.disabled=${this.atEnd}
					@icon-button:click=${this.handleNext}></ui-icon-button>
			</nav>
		`;
	}
}
customElements.define('ui-ai-branch', UIAiBranch);
