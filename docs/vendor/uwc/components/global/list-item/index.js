/**
 * <i0-component name="list-item" tag="ui-list-item" version="1.2.0">
 *
 * NAME: list-item
 * TAG: ui-list-item
 * VERSION: 1.2.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Display row for ui-list. Marks via shared
 * empty/positive/negative/partial vocabulary, each painted in what it
 * means: positive success, negative danger, partial warning; empty
 * keeps the row colour. markTone colours the glyph itself, for a custom
 * icon. Slot for authored label; label state for items[].
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-list-item checked>Ship the glyph</ui-list-item>
 *   <ui-list-item mark=${'negative'}>Rejected</ui-list-item>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIListItem } from './index.js';
 *   const host = new UIListItem({
 *     label: 'Appended',
 *     mark: 'positive',
 *   });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-04
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import {
	isSlotFilled,
	markIcon,
	normalizeMark,
	WebComponent,
} from 'uwc';
import { isEmpty } from 'uwc/core/utilities.js';
// The colour each mark means. An empty mark keeps the row's colour.
const MARK_TONES = new Map([
	[
		'positive',
		'success',
	],
	[
		'negative',
		'danger',
	],
	[
		'partial',
		'warning',
	],
]);
export class UIListItem extends WebComponent {
	static url = import.meta.url;
	static styles = {
		listItem: './index.css',
	};
	static attrs = {
		checked: {
			state: 'checked',
		},
		mark: {
			state: 'mark',
		},
	};
	static state = {
		label: '',
		icon: '',
		tone: 'default',
		// The glyph's own tone (ui-icon tones). Empty = the mark's meaning.
		markTone: '',
		mark: '',
		checked: false,
	};
	onConnect() {
		this.setAttribute('role', 'listitem');
		this.observe([
			'mark',
			'checked',
			'icon',
			'tone',
		], this.syncHost);
		this.syncHost();
	}
	syncHost() {
		this.dataset.mark = this.resolvedMark();
		this.dataset.tone = this.state.tone || 'default';
		this.toggleAttribute('data-has-icon', !isEmpty(this.state.icon));
	}
	resolvedMark() {
		if (!isEmpty(this.state.mark)) {
			return normalizeMark(this.state.mark);
		}
		if (this.state.checked) {
			return 'positive';
		}
		return 'empty';
	}
	markGlyph() {
		if (!isEmpty(this.state.icon)) {
			return this.state.icon;
		}
		return markIcon(this.resolvedMark());
	}
	/*
	 * The glyph's colour. markTone wins. Otherwise the mark says what it
	 * means: positive is success, negative danger, partial warning. An empty
	 * mark or a bare icon keeps the row's colour.
	 */
	markToneName() {
		if (!isEmpty(this.state.markTone)) {
			return this.state.markTone;
		}
		return MARK_TONES.get(this.resolvedMark()) ?? 'default';
	}
	syncMarkSlot() {
		this.toggleAttribute('data-slot-mark', isSlotFilled(this.refs.mark));
	}
	onRender() {
		this.syncMarkSlot();
	}
	render() {
		this.html`
			<span class="list-item-row">
				<ui-icon
					class="list-item-mark"
					aria-hidden="true"
					.state.name=${this.markGlyph}
					.state.tone=${this.markToneName}
					.state.size=${'sm'}></ui-icon>
				<slot name="mark" #mark @slotchange=${this.syncMarkSlot}></slot>
				<span class="list-item-body" data-direction="column">
					<slot>${this.state.label}</slot>
				</span>
			</span>
		`;
	}
}
customElements.define('ui-list-item', UIListItem);
