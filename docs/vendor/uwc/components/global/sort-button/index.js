/**
 * <i0-component name="sort-button" tag="ui-sort-button" version="1.0.2">
 *
 * NAME: sort-button
 * TAG: ui-sort-button
 * CATEGORY: base>data>collections>tables
 * TAGS: sort, column, header, order
 * VERSION: 1.0.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-sort-button — A column title that asks for a sort: a press names
 * its column and the next direction, and whatever owns the rows sorts
 * them. The arrow shows on hover and while sorted, up for ascending and
 * down for descending. The button never changes its own state, and its
 * owner passes sorted and direction back. In a header cell, the cell
 * lends its padding through the CSS variables; out of a cell, set them
 * yourself.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <div data-direction="row" data-wrap data-gap="xs" data-align="center" @sort-button:change=${this.handleSort}>
 *   <ui-text .state.variant=${'caption'} .state.tone=${'muted'}>Sort by</ui-text>
 *   <ui-sort-button .state.label=${'Service'} .state.value=${'label'} .state.sorted=${this.state.sortKey === 'label'} .state.direction=${this.state.sortDirection}></ui-sort-button>
 *   <ui-sort-button .state.label=${'Requests'} .state.value=${'requests'} .state.sorted=${this.state.sortKey === 'requests'} .state.direction=${this.state.sortDirection}></ui-sort-button>
 *   <ui-sort-button .state.label=${'Deployed'} .state.value=${'deployed'} .state.sorted=${this.state.sortKey === 'deployed'} .state.direction=${this.state.sortDirection}></ui-sort-button>
 * </div>
 * <ui-text .state.variant=${'caption'}>${this.state.order}</ui-text>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // sort-button:change detail.data is value and the next direction.
 * static state = {
 *   sortKey: 'label',
 *   sortDirection: 'asc',
 *   services: [
 *     {
 *       label: 'api-gateway',
 *       requests: 184200,
 *       deployed: '2026-11-10T08:12',
 *     },
 *     {
 *       label: 'auth',
 *       requests: 96350,
 *       deployed: '2026-11-09T22:40',
 *     },
 *   ],
 *   order: 'api-gateway · auth',
 * };
 * handleSort(domEvent) {
 *   const data = domEvent.detail.data;
 *   const services = sortRows(this.state.services, data.value, data.direction);
 *   const labels = [];
 *   const serviceCount = services.length;
 *   for (let index = 0; index < serviceCount; index += 1) {
 *     labels.push(services[index].label);
 *   }
 *   this.assignState({
 *     sortKey: data.value,
 *     sortDirection: data.direction,
 *     order: labels.join(' · '),
 *   });
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * sort-button:change { value:string, direction:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-table
 * ui-tree-table
 * ui-statistic-table
 * ui-collection
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Thomas Marchi
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/invert-arrow/index.js';
import { WebComponent } from 'uwc';
import { sortDirection } from 'uwc/core/sort/compare.js';
import { nextSortDirection } from 'uwc/core/table/columns.js';
export class UISortButton extends WebComponent {
	static url = import.meta.url;
	static styles = {
		sortButton: './index.css',
	};
	static state = {
		label: '',
		value: '',
		sorted: false,
		direction: 'asc',
		align: 'start',
	};
	// A press asks for the next sort: the other direction on the sorted column, ascending on any other.
	handleClick() {
		this.emit('sort-button:change', {
			value: this.state.value,
			direction: nextSortDirection(this.state.sorted, this.state.direction),
		});
	}
	// The arrow points up while the rows run ascending, and up on a column a press would sort ascending.
	arrowInverted() {
		return this.state.sorted !== true || sortDirection(this.state.direction) === 'asc';
	}
	// A column read from its end keeps its words on that edge, so the arrow goes before them.
	arrowOrder() {
		return this.state.align === 'end' ? 'first' : 'none';
	}
	render() {
		this.html`
			<button class="sort-button" type="button" data-plain data-direction="row" data-align="center" data-gap="xs"
				data-justify=${this.state.align || 'start'}
				?data-sorted=${this.state.sorted}
				@click=${this.handleClick}>
				<span class="sort-button-label truncate">${this.state.label}</span>
				<ui-invert-arrow class="sort-button-arrow" aria-hidden="true"
					data-order=${this.arrowOrder}
					.state.inverted=${this.arrowInverted}
					.state.size=${'xs'}></ui-invert-arrow>
			</button>
		`;
	}
}
customElements.define('ui-sort-button', UISortButton);
