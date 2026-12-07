/**
 * <i0-component name="notification" tag="ui-notification" version="1.0.5">
 *
 * NAME: notification
 * TAG: ui-notification
 * VERSION: 1.0.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-notification — toast stack + history pane. An empty host is marked
 * but not shown, and joins the top layer with its first item or when
 * its centre opens.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <button type="button" @click=${this.handleShow}>Show</button>
 * <ui-notification #notices @notification:show=${this.handleShown}></ui-notification>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // notification:show detail.data is id.
 * static state = {
 *   shown: 0,
 * };
 * handleShow() {
 *   this.refs.notices?.show({
 *     heading: 'Quote',
 *     message: 'The yard is open.',
 *   });
 * }
 * handleShown(domEvent) {
 *   this.state.shown = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * notification:show { id:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/notification-panel/index.js';
import { WebComponent } from 'uwc';
import { mergeLent, OutletLending } from 'uwc/core/layers/outletLending.js';
import { normalizeNoticeType, stampStackDepth } from 'uwc/notice-stack.js';
import { NotificationItem } from 'uwc/notification-item/index.js';
const DEFAULT_TIMEOUT = 3200;
const POSITIONS = new Set([
	'top-end', 'top-start', 'bottom-end', 'bottom-start',
]);
/*
 * Everything outside an open showModal dialog is inert. While the newest
 * modal layer draws an outlet, every stack outside that dialog lends the
 * outlet's stack its notifications (core/layers/outletLending.js); card and
 * panel actions go back to the stack that owns each one.
 */
const lending = new OutletLending('notification');
// One count for every stack, so a lent notification keeps an id no other stack holds.
let lastNoticeId = 0;
/**
 * `<ui-notification>` — toast stack + history pane.
 *
 * Center pane is a composed `<ui-notification-panel>`. Toasts hide while the
 * pane is open (`centerOpen`) so they do not double-show.
 *
 * Config (static state / `.state=`):
 * - `position` — toast corner: `top-end` | `top-start` | `bottom-end` | `bottom-start`
 * - `clickAction` — body click: `hide` (default, Mac-like) | `remove`
 * - `centerOpen` — notification center pane open
 *
 * `show({ message, heading?, itemType?, timeout?, autoRemove? })` pushes a toast.
 * Hidden items stay in the center until removed via X or `dismiss(id)`.
 */
