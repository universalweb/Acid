/*
	ui-menu-pane — layout shell. The owner keeps list('items', UIMenuItem)
	and slots those rows here. Stack is a column on --select-option-gap.
	Columns is the menubar grid on .menu-pane. The slot is display:contents
	so the rows are the flex or grid items. This pane has no items.
*/
import { WebComponent } from 'uwc';
// Whether a layout and a column count draw the grid: columns, with a count above 0.
export function columnsLayout(layout, columnCount) {
	return layout === 'columns' && (Number(columnCount) || 0) > 0;
}
export class UIMenuPane extends WebComponent {
	static url = import.meta.url;
	static styles = {
		menuPane: './menu-pane.css',
	};
	static state = {
		layout: 'stack',
		columnCount: 0,
	};
	columnCountValue() {
		return Number(this.state.columnCount) || 0;
	}
	columnsOn() {
		return columnsLayout(this.state.layout, this.state.columnCount);
	}
	columnFlow() {
		if (this.columnsOn()) {
			return 'dense';
		}
		return false;
	}
	columnGap() {
		if (this.columnsOn()) {
			return 'base';
		}
		return false;
	}
	columnStyle() {
		if (!this.columnsOn()) {
			return {};
		}
		return {
			'--menu-columns': String(this.columnCountValue()),
		};
	}
	render() {
		this.html`
			<div
				class="menu-pane"
				?data-grid=${this.columnsOn}
				data-flow=${this.columnFlow}
				data-column-gap=${this.columnGap}
				style=${this.columnStyle}>
				<slot></slot>
			</div>
		`;
	}
}
customElements.define('ui-menu-pane', UIMenuPane);
