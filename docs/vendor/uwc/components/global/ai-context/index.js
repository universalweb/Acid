/**
 * <i0-component name="ai-context" tag="ui-ai-context" version="1.1.7">
 *
 * NAME: ai-context
 * TAG: ui-ai-context
 * CATEGORY: ai>messages>composer
 * TAGS: context, chip, prompt, composer
 * VERSION: 1.1.7
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Attached-context chip row for files, urls, and selections pinned into
 * a prompt. size is sm, md, or lg. Past a cap, +N more expands the row
 * and Show less collapses it. A long label is cut. The remove control
 * names its item.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-context
 *   .state.items=${this.state.items}
 *   .state.maxVisible=${this.state.maxVisible}
 *   @ai-context:remove=${this.handleRemove}></ui-ai-context>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // ai-context:remove detail.data is id, item.
 * static state = {
 *   items: [
 *     {
 *       id: 'file-1',
 *       label: 'notes.md',
 *       kind: 'file',
 *     },
 *   ],
 *   maxVisible: 3,
 * };
 * handleRemove(domEvent) {
 *   const removed = domEvent.detail.data.id;
 *   const next = [];
 *   const items = this.state.items;
 *   for (let index = 0; index < items.length; index += 1) {
 *     if (items[index].id !== removed) {
 *       next.push(items[index]);
 *     }
 *   }
 *   this.state.items = next;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-context:remove { id:string, item:object }
 * ai-context:toggle { expanded }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-chip
 * ui-ai-prompt
 * ui-ai-suggestions
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/chip/index.js';
import 'uwc/icon/index.js';
import { WebComponent } from 'uwc';
import { FocusAfterRemove, hasFocusWithin } from 'uwc/core/dom/focus.js';
import { isArray, isElement, isTrue } from 'uwc/core/utilities.js';
/*
 * Kind → sprite when the item omits `icon`. Read-only: never write the
 * resolved name back onto the caller item (that was the overflow lockup).
 */
