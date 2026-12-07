/**
 * <i0-component name="ai-worker-list" tag="ui-ai-worker-list" version="2.1.2">
 *
 * NAME: ai-worker-list
 * TAG: ui-ai-worker-list
 * VERSION: 2.1.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * An even grid of ui-ai-worker cards. Columns are at least 18rem and
 * auto-fill, so one or two workers keep their card width. Every row is
 * as tall as its tallest card. There is no heading, empty state, or
 * spawn control: the host mounts the list only while it has workers.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-worker-list .state.items=${this.state.workers}></ui-ai-worker-list>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   workers: [
 *     {
 *       id: 'nx-1',
 *       agent: 'coder',
 *       phase: 'working',
 *     },
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-ai-worker
 * ui-agent-icon
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
import { UIAiWorker } from 'uwc/ai-worker/index.js';
import { textOf } from 'uwc/core/format/text.js';
/*
 * The host mounts the list only while it has workers, so the list has no
 * heading, no empty state, and no spawn control: spawn belongs to the
 * host's own header, which still shows at zero workers.
 */
export class UIAiWorkerList extends WebComponent {
	static url = import.meta.url;
	static styles = {
		aiWorkerList: './index.css',
	};
	static state = {
		// Worker objects. Each one is a ui-ai-worker state.
		items: [],
		disabled: false,
		// Parts every card hides: { cost: false, … }. A ui-ai-worker show map.
		show: {},
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'disabled',
			'show',
		], this.syncRowFlags);
	}
	syncRowFlags() {
		this.list('items')?.reapplyRowState();
	}
	// The list's flags join each worker's own: either disables a card, and the list's show keys win.
	workerRowState(item) {
		return {
			disabled: this.state.disabled === true || item?.disabled === true,
			show: {
				...item?.show,
				...this.state.show,
			},
		};
	}
	workerKey(item, index) {
		return textOf(item?.id) || index;
	}
	render() {
		this.html`
			<div class="ai-worker-grid" data-grid data-auto-rows="1fr" data-gap="md">
				${this.list('items', UIAiWorker, {
					keyFn: this.workerKey,
					rowState: this.workerRowState,
				})}
			</div>
		`;
	}
}
customElements.define('ui-ai-worker-list', UIAiWorkerList);
