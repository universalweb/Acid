/*
	DESCRIPTION: ui-menubar-pane — one sliding menu pane inside ui-menubar.
	Slide/active are CSS-driven from flags the parent stamps (same PaneTrack
	mechanic as ui-nav-pane). This pane keeps the item list and slots it
	into ui-menu-pane, which is layout only.
	REJECTED reusing ui-nav-pane — that pane's policy is nav-links + a default
	slot for rich views. Menu rows are ui-menu-item. Same slide mechanic,
	different contents; sharing the pane CE would fork its render.
	REJECTED rendering all menus through UIMenu.state.items — that swaps one
	list in place and cannot slide. Each menu stays mounted as a pane.
*/
import 'uwc/menu/menu-pane.js';
import { WebComponent } from 'uwc';
import { applySlideFlags } from 'uwc/core/dom/paneTrack.js';
import { isFunction } from 'uwc/core/utilities.js';
import { UIMenuItem } from 'uwc/menu-item/index.js';
function paneColumnCount(count) {
	return Number(count) || 0;
}
export class UIMenubarPane extends WebComponent {
	static url = import.meta.url;
	static styles = {
		menubarPane: './menubar-pane.css',
	};
	static state = {
		label: '',
		// An icon-only menu has no label. Its tooltip names the trigger and this group.
		tooltip: '',
		items: [],
		columns: [],
		columnCount: 0,
		menuIndex: 0,
		panelIndex: 0,
		active: false,
		slideOffset: 0,
	};
	onConnect() {
		this.classList.add('slide-pane');
		this.observe('columnCount', this.syncColumnsAttr);
	}
	onMount() {
		this.observe('active', this.reflectActive, {
			immediate: true,
		});
		this.observe('slideOffset', this.reflectOffset, {
			immediate: true,
		});
		this.syncColumnsAttr();
	}
	syncColumnsAttr() {
		this.toggleAttribute('data-columns', paneColumnCount(this.state.columnCount) > 0);
	}
	paneLayout() {
		if (paneColumnCount(this.state.columnCount) > 0) {
			return 'columns';
		}
		return 'stack';
	}
	reflectActive(next) {
		applySlideFlags(this, next, this.state.slideOffset);
	}
	reflectOffset(next) {
		applySlideFlags(this, this.state.active, next);
	}
	/**
	 * Row fields for one pane row. The menubar stamps checks, set size,
	 * and the submenu policy. Selectability comes from this pane's rows.
	 * @param {object} item - Source row.
	 * @param {number} index - Index in this pane.
	 * @returns {object|null} Row fields, or null when the parent cannot stamp them.
	 */
	rowState(item, index) {
		const owner = this.parentComponent;
		if (!isFunction(owner?.stampRow)) {
			return null;
		}
		return owner.stampRow(item, index, this.state.items);
	}
	render() {
		this.html`
			<div
				class="menubar-pane-inner"
				role="group"
				aria-label=${this.state.label || this.state.tooltip || 'Menu'}>
				<ui-menu-pane
					.state.layout=${this.paneLayout}
					.state.columnCount=${this.state.columnCount}>
					${this.list('items', UIMenuItem, {
						rowState: this.rowState,
					})}
				</ui-menu-pane>
			</div>
		`;
	}
}
customElements.define('ui-menubar-pane', UIMenubarPane);