const KIND_ICONS = {
	file: 'file',
	url: 'link',
	selection: 'text-select',
};
export class UIAiContextItem extends WebComponent {
	static url = import.meta.url;
	static state = {
		id: '',
		label: '',
		kind: '',
		icon: '',
		size: 'sm',
	};
	handleRemove() {
		this.emit('ai-context:remove', {
			id: this.state.id,
			item: {
				id: this.state.id,
				label: this.state.label,
				kind: this.state.kind,
				icon: this.state.icon,
			},
		});
	}
	leadingIconName() {
		if (this.state.icon) {
			return this.state.icon;
		}
		return KIND_ICONS[this.state.kind] || '';
	}
	/**
	 * Move focus to this item's remove control.
	 * @returns {boolean} True when focus landed in this row or its chip.
	 */
	focusRemove() {
		const chip = this.refs.chip;
		if (!chip) {
			return false;
		}
		if (chip.focusRemove() === true) {
			return true;
		}
		return hasFocusWithin(this);
	}
	leadingIcon() {
		if (!this.leadingIconName()) {
			return '';
		}
		return this.htmlElement`<ui-icon slot="leading" .state.name=${this.leadingIconName}></ui-icon>`;
	}
	render() {
		this.html`
			<ui-chip #chip
				.state.text=${this.state.label}
				.state.value=${this.state.id}
				.state.size=${this.state.size}
				.state.removable=${true}
				@chip:remove=${this.handleRemove}>
				${this.leadingIcon}
			</ui-chip>
		`;
	}
}
customElements.define('ui-ai-context-item', UIAiContextItem);
export class UIAiContext extends WebComponent {
	static url = import.meta.url;
	static styles = {
		aiContext: './index.css',
	};
	static state = {
		items: [],
		maxVisible: 0,
		size: 'sm',
		expanded: false,
		moreText: 'more',
		lessText: 'Show less',
	};
	/*
	 * rowState carries the row's size. motion plays an outro on a removed
	 * chip, a glide on the rest, and an intro on a new one.
	 */
	itemOptions = {
		rowState: this.rowState,
		motion: true,
	};
	/*
	 * Last hidden count. Expanded falls only when this goes from above
	 * zero to zero, so writing expanded while nothing is hidden stays.
	 */
	hiddenCount = 0;
	/*
	 * A remove whose row holds focus arms it with the item's id. The next
	 * items change follows the row's place when the id has gone.
	 */
	focusAfterRemove = new FocusAfterRemove(this);
	onConnect() {
		super.onConnect();
		this.hiddenCount = this.overflowCount();
		this.observe('maxVisible', this.syncMaxVisible);
		this.observe('expanded', this.wakeItems);
		this.observe('items', this.syncItems);
		this.observe('size', this.syncItemSize);
	}
	rowState() {
		return {
			size: this.state.size,
		};
	}
	/*
	 * size is row paint. The source items do not change, so the keep-test
	 * does not re-run; the rows already on screen take the new size.
	 */
	syncItemSize() {
		this.list('items')?.reapplyRowState();
	}
	keepVisible(item, index) {
		if (!item) {
			return false;
		}
		const maxVisible = Number(this.state.maxVisible) || 0;
		if (maxVisible <= 0 || isTrue(this.state.expanded)) {
			return true;
		}
		return index < maxVisible;
	}
	/*
	 * filter() subscribes to `items` only. A maxVisible or expanded write
	 * must notify that path so the keep-predicate re-runs without mutating
	 * caller data. Same notify CollectionEngine.retouchItems uses.
	 */
	wakeItems() {
		const current = this.state.items;
		if (!isArray(current) || current.length === 0) {
			return;
		}
		const bus = this.stateBus;
		if (bus) {
			bus.notify('items');
		}
	}
	/*
	 * maxVisible is not an items write. Note the hidden count, then
	 * re-run the keep-test. A fall to zero may write expanded, and that
	 * observer wakes items on its own.
	 */
	syncMaxVisible() {
		this.noteHiddenCount();
		this.wakeItems();
	}
	syncItems() {
		this.noteHiddenCount();
		this.decideRemoveFollow();
	}
	/*
	 * Expanded falls only on the transition from a hidden row to none.
	 * A parent that sets expanded while the count is already zero, or
	 * before the items arrive, is left as it wrote it.
	 */
	noteHiddenCount() {
		const next = this.overflowCount();
		const previous = this.hiddenCount;
		this.hiddenCount = next;
		if (previous > 0 && next === 0 && isTrue(this.state.expanded) === true) {
			this.state.expanded = false;
			this.emit('ai-context:toggle', {
				expanded: false,
			});
		}
	}
	overflowCount() {
		const maxVisible = Number(this.state.maxVisible) || 0;
		const items = this.state.items;
		const count = isArray(items) ? items.length : 0;
		if (maxVisible <= 0 || count <= maxVisible) {
			return 0;
		}
		return count - maxVisible;
	}
	hasOverflow() {
		return this.overflowCount() > 0;
	}
	overflowLabel() {
		return `+${this.overflowCount()} ${this.state.moreText}`;
	}
	overflowWords() {
		if (isTrue(this.state.expanded)) {
			return this.state.lessText;
		}
		return this.overflowLabel();
	}
	/* aria-expanded is the token true or false, not a boolean. */
	expandedWord() {
		if (isTrue(this.state.expanded)) {
			return 'true';
		}
		return 'false';
	}
	handleOverflowClick() {
		this.state.expanded = !isTrue(this.state.expanded);
		this.emit('ai-context:toggle', {
			expanded: isTrue(this.state.expanded),
		});
	}
	/*
	 * Items the row is showing. keepVisible's index is the source index.
	 */
	visibleItems() {
		const items = this.state.items;
		if (isArray(items) !== true) {
			return [];
		}
		const visible = [];
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			if (this.keepVisible(items[index], index)) {
				visible.push(items[index]);
			}
		}
		return visible;
	}
	visibleIndex(id) {
		const visible = this.visibleItems();
		const count = visible.length;
		for (let index = 0; index < count; index += 1) {
			if (visible[index]?.id === id) {
				return index;
			}
		}
		return -1;
	}
	/*
	 * The rows in the order they show, for the remove follow. The keep-test's
	 * window is the list's, and a row still leaving has left the list.
	 */
	focusHeirs() {
		return this.list('items')?.rows() ?? [];
	}
	/*
	 * The container hears the remove before the host's listener, while
	 * the row is still in the list. The follow waits for the items
	 * change that drops it, so a parent that removes the item after an
	 * await still gets it.
	 */
	handleRowRemove(domEvent) {
		const row = domEvent.target;
		if (isElement(row) !== true || row.localName !== 'ui-ai-context-item') {
			return;
		}
		this.focusAfterRemove.arm(row, row.state.id);
	}
	/*
	 * The first items change after a remove decides. The id gone means
	 * the page dropped it. The id still visible means it was kept, or
	 * the change was something else.
	 */
	decideRemoveFollow() {
		const armed = this.focusAfterRemove.armed;
		if (armed === null) {
			return;
		}
		this.focusAfterRemove.decide(this.visibleIndex(armed.key) >= 0);
	}
	/*
	 * WebKit leaves a button with no tabindex out of Tab unless the reader
	 * turned on Tab to every control. The inner button of ui-button carries
	 * 0 as well, so the removes and this control share one Tab sequence.
	 */
	overflowChip() {
		if (!this.hasOverflow()) {
			return '';
		}
		return this.htmlElement`<button #more
			type="button"
			class="ai-context-more"
			tabindex="0"
			aria-expanded=${this.expandedWord}
			@click=${this.handleOverflowClick}>
			<ui-chip
				.state.text=${this.overflowWords}
				.state.size=${this.state.size}></ui-chip>
		</button>`;
	}
	render() {
		this.html`
			<div
				data-direction="row"
				data-inline
				data-align="center"
				data-gap="sm"
				data-wrap
				role="group"
				aria-label="Attached context"
				@ai-context:remove=${this.handleRowRemove}>
				${this.filter('items', UIAiContextItem, this.keepVisible, this.itemOptions)}
				${this.overflowChip}
			</div>
		`;
	}
}
customElements.define('ui-ai-context', UIAiContext);
