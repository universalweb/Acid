/**
 * <i0-component name="changelog" tag="ui-changelog" version="1.0.4">
 *
 * NAME: changelog
 * TAG: ui-changelog
 * VERSION: 1.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A list of releases. Each item is one release article, and an empty
 * list shows an empty state.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-changelog
 *   .state.heading=${'Atlas'}
 *   .state.items=${this.state.releases}></ui-changelog>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // Each item is one release. The changelog holds the articles.
 * static state = {
 *   releases: [
 *     {
 *       id: 'r1',
 *       version: '1.4.0',
 *       date: '2026-10-13',
 *       groups: [
 *         {
 *           heading: 'Added',
 *           items: ['The quote exports.'],
 *         },
 *       ],
 *     },
 *   ],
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
import 'uwc/empty-state/index.js';
import { WebComponent } from 'uwc';
import { UIChangelogRelease } from 'uwc/changelog-release/index.js';
import { isArray, isEmpty } from 'uwc/core/utilities.js';
export class UIChangelog extends WebComponent {
	static url = import.meta.url;
	static styles = {
		changelog: './index.css',
	};
	static state = {
		heading: '',
		items: [],
	};
	itemKey(item) {
		return item.id ?? item.version;
	}
	hideHeading() {
		return isEmpty(String(this.state.heading ?? '').trim());
	}
	hasNoReleases() {
		return !isArray(this.state.items) || isEmpty(this.state.items);
	}
	renderEmpty() {
		if (!this.hasNoReleases()) {
			return '';
		}
		return this.htmlElement`<ui-empty-state
			.state.heading=${'No releases'}
			.state.hint=${'Nothing has been published yet.'}></ui-empty-state>`;
	}
	// The heading is in the DOM only while there is one.
	headingPart() {
		if (this.hideHeading()) {
			return '';
		}
		return this.htmlElement`<h2 class="changelog-heading">${this.state.heading}</h2>`;
	}
	/*
	 * The release list's box is in the DOM only while there are releases. It
	 * reads state.items alone, so it stands as a bare spot. Its list spot stays
	 * subscribed while the box is out and shows the current rows on return.
	 */
	listPart() {
		if (this.hasNoReleases()) {
			return '';
		}
		return this.htmlElement`
			<div class="changelog-list" data-direction="column" data-gap="xl">
				${this.list('items', UIChangelogRelease, this.itemKey)}
			</div>
		`;
	}
	render() {
		this.html`
			<section class="changelog" data-direction="column" data-gap="lg">
				${this.headingPart}
				${this.renderEmpty}
				${this.listPart}
			</section>
		`;
	}
}
customElements.define('ui-changelog', UIChangelog);
