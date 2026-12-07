/*
 * ui-component-builder-group — one group of ui-component-builder controls: its
 * name over its inspector rows. The builder writes each row; a row reports a
 * change. The group arrives once on the content rise, order steps after the
 * builder's first part, so the groups come in one after another.
 * Author: Universal Web
 * Date: 2026-11-21
 */
import 'uwc/text/index.js';
import { WebComponent } from 'uwc';
import { UIComponentBuilderControl } from './control.js';
function controlKey(row) {
	return row.id;
}
export class UIComponentBuilderGroup extends WebComponent {
	static url = import.meta.url;
	static styles = {
		contentRise: '../../core/dom/content-rise.css',
		componentBuilderGroup: './group.css',
	};
	static state = {
		id: '',
		label: '',
		// The group's step in the builder's rise: 2 is the first group, after the workbench.
		order: 2,
		controls: [],
	};
	riseStyle() {
		return {
			'--content-rise-order': String(this.state.order),
		};
	}
	render() {
		this.html`
			<section class="component-builder-group" role="group" aria-labelledby="group_name" data-direction="column" data-gap="sm" data-rise style=${this.riseStyle}>
				<ui-text id="group_name" .state.variant=${'overline'} .state.tone=${'muted'}>${this.state.label}</ui-text>
				<div class="component-builder-group-rows" data-grid data-gap="sm">
					${this.list('controls', UIComponentBuilderControl, controlKey)}
				</div>
			</section>
		`;
	}
}
customElements.define('ui-component-builder-group', UIComponentBuilderGroup);
