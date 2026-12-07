/**
 * <i0-component name="ai-suggestions" tag="ui-ai-suggestions" version="1.1.4">
 *
 * NAME: ai-suggestions
 * TAG: ui-ai-suggestions
 * VERSION: 1.1.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Starter chips for an empty chat. A press emits ai-suggestions:select.
 * An empty list hides the block.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-ai-suggestions
 *   .state.items=${this.state.starters}
 *   @ai-suggestions:select=${this.handleSelect}></ui-ai-suggestions>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // ai-suggestions:select detail.data is value, label, item.
 * static state = {
 *   picked: '',
 *   starters: [
 *     'Quote a swap',
 *   ],
 * };
 * handleSelect(domEvent) {
 *   this.state.picked = domEvent.detail.data.value;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * ai-suggestions:select { value:string, label:string, item:object }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/text/index.js';
import { componentPartial, isString, WebComponent } from 'uwc';
import { isArray } from 'uwc/core/utilities.js';
function itemValue(item) {
	if (isString(item)) {
		return item;
	}
	return item.value ?? item.label ?? item.id ?? '';
}
function itemLabel(item) {
	if (isString(item)) {
		return item;
	}
	return item.label ?? item.value ?? item.id ?? '';
}
function itemIcon(item) {
	if (isString(item)) {
		return '';
	}
	return item.icon || '';
}
export class UIAiSuggestions extends WebComponent {
	static url = import.meta.url;
	static styles = {
		suggestions: './index.css',
	};
	static state = {
		heading: 'Try asking',
		items: [],
		disabled: false,
		// What the list paints: one row per item, each carrying the disabled flag.
		rows: [],
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'items',
			'disabled',
		], this.syncRows);
		this.syncRows();
	}
	/*
	 * A row is painted from its own object, and a row whose item did not change
	 * is not painted again. So the owner's disabled flag rides on the row: a
	 * flip builds new rows, and every chip takes it.
	 */
	syncRows() {
		const items = isArray(this.state.items) ? this.state.items : [];
		const disabled = this.state.disabled === true;
		const count = items.length;
		const rows = [];
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			rows.push({
				value: String(itemValue(item)),
				label: String(itemLabel(item)),
				icon: itemIcon(item),
				disabled,
				index,
			});
		}
		this.state.rows = rows;
	}
	rowKey(row) {
		return row.value;
	}
	// wrap: a suggestion is a sentence, and a long one runs onto more lines.
	renderRow(row) {
		return componentPartial`
			<ui-button class="aisug-chip" data-value=${row.value}
				.state.text=${row.label}
				.state.leadicon=${row.icon}
				.state.variant=${'outline'}
				.state.size=${'xs'}
				.state.wrap=${true}
				.state.disabled=${row.disabled}
				@button:click=${this.handleSelect}></ui-button>
		`;
	}
	handleSelect(domEvent, row) {
		if (this.state.disabled) {
			return;
		}
		const items = this.state.items;
		this.emit('ai-suggestions:select', {
			value: row.value,
			label: row.label,
			item: isArray(items) ? items[row.index] ?? null : null,
		});
	}
	// Each optional part is in the DOM only while it shows.
	headPart() {
		if (!this.state.heading) {
			return '';
		}
		return this.htmlElement`<ui-text class="aisug-head" .state.text=${this.state.heading} .state.variant=${'overline'} .state.tone=${'muted'}></ui-text>`;
	}
	listPart() {
		if (this.state.items.length === 0) {
			return '';
		}
		return this.htmlElement`
			<section class="aisug" data-direction="column" data-align="center" data-gap="sm">
				${this.headPart}
				<div class="aisug-list" data-direction="row" data-wrap data-justify="center" data-gap="xs">
					${this.list('rows', this.renderRow, this.rowKey)}
				</div>
			</section>
		`;
	}
	render() {
		this.html`
			${this.listPart}
		`;
	}
}
customElements.define('ui-ai-suggestions', UIAiSuggestions);
