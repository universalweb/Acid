/**
 * <i0-component name="toast" tag="ui-toast" version="1.0.7">
 *
 * NAME: toast
 * TAG: ui-toast
 * VERSION: 1.0.7
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Viewport toast stack. Host owns items; show() pushes. AppShell
 * provides the listening host; mount your own listen:true ui-toast only
 * outside an AppShell. An empty host is marked but not shown, and joins
 * the top layer with its first item.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-button @button:click=${this.handleSave}>Save</ui-button>
 * <ui-toast
 *   .show(${this.state.notice})
 *   @toast:show=${this.handleShown}></ui-toast>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // toast:show detail.data is id, item.
 * // .show(spec) pushes one toast. An empty spec pushes nothing, so the first patch stays quiet.
 * static state = {
 *   notice: {},
 *   shown: 0,
 * };
 * handleSave() {
 *   this.state.notice = {
 *     title: 'Saved',
 *     itemType: 'success',
 *   };
 * }
 * handleShown(domEvent) {
 *   this.state.shown = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * toast:show { id:number, item:object }
 * toast:dismiss { id:number }
 * toast:action { id:number }
 * toast:notify { message:string, title:string, itemType:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
import { mergeLent, OutletLending } from 'uwc/core/layers/outletLending.js';
import { normalizeNoticeType, stampStackDepth } from 'uwc/notice-stack.js';
import { UIToastItem } from 'uwc/toast-item/index.js';
const DEFAULT_TIMEOUT = 4000;
const POSITIONS = new Set([
	'bottom-center',
	'bottom-end',
	'bottom-start',
	'top-center',
	'top-end',
	'top-start',
]);
/*
 * Everything outside an open showModal dialog is inert. While the newest
 * modal layer draws an outlet, every stack outside that dialog lends the
 * outlet's stack its toasts (core/layers/outletLending.js). The toasts stay
 * with the stack that showed them, and their events fire from it.
 */
