/**
 * <i0-component name="changelog-group" tag="ui-changelog-group" version="1.0.3">
 *
 * NAME: changelog-group
 * TAG: ui-changelog-group
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One change list inside a release: a heading and the lines under it.
 * The release holds this block.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-changelog-group
 *   .state.heading=${'Added'}
 *   .state.items=${this.state.lines}></ui-changelog-group>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // The release holds this block. A line is a string or { text }.
 * static state = {
 *   lines: ['The quote exports.'],
 * };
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
import { isString } from 'uwc/core/utilities.js';
export class UIChangelogGroup extends WebComponent {
	static url = import.meta.url;
	static styles = {
		changelogGroup: './index.css',
	};
	static state = {
		heading: '',
		items: [],
		tone: '',
	};
	groupTone() {
		return this.state.tone || '';
	}
	changeText(entry) {
		if (isString(entry)) {
			return entry;
		}
		if (isString(entry?.text)) {
			return entry.text;
		}
		return '';
	}
	changeRow(entry) {
		return this.partial`<li>${this.changeText(entry)}</li>`;
	}
	// The heading is in the DOM only while there is one.
	headingPart() {
		if (this.state.heading === '') {
			return '';
		}
		return this.htmlElement`<h3 class="changelog-group-heading">${this.state.heading}</h3>`;
	}
	render() {
		this.html`
			<section class="changelog-group" data-direction="column" data-gap="xs" data-tone=${this.groupTone}>
				${this.headingPart}
				<ul class="changelog-changes" data-direction="column" data-gap="2xs">
					${this.list('items', this.changeRow)}
				</ul>
			</section>
		`;
	}
}
customElements.define('ui-changelog-group', UIChangelogGroup);
