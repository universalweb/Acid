/**
 * <i0-component name="meta-list" tag="ui-meta-list" version="1.1.2">
 *
 * NAME: meta-list
 * TAG: ui-meta-list
 * VERSION: 1.1.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Inline labelled meta row. Separator is presence-selected:
 * separatorHtml (trusted markup) wins over separatorIcon (sprite name)
 * wins over separator (any character). Empty string = no separator.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-meta-list .state.items=${[
 *     { id: 'os', label: 'macOS' },
 *     { id: 'cpu', label: '10 cores' },
 *   ]}></ui-meta-list>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIMetaList } from './index.js';
 *   const host = new UIMetaList({
 *     items: [
 *       { id: 'os', label: 'macOS' },
 *       { id: 'cpu', label: '10 cores' },
 *     ],
 *     separatorIcon: 'chevron-right',
 *   });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import {
	componentHTML,
	WebComponent,
} from 'uwc';
import { isEmpty } from 'uwc/core/utilities.js';
import { UITimeAgo } from 'uwc/time-ago/index.js';
export class UIMetaList extends WebComponent {
	static url = import.meta.url;
	static styles = {
		metaList: './index.css',
	};
	static state = {
		items: [],
		separator: '·',
		separatorIcon: '',
		separatorHtml: '',
	};
	/*
	 * Presence is the mode. html > icon > text; every key empty → none.
	 * Bound bare on the list so a key write patches data-separator.
	 */
	separatorMode() {
		if (!isEmpty(this.state.separatorHtml)) {
			return 'html';
		}
		if (!isEmpty(this.state.separatorIcon)) {
			return 'icon';
		}
		if (!isEmpty(this.state.separator)) {
			return 'char';
		}
		return 'none';
	}
	/*
	 * Take the index from the ARGUMENT, not from `items.indexOf(item)`. The list
	 * calls a row renderer as `renderFn.call(component, item, itemIndex)`, and the
	 * item handed over does not necessarily satisfy identity against the array the
	 * component reads back — indexOf returned -1 for every row, so `first` was
	 * false throughout and the list painted a LEADING separator before the first
	 * label. The index is supplied precisely so a row never has to search for
	 * itself.
	 */
	/*
	 * A row's words: its label, or, when the row has a time, how long ago that
	 * was in words that keep themselves current (ui-time-ago), led by the label.
	 * The exact time is the phrase's tooltip. Each timed row builds its own
	 * element: an htmlElement literal is one cached node per component, so
	 * every row would share it.
	 */
	labelPart(item) {
		const label = item?.label ?? '';
		if (!item?.time) {
			return label;
		}
		return new UITimeAgo({
			time: item.time,
			prefix: label,
		});
	}
	/*
	 * The separators stay hidden attributes (keep:light): a row function takes no
	 * part, and the flag is the row's own index.
	 */
	metaRow(item, itemIndex) {
		const first = itemIndex === 0;
		const label = this.labelPart(item);
		switch (this.separatorMode()) {
			case 'html': {
				return componentHTML`<li class="meta-list-item" data-direction="row" data-inline data-align="center" ?data-first=${first}>
					<span class="meta-list-separator meta-list-separator-html" aria-hidden="true" ?hidden=${first}>^html${this.state.separatorHtml}</span>
					<span class="meta-list-label">${label}</span>
				</li>`;
			}
			case 'icon': {
				return componentHTML`<li class="meta-list-item" data-direction="row" data-inline data-align="center" ?data-first=${first}>
					<ui-icon class="meta-list-separator meta-list-separator-icon" aria-hidden="true" ?hidden=${first} .state.name=${this.state.separatorIcon} .state.size=${'sm'}></ui-icon>
					<span class="meta-list-label">${label}</span>
				</li>`;
			}
			case 'char': {
				return componentHTML`<li class="meta-list-item" data-direction="row" data-inline data-align="center" ?data-first=${first}>
					<span class="meta-list-separator meta-list-separator-char" aria-hidden="true" ?hidden=${first}>${this.state.separator}</span>
					<span class="meta-list-label">${label}</span>
				</li>`;
			}
			default: {
				return componentHTML`<li class="meta-list-item" data-direction="row" data-inline data-align="center" ?data-first=${first}>
					<span class="meta-list-label">${label}</span>
				</li>`;
			}
		}
	}
	render() {
		this.html`
			<ul class="meta-list" data-direction="row" data-wrap data-align="center" data-row-gap="xs" data-separator=${this.separatorMode}>
				${this.list('items', this.metaRow)}
			</ul>
		`;
	}
}
customElements.define('ui-meta-list', UIMetaList);