const lending = new OutletLending('toast');
// One count for every stack, so a lent toast keeps an id no other stack holds.
let lastToastId = 0;
export class UIToast extends WebComponent {
	static url = import.meta.url;
	static styles = {
		toast: './index.css',
	};
	static state = {
		items: [],
		// Default style: bottom center of the viewport.
		position: 'bottom-center',
		// Max visible toasts; older ones drop off the front of the stack.
		limit: 5,
		listen: false,
	};
	notifyEntry = null;
	// The outlet stack this stack lends its toasts to, or null while it paints them.
	lentTo = null;
	// On an outlet stack: each lent toast's key, to the stack that owns it.
	lentFrom = new Map();
	onConnect() {
		super.onConnect();
		this.markManualPopover();
		this.observe('position', this.syncPositionAttr);
		this.syncPositionAttr(this.state.position);
		this.observe('items', this.queueStampStack);
		this.observe('items', this.syncTopLayer);
		this.observe('items', this.handleItemsChange);
		this.syncTopLayer();
		this.observe('listen', this.syncNotifyListener);
		this.syncNotifyListener(this.state.listen);
		lending.join(this);
	}
	onDisconnect() {
		lending.leave(this);
	}
	/*
	 * A lending stack's toasts changed, so the outlet shows the new set. An
	 * outlet stack lends nothing, so its own write never comes back here.
	 */
	handleItemsChange() {
		if (this.lentTo !== null) {
			lending.queue();
		}
	}
	/**
	 * Lend this stack's toasts to an outlet stack, or paint them again.
	 * @param {UIToast|null} view - The outlet stack that shows them, or null.
	 * @returns {void}
	 */
	lendTo(view) {
		if (this.lentTo === view) {
			return;
		}
		this.lentTo = view;
		this.list('items')?.refreshView();
	}
	// The keep-test of the toast list: a lending stack paints none.
	paintsOwn() {
		return this.lentTo === null;
	}
	/**
	 * On an outlet stack: show the toasts its lenders hold, newest first, at
	 * the corner of the stack that showed the newest. Each is a copy, so
	 * nothing written here reaches a lender's state.
	 * @param {UIToast[]} lenders - The stacks that lend to this one.
	 * @returns {void}
	 */
	showLent(lenders) {
		const lent = mergeLent(this, lenders);
		this.lentFrom = lent.lentFrom;
		if (lent.newestLender) {
			this.state.position = lent.newestLender.state.position;
		}
		const limit = Math.max(1, Number(this.state.limit) || 5);
		this.state.items = lent.items.length > limit ? lent.items.slice(0, limit) : lent.items;
		if (lent.added) {
			this.repromoteManualPopover();
		}
	}
	/*
	 * The stack joins the top layer with its first toast, so an empty stack
	 * takes no style or layout while the page loads. It stays there after, so
	 * the last toast's leave still plays; show() raises it for each new toast.
	 */
	syncTopLayer() {
		if (this.state.items?.length > 0) {
			this.ensureManualPopover();
		}
	}
	syncNotifyListener(listen) {
		if (listen === true) {
			if (!this.notifyEntry?.subscribed) {
				this.notifyEntry = this.delegate('toast:notify', this.handleNotify);
			}
			return;
		}
		this.notifyEntry?.unsubscribe();
		this.notifyEntry = null;
	}
	/*
	 * Document-bus inbound. Outbound is toast:show — that name must never
	 * be the listener, and this host's own emits are ignored, or show()
	 * would recurse until limit.
	 */
	handleNotify(domEvent) {
		if (domEvent.type !== 'toast:notify') {
			return;
		}
		if (domEvent.detail?.source === this) {
			return;
		}
		const spec = domEvent.detail?.data;
		if (!spec) {
			return;
		}
		this.show({
			title: spec.title ?? spec.message ?? '',
			description: spec.description ?? '',
			itemType: spec.itemType ?? spec.type,
			timeout: spec.timeout,
			actionLabel: spec.actionLabel,
			position: spec.position,
		});
	}
	queueStampStack() {
		this.nextFrame().then(() => {
			if (!this.isDisconnected) {
				this.stampStackIndexes();
			}
		});
	}
	syncPositionAttr(position) {
		const next = POSITIONS.has(position) ? position : 'bottom-center';
		this.dataset.position = next;
		if (next !== this.state.position) {
			this.state.position = next;
		}
	}
	/**
	 * Push a toast. Returns its id (or null if empty).
	 * @param {object} spec - Toast fields.
	 * @param {string} [spec.title] - Heading line.
	 * @param {string} [spec.description] - Body line.
	 * @param {string} [spec.itemType] - default|success|info|warning|error|loading
	 * @param {string} [spec.type] - Alias of itemType (naming).
	 * @param {number} [spec.timeout] - ms; 0 = sticky; loading defaults to 0.
	 * @param {string} [spec.actionLabel] - Optional action button label.
	 * @param {string} [spec.position] - One-shot viewport corner for this host.
	 * @returns {number|null} - Toast id, or null when both title and description empty.
	 */
	show(spec = {}) {
		const title = spec.title ?? '';
		const description = spec.description ?? '';
		if (!title && !description) {
			return null;
		}
		const itemType = normalizeNoticeType(spec.itemType ?? spec.type ?? 'default');
		let timeout = spec.timeout;
		if (timeout === undefined) {
			timeout = itemType === 'loading' ? 0 : DEFAULT_TIMEOUT;
		}
		if (spec.position && POSITIONS.has(spec.position)) {
			this.state.position = spec.position;
		}
		lastToastId += 1;
		const toastId = lastToastId;
		/*
		 * No exiting key: the row owns its leave. The list writes an item into
		 * the row it already has whenever the item changes, so an exiting key
		 * here would stop a toast that is leaving when the next one arrives.
		 */
		const next = {
			id: toastId,
			toastId,
			title,
			description,
			itemType,
			timeout: Number(timeout) || 0,
			actionLabel: spec.actionLabel ?? '',
			copy: spec.copy === true,
			createdAt: Date.now(),
		};
		const items = [next, ...this.state.items];
		const limit = Math.max(1, Number(this.state.limit) || 5);
		this.state.items = items.length > limit ? items.slice(0, limit) : items;
		// A lending stack paints nothing: the outlet raises itself for the new toast.
		if (this.lentTo === null) {
			this.repromoteManualPopover();
		}
		// After the list patches, stamp deck indices for stacked CSS.
		this.nextFrame?.().then?.(() => {
			if (!this.isDisconnected) {
				this.stampStackIndexes();
			}
		});
		this.emit('toast:show', {
			id: toastId,
			item: next,
		});
		return toastId;
	}
	/**
	 * Promise helper: loading toast, then success or error.
	 * @param {Promise} task - Async work.
	 * @param {{loading?: string, success?: string|Function, error?: string|Function}} labels - Status copy.
	 * @returns {Promise} - Resolves/rejects with the task.
	 */
	async promise(task, labels = {}) {
		const loadingId = this.show({
			title: labels.loading ?? 'Loading…',
			itemType: 'loading',
			timeout: 0,
		});
		try {
			const result = await task;
			if (loadingId != null) {
				this.dismiss(loadingId);
			}
			const successText = typeof labels.success === 'function' ? labels.success(result) : (labels.success ?? 'Done');
			this.show({
				title: successText,
				itemType: 'success',
			});
			return result;
		} catch (error) {
			if (loadingId != null) {
				this.dismiss(loadingId);
			}
			const errorText = typeof labels.error === 'function' ? labels.error(error) : (labels.error ?? (error?.message || 'Something went wrong'));
			this.show({
				title: errorText,
				itemType: 'error',
			});
			throw error;
		}
	}
	dismiss(toastId) {
		this.state.items = this.state.items.filter((item) => {
			return item.toastId !== toastId && item.id !== toastId;
		});
		this.emit('toast:dismiss', {
			id: toastId,
		});
	}
	clear() {
		this.state.items = [];
	}
	/*
	 * On an outlet stack a lent toast's close and action go to the stack that
	 * owns it, so toast:dismiss and toast:action fire where the page listens.
	 */
	handleDismiss(domEvent) {
		const toastId = domEvent.detail?.data?.id;
		if (toastId === undefined) {
			return;
		}
		const lender = this.lentFrom.get(toastId);
		if (lender) {
			lender.handleDismiss(domEvent);
			return;
		}
		this.dismiss(toastId);
	}
	handleAction(domEvent) {
		const toastId = domEvent.detail?.data?.id;
		if (toastId === undefined) {
			return;
		}
		const lender = this.lentFrom.get(toastId);
		if (lender) {
			lender.handleAction(domEvent);
			return;
		}
		this.emit('toast:action', {
			id: toastId,
		});
		this.dismiss(toastId);
	}
	itemKey(item) {
		return item.toastId ?? item.id;
	}
	/**
	 * Stamp stack index (0 = front) onto live toast-item hosts for deck CSS.
	 * Called after list paint — list() owns the children; we only set a CSS var.
	 */
	stampStackIndexes() {
		stampStackDepth(this, 'ui-toast-item');
	}
	onRender() {
		this.stampStackIndexes();
	}
	render() {
		this.html`
			<div
				class="toast-viewport"
				data-position=${this.state.position}
				@toast-item:dismiss=${this.handleDismiss}
				@toast-item:action=${this.handleAction}>
				${this.filter('items', UIToastItem, this.paintsOwn, this.itemKey)}
			</div>
		`;
	}
}
customElements.define('ui-toast', UIToast);