export class UINotification extends WebComponent {
	static url = import.meta.url;
	static styles = {
		notificationStack: './notification-stack.css',
	};
	static state = {
		items: [],
		position: 'top-end',
		clickAction: 'hide',
		centerOpen: false,
		/*
		 * How many cards stay on screen. Beyond this the stack LAYERS rather than
		 * growing: deeper cards scale back and peek out behind the front one, so a
		 * burst of notifications reads as a pile instead of a column that runs off
		 * the viewport. Hover or focus fans the pile back out. Nothing is dropped
		 * — the overflow is still in `items` and still in the centre.
		 */
		stackLimit: 4,
	};
	// The outlet stack this stack lends its notifications to, or null while it paints them.
	lentTo = null;
	// On an outlet stack: each lent notification's key, to the stack that owns it.
	lentFrom = new Map();
	onConnect() {
		super.onConnect();
		this.markManualPopover();
		this.observe('items', this.queueStampStack);
		this.observe('items', this.handleItemsChange);
		this.observe([
			'items',
			'centerOpen',
		], this.syncTopLayer);
		this.syncTopLayer();
		this.delegate('notification-center:toggle', this.handleCenterToggle);
		this.delegate('notification-center:open', this.handleCenterOpen);
		this.delegate('notification-center:close', this.handleCenterClose);
		this.observe('centerOpen', this.syncCenterOpen);
		this.syncCenterOpen(this.state.centerOpen);
		this.observe('position', this.syncPositionAttr);
		this.syncPositionAttr(this.state.position);
		lending.join(this);
	}
	onDisconnect() {
		lending.leave(this);
	}
	/*
	 * A lending stack's notifications changed, so the outlet shows the new set.
	 * hide and markAllSeen write inside an item, so they call this too.
	 */
	handleItemsChange() {
		if (this.lentTo !== null) {
			lending.queue();
		}
	}
	/**
	 * Lend this stack's notifications to an outlet stack, or paint them again.
	 * @param {UINotification|null} view - The outlet stack that shows them, or null.
	 * @returns {void}
	 */
	lendTo(view) {
		if (this.lentTo === view) {
			return;
		}
		this.lentTo = view;
		this.list('items')?.refreshView();
	}
	/**
	 * On an outlet stack: show the notifications its lenders hold, newest
	 * first, at the corner of the stack that showed the newest. Its centre
	 * closes when nothing lends to it any more.
	 * @param {UINotification[]} lenders - The stacks that lend to this one.
	 * @returns {void}
	 */
	showLent(lenders) {
		const lent = mergeLent(this, lenders);
		this.lentFrom = lent.lentFrom;
		if (lent.newestLender) {
			this.state.position = lent.newestLender.state.position;
		}
		this.state.items = lent.items;
		if (lenders.length === 0) {
			this.state.centerOpen = false;
		}
		if (lent.added) {
			this.repromoteManualPopover();
		}
	}
	itemKey(item) {
		return item.itemId ?? item.id;
	}
	// The stacks that own what an outlet stack shows.
	lenders() {
		return new Set(this.lentFrom.values());
	}
	/*
	 * The stack joins the top layer with its first notification, or when the
	 * centre opens, so an empty stack takes no style or layout while the page
	 * loads. It stays there after, so a leave still plays; show() raises it for
	 * each new notification.
	 */
	syncTopLayer() {
		if (this.state.items?.length > 0 || this.state.centerOpen === true) {
			this.ensureManualPopover();
		}
	}
	/* Depth is stamped AFTER the list paints — list() owns the children, this
	   only writes a CSS var onto each one. */
	queueStampStack() {
		this.nextFrame().then(() => {
			if (!this.isDisconnected) {
				this.stampStackIndexes();
			}
		});
	}
	stampStackIndexes() {
		stampStackDepth(this, 'ui-notification-item');
		this.style.setProperty('--stack-limit', String(this.state.stackLimit));
	}
	onRender() {
		this.stampStackIndexes();
	}
	syncCenterOpen(isOpen) {
		this.toggleAttribute('data-center-open', Boolean(isOpen));
	}
	syncPositionAttr(position) {
		const next = POSITIONS.has(position) ? position : 'top-end';
		this.dataset.position = next;
		if (next !== this.state.position) {
			this.state.position = next;
		}
	}
	show(spec = {}) {
		const message = spec.message;
		if (!message) {
			return null;
		}
		lastNoticeId += 1;
		const itemId = lastNoticeId;
		const position = spec.position;
		if (position && POSITIONS.has(position)) {
			this.state.position = position;
		}
		this.state.items.unshift({
			id: itemId,
			itemId,
			/* Same six kinds ui-toast accepts — one vocabulary for the notice family,
			   so a "warning" cannot mean different things in the two surfaces. */
			itemType: normalizeNoticeType(spec.itemType ?? spec.type ?? 'default'),
			message,
			timeout: spec.timeout ?? DEFAULT_TIMEOUT,
			heading: spec.heading ?? 'Notification',
			autoRemove: Boolean(spec.autoRemove),
			copy: spec.copy === true,
			muted: false,
			seen: false,
			createdAt: Date.now(),
		});
		// A lending stack paints nothing: the outlet raises itself for the new card.
		if (this.lentTo === null) {
			this.repromoteManualPopover();
		}
		this.emit('notification:show', {
			id: itemId,
		});
		return itemId;
	}
	hide(itemId) {
		const items = this.state.items;
		const itemCount = items.length;
		for (let index = 0; index < itemCount; index++) {
			const item = items[index];
			if (item.itemId === itemId || item.id === itemId) {
				item.muted = true;
				item.timeout = 0;
				break;
			}
		}
		this.handleItemsChange();
	}
	dismiss(itemId) {
		this.state.items = this.state.items.filter((item) => {
			return item.itemId !== itemId && item.id !== itemId;
		});
	}
	clear() {
		this.state.items = [];
	}
	/*
	 * While this stack lends, its centre opens in the outlet stack, which lists
	 * the lent notifications inside the open dialog.
	 */
	openCenter() {
		if (this.lentTo !== null) {
			this.lentTo.openCenter();
			return;
		}
		this.state.centerOpen = true;
	}
	closeCenter() {
		if (this.lentTo !== null) {
			this.lentTo.closeCenter();
			return;
		}
		this.state.centerOpen = false;
	}
	toggleCenter() {
		if (this.lentTo !== null) {
			this.lentTo.toggleCenter();
			return;
		}
		if (this.state.centerOpen) {
			this.closeCenter();
			return;
		}
		this.openCenter();
	}
	/*
	 * The centre bus reaches every stack. An outlet stack leaves it to the
	 * stacks that lend to it, so one request opens one centre.
	 */
	handleCenterToggle() {
		if (lending.isOutlet(this) === false) {
			this.toggleCenter();
		}
	}
	handleCenterOpen() {
		if (lending.isOutlet(this) === false) {
			this.openCenter();
		}
	}
	handleCenterClose() {
		if (lending.isOutlet(this) === false) {
			this.closeCenter();
		}
	}
	markAllSeen() {
		const items = this.state.items;
		const itemCount = items.length;
		for (let index = 0; index < itemCount; index++) {
			items[index].seen = true;
		}
		this.handleItemsChange();
	}
	/*
	 * On an outlet stack a lent notification's activate, hide and remove go to
	 * the stack that owns it.
	 */
	handleActivate(domEvent) {
		const itemId = domEvent.detail?.data?.id;
		if (itemId === undefined) {
			return;
		}
		const lender = this.lentFrom.get(itemId);
		if (lender) {
			lender.handleActivate(domEvent);
			return;
		}
		if (this.state.clickAction === 'remove') {
			this.dismiss(itemId);
			return;
		}
		this.hide(itemId);
	}
	handleHide(domEvent) {
		const itemId = domEvent.detail?.data?.id;
		if (itemId === undefined) {
			return;
		}
		const lender = this.lentFrom.get(itemId);
		if (lender) {
			lender.handleHide(domEvent);
			return;
		}
		this.hide(itemId);
	}
	handleRemove(domEvent) {
		const itemId = domEvent.detail?.data?.id;
		if (itemId === undefined) {
			return;
		}
		const lender = this.lentFrom.get(itemId);
		if (lender) {
			lender.handleRemove(domEvent);
			return;
		}
		this.dismiss(itemId);
	}
	/*
	 * The panel emits BOTH `:open` and `:close`; handling only the latter meant a
	 * consumer calling `panel.open()` directly — a public method — left the host
	 * unaware, so `centerOpen` stayed false and the toast stack kept showing
	 * alongside the very panel that already lists everything. Both directions are
	 * handled now, and openCenter/closeCenter are idempotent, so the host-driven
	 * path does not bounce back through here.
	 */
	handlePanelOpen() {
		this.openCenter();
	}
	handlePanelClose() {
		this.closeCenter();
	}
	// An outlet stack's panel marks and clears the notifications of the stacks that own them.
	handlePanelClear() {
		if (this.lentFrom.size > 0) {
			for (const lender of this.lenders()) {
				lender.markAllSeen();
			}
			return;
		}
		this.markAllSeen();
	}
	handlePanelDelete() {
		if (this.lentFrom.size > 0) {
			for (const lender of this.lenders()) {
				lender.clear();
			}
			return;
		}
		this.clear();
	}
	// The keep-test of the card list: a lending stack paints none, and a hidden card stays in the centre only.
	isToastVisible(item) {
		return this.lentTo === null && !item.muted;
	}
	unreadCount() {
		const items = this.state.items;
		const itemCount = items.length;
		let count = 0;
		for (let index = 0; index < itemCount; index++) {
			if (!items[index].seen) {
				count += 1;
			}
		}
		return count;
	}
	render() {
		this.html`
			<div
				class="notification-stack"
				data-position=${this.state.position}
				?hidden=${this.state.centerOpen}
				@notification:activate=${this.handleActivate}
				@notification:hide=${this.handleHide}
				@notification:remove=${this.handleRemove}>
				${this.filter('items', NotificationItem, this.isToastVisible)}
			</div>
			<ui-notification-panel
				.state.items=${this.state.items}
				.state.open=${this.state.centerOpen}						@notification-panel:open=${this.handlePanelOpen}				@notification-panel:close=${this.handlePanelClose}
				@notification-panel:clear=${this.handlePanelClear}
				@notification-panel:delete=${this.handlePanelDelete}
				@notification:activate=${this.handleActivate}
				@notification:remove=${this.handleRemove}></ui-notification-panel>
		`;
	}
}
customElements.define('ui-notification', UINotification);
