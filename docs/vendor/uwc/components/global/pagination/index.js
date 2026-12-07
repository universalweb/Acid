/**
 * <i0-component name="pagination" tag="ui-pagination" version="1.1.5">
 *
 * NAME: pagination
 * TAG: ui-pagination
 * VERSION: 1.1.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-pagination — Numbered page links with first, previous, next and
 * last, that shorten a long run with an ellipsis. ui-collection only
 * has prev/next. Slots rebuild into `state.items` and render via
 * `list('items', this.slotRow)` (light html — no `^html` string
 * builder). Every control is a house button: previous and next are
 * ui-arrow-button, first and last ui-icon-button, each page a
 * ui-button. Controlled: clicking clamps and emits; the consumer owns
 * `page`.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-pagination .state.page=${this.state.page} .state.count=${42}
 *     @pagination:change=${this.handlePage}></ui-pagination>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIPagination } from './index.js';
 *   const pager = new UIPagination({ page: 3, count: 42 });
 *   document.body.append(pager);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * pagination:change { page:number }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/arrow-button/index.js';
import 'uwc/button/index.js';
import 'uwc/icon-button/index.js';
import { componentHTML, componentPartial, WebComponent } from 'uwc';
/*
 * The four fixed controls. A step is a ui-arrow-button and takes a direction;
 * an edge is a ui-icon-button and takes an icon.
 */
const NAV = {
	first: {
		kind: 'edge',
		className: 'pagination-first',
		icon: 'chevrons-left',
		label: 'First page',
	},
	prev: {
		kind: 'step',
		className: 'pagination-prev',
		direction: 'start',
		label: 'Previous page',
	},
	next: {
		kind: 'step',
		className: 'pagination-next',
		direction: 'end',
		label: 'Next page',
	},
	last: {
		kind: 'edge',
		className: 'pagination-last',
		icon: 'chevrons-right',
		label: 'Last page',
	},
};
// One object each for every row and every render: a literal in the row would be a new aria each time.
const CURRENT_PAGE = {
	current: 'page',
};
const OTHER_PAGE = {
	current: null,
};
/**
 * The slot of one fixed control.
 * @param {'first'|'prev'|'next'|'last'} key - Which control.
 * @param {number} page - The page a press goes to.
 * @param {boolean} disabled - True at the bound the control steps toward.
 * @returns {object} The list item.
 */
function navSlot(key, page, disabled) {
	return {
		...NAV[key],
		id: `nav-${key}`,
		page,
		disabled,
	};
}
/**
 * Append start through end, keeping only pages that exist.
 * @param {Array<number|string>} slots - The run so far.
 * @param {number} start - First page to add.
 * @param {number} end - Last page to add.
 * @param {number} total - The page count.
 * @returns {Array<number|string>} The same array.
 */
