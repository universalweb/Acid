/**
 * <i0-component name="grid" tag="ui-grid" version="1.1.4">
 *
 * NAME: grid
 * TAG: ui-grid
 * VERSION: 1.1.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-grid — 2-D CSS Grid layout primitive. WHY GRID, NOT FLEXBOX:
 * ui-stack already covers 1-D (row / column) via flex. Flexbox has no
 * 2-D placement and no hole-filling. Grid is the 2-D / app-shell engine
 * (explicit tracks, named `grid-template-areas`, item spans). `flow:
 * dense` is `grid-auto-flow: row dense`.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-grid .state.columns=${3} .state.gap=${'md'}>
 *     <section>A</section>
 *     <section data-span="2">wide</section>
 *     <section>C</section>
 *   </ui-grid>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIGrid } from './index.js';
 *   const grid = new UIGrid({ minimumColumnWidth: '15rem', rules: true });
 *   document.body.append(grid);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { WebComponent } from 'uwc';
import { resolveGridColumnsAttribute, resolveGridTemplateStyle } from 'uwc/core/styles/tracks.js';
export class UIGrid extends WebComponent {
	static url = import.meta.url;
	static styles = {
		grid: './index.css',
	};
	static state = {
		// 1–12 ride data-columns; 0 = auto-fit (with `minimumColumnWidth`, or the 14rem floor); above 12 is freeform.
		columns: 0,
		minimumColumnWidth: '',
		rows: '',
		areas: '',
		gap: 'md',
		// row | column | dense | row-dense | column-dense. dense = hole-backfill, not masonry packing.
		flow: 'row',
		align: 'stretch',
		justifyItems: 'stretch',
		autoRows: '',
		// One hairline between cells and none around the grid. The cells meet, so the gap is none.
		rules: false,
	};
	onConnect() {
		super.onConnect();
		this.observe('rules', this.syncRules, {
			immediate: true,
		});
	}
	// The host clips the two outer lines, so it carries the flag as well.
	syncRules() {
		this.toggleAttribute('data-rules', this.state.rules === true);
	}
	columnsAttribute() {
		return resolveGridColumnsAttribute(this.state);
	}
	gapAttribute() {
		return this.state.rules === true ? 'none' : this.state.gap;
	}
	templateStyle() {
		return resolveGridTemplateStyle(this.state);
	}
	render() {
		this.html`
			<div
				data-grid
				data-columns=${this.columnsAttribute}
				data-gap=${this.gapAttribute}
				data-flow=${this.state.flow}
				data-align=${this.state.align}
				data-justify-items=${this.state.justifyItems}
				style=${this.templateStyle}>
				<slot></slot>
			</div>
		`;
	}
}
customElements.define('ui-grid', UIGrid);