function pushPages(slots, start, end, total) {
	for (let value = start; value <= end; value += 1) {
		if (value >= 1 && value <= total) {
			slots.push(value);
		}
	}
	return slots;
}
export class UIPagination extends WebComponent {
	static url = import.meta.url;
	static styles = {
		pagination: './index.css',
	};
	static state = {
		page: 1,
		count: 1,
		siblings: 1,
		boundaries: 1,
		showEdges: true,
		// Derived nav/page/gap slots for list() — rebuilt at observe-time.
		items: [],
	};
	onConnect() {
		this.observe('page', this.syncSlots);
		this.observe('count', this.syncSlots);
		this.observe('siblings', this.syncSlots);
		this.observe('boundaries', this.syncSlots);
		this.observe('showEdges', this.syncSlots);
		this.syncSlots();
	}
	goTo(page) {
		const total = Math.max(1, Number(this.state.count) || 1);
		const target = Math.min(Math.max(1, page), total);
		if (target !== this.state.page) {
			this.state.page = target;
			this.emit('pagination:change', {
				page: target,
			});
		}
	}
	/**
	 * A control goes to the page its slot names.
	 * @param {CustomEvent} domEvent - The control's own press event.
	 * @param {object} item - The slot the row was drawn from.
	 * @returns {void}
	 */
	handleGo(domEvent, item) {
		this.goTo(item.page);
	}
	/*
	 * Visible page numbers and gap markers. A cut run always fills the same
	 * number of slots. The window grows toward the far end, so Next and Last
	 * stay in place when the page changes.
	 */
	pages(page, total) {
		const siblings = Number(this.state.siblings) || 1;
		const boundaries = Number(this.state.boundaries) || 1;
		const totalSlots = (siblings * 2) + 3 + (boundaries * 2);
		if (total <= totalSlots) {
			return pushPages([], 1, total, total);
		}
		const leftSibling = Math.max(
			Math.min(page - siblings, total - boundaries - (siblings * 2) - 1),
			boundaries + 2
		);
		const rightSibling = Math.min(
			Math.max(page + siblings, boundaries + (siblings * 2) + 2),
			total - boundaries - 1
		);
		const slots = pushPages([], 1, boundaries, total);
		if (leftSibling > boundaries + 2) {
			slots.push('…');
		} else {
			pushPages(slots, boundaries + 1, leftSibling - 1, total);
		}
		pushPages(slots, leftSibling, rightSibling, total);
		if (rightSibling < total - boundaries - 1) {
			slots.push('…');
		} else {
			pushPages(slots, rightSibling + 1, total - boundaries, total);
		}
		pushPages(slots, total - boundaries + 1, total, total);
		return slots;
	}
	syncSlots() {
		const page = Math.max(1, Number(this.state.page) || 1);
		const total = Math.max(1, Number(this.state.count) || 1);
		const atStart = page <= 1;
		const atEnd = page >= total;
		const slots = [];
		if (this.state.showEdges) {
			slots.push(navSlot('first', 1, atStart));
		}
		slots.push(navSlot('prev', page - 1, atStart));
		const pageSlots = this.pages(page, total);
		const pageSlotCount = pageSlots.length;
		let gapCount = 0;
		for (let index = 0; index < pageSlotCount; index += 1) {
			const slot = pageSlots[index];
			if (slot === '…') {
				slots.push({
					id: `gap-${gapCount}`,
					kind: 'gap',
				});
				gapCount += 1;
			} else {
				slots.push({
					id: `page-${slot}`,
					kind: 'page',
					page: slot,
					active: slot === page,
				});
			}
		}
		slots.push(navSlot('next', page + 1, atEnd));
		if (this.state.showEdges) {
			slots.push(navSlot('last', total, atEnd));
		}
		this.state.items = slots;
	}
	/*
	 * One row per slot. A control is a partial, not componentHTML: the row has
	 * a listener, and its handler is handed the slot the row was drawn from. A
	 * slot keeps its kind for as long as its key lives, so a row is always
	 * patched by the literal that built it: the page that becomes current is
	 * the same ui-button with another variant, tone and aria.
	 */
	slotRow(item) {
		switch (item.kind) {
			case 'gap': {
				return componentHTML`<span class="pagination-gap" data-direction="row" data-inline data-align="center" data-justify="center" aria-hidden="true">…</span>`;
			}
			case 'step': {
				return componentPartial`<ui-arrow-button class=${`pagination-nav ${item.className}`} exportparts="button: nav" .state.direction=${item.direction} .state.variant=${'outline'} .state.size=${'sm'} .state.circle=${false} .state.tooltip=${item.label} .state.disabled=${item.disabled} @arrow-button:step=${this.handleGo}></ui-arrow-button>`;
			}
			case 'edge': {
				return componentPartial`<ui-icon-button class=${`pagination-nav ${item.className}`} exportparts="button: nav" .state.icon=${item.icon} .state.variant=${'outline'} .state.size=${'sm'} .state.tooltip=${item.label} .state.disabled=${item.disabled} @icon-button:click=${this.handleGo}></ui-icon-button>`;
			}
			default: {
				return componentPartial`<ui-button class="pagination-page" exportparts="button: page" ?data-active=${item.active} .state.text=${String(item.page)} .state.variant=${item.active ? 'solid' : 'outline'} .state.tone=${item.active ? 'primary' : 'neutral'} .state.size=${'xs'} .state.aria=${item.active ? CURRENT_PAGE : OTHER_PAGE} @button:click=${this.handleGo}></ui-button>`;
			}
		}
	}
	slotKey(item) {
		return item.id;
	}
	render() {
		this.html`
			<nav class="pagination" data-direction="row" data-inline data-wrap data-align="center" data-gap="xs" aria-label="Pagination">
				${this.list('items', this.slotRow, this.slotKey)}
			</nav>
		`;
	}
}
customElements.define('ui-pagination', UIPagination);
