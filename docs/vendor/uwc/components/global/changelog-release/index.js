/**
 * <i0-component name="changelog-release" tag="ui-changelog-release" version="1.1.4">
 *
 * NAME: changelog-release
 * TAG: ui-changelog-release
 * VERSION: 1.1.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One release article: a version, a date, and change lists. A release
 * may carry notes, downloads, a pre-release mark and a link to its
 * page. The changelog holds this article.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-changelog-release
 *   .state.version=${'1.4.0'}
 *   .state.date=${'2026-10-13'}
 *   .state.groups=${this.state.groups}></ui-changelog-release>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // The changelog holds this article. Each group is a change list.
 * static state = {
 *   groups: [
 *     {
 *       id: 'added',
 *       heading: 'Added',
 *       items: ['The quote exports.'],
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
import 'uwc/badge/index.js';
import 'uwc/collapsible/index.js';
import 'uwc/icon/index.js';
import 'uwc/source-list/index.js';
import 'uwc/tabs/index.js';
import { WebComponent } from 'uwc';
import { UIChangelogGroup } from 'uwc/changelog-group/index.js';
import { formatCompactNumber } from 'uwc/core/format/number.js';
import { blank, fillText, mergeWords } from 'uwc/core/format/text.js';
import { linkHref } from 'uwc/core/net/url.js';
import { isArray, isEmpty } from 'uwc/core/utilities.js';
import { fileIcon, formatFileSize } from 'uwc/file-kind.js';
/* The words the article paints. A host replaces any of them through words. */
const RELEASE_WORDS = Object.freeze({
	prerelease: 'Pre-release',
	notes: 'Release notes',
	downloads: 'Downloads',
	// How many times a download was taken. {0} is the number.
	downloadCount: '{0} downloads',
	downloadCountOne: '{0} download',
});
/*
 * One tab per change list. The colour and the glyph follow the heading.
 * A heading this map does not know keeps the group's own tone.
 */
const GROUP_KIND = {
	added: {
		tone: 'success',
		icon: 'plus',
	},
	fixed: {
		tone: 'warning',
		icon: 'wrench',
	},
	removed: {
		tone: 'danger',
		icon: 'trash-2',
	},
	deprecated: {
		tone: 'warning',
		icon: 'minus',
	},
	changed: {
		tone: 'info',
		icon: 'pencil',
	},
	security: {
		tone: 'danger',
		icon: 'shield',
	},
};
function kindFor(heading) {
	const key = String(heading || '').trim().toLowerCase();
	return GROUP_KIND[key] || null;
}
export class UIChangelogRelease extends WebComponent {
	static url = import.meta.url;
	static styles = {
		changelogRelease: './index.css',
	};
	static defaultWords = RELEASE_WORDS;
	static state = {
		id: '',
		version: '',
		date: '',
		datetime: '',
		heading: '',
		badge: '',
		tone: '',
		// The release's own page. The version links to it when it is a safe link.
		href: '',
		prerelease: false,
		// The release notes as text. Markdown shows as written, never as markup.
		notes: '',
		// Downloads: { name, href, size, downloads }. size is bytes, downloads a count.
		assets: [],
		groups: [],
		words: {},
		groupTabs: [],
		activeGroup: '',
		// The downloads as the source list's links. syncAssets writes them; a page does not.
		downloadSources: [],
	};
	onConnect() {
		super.onConnect();
		this.observe('groups', this.syncGroups);
		this.observe([
			'assets',
			'words',
		], this.syncAssets);
		this.syncGroups();
		this.syncAssets();
	}
	words() {
		return mergeWords(this.constructor.defaultWords, this.state.words);
	}
	/*
	 * The downloads as link sources, worked out when the assets or the words
	 * change. A download whose href is not a safe link is words the reader
	 * cannot follow: the source list's own rule.
	 */
	syncAssets() {
		const assets = this.state.assets;
		const list = isArray(assets) ? assets : [];
		const words = this.words();
		const sources = [];
		const count = list.length;
		for (let index = 0; index < count; index += 1) {
			sources.push(this.assetSource(list[index], index, words));
		}
		this.state.downloadSources = sources;
	}
	assetSource(asset, index, words) {
		const fileName = String(asset?.name ?? '').trim();
		return {
			id: `${index}:${fileName}`,
			kind: 'link',
			target: String(asset?.href ?? '').trim(),
			label: fileName,
			icon: fileIcon('', fileName),
			detail: this.assetDetail(asset, words),
		};
	}
	/*
	 * The words after a download's name: its size, then how many times it was
	 * taken. Only a number counts, so a missing size or count shows nothing, and
	 * a size of 0 is no size on the record.
	 */
	assetDetail(asset, words) {
		const parts = [];
		const bytes = asset?.size;
		if (Number.isFinite(bytes) && bytes > 0) {
			parts.push(formatFileSize(bytes));
		}
		const downloads = asset?.downloads;
		if (Number.isFinite(downloads) && downloads >= 0) {
			parts.push(fillText(downloads === 1 ? words.downloadCountOne : words.downloadCount, formatCompactNumber(downloads)));
		}
		return parts.join(' · ');
	}
	syncGroups() {
		const groups = this.state.groups;
		const list = Array.isArray(groups) ? groups : [];
		const tabs = [];
		const count = list.length;
		for (let index = 0; index < count; index += 1) {
			const group = list[index];
			const heading = String(group?.heading || '');
			const kind = kindFor(heading);
			tabs.push({
				id: String(group?.id || heading || index),
				label: heading,
				icon: kind ? kind.icon : '',
				tone: group?.tone || (kind ? kind.tone : 'neutral'),
				display: 'icon-label',
			});
		}
		this.state.groupTabs = tabs;
		const current = String(this.state.activeGroup || '');
		let found = false;
		for (let index = 0; index < tabs.length; index += 1) {
			if (tabs[index].id === current) {
				found = true;
				break;
			}
		}
		if (found === false) {
			this.state.activeGroup = tabs[0] ? tabs[0].id : '';
		}
	}
	onGroup(domEvent) {
		const id = domEvent.detail?.data?.id;
		if (!id || id === this.state.activeGroup) {
			return;
		}
		this.state.activeGroup = id;
	}
	activeTab() {
		const tabs = this.state.groupTabs;
		const count = tabs.length;
		const current = String(this.state.activeGroup || '');
		for (let index = 0; index < count; index += 1) {
			if (tabs[index].id === current) {
				return tabs[index];
			}
		}
		return tabs[0] || null;
	}
	activeTone() {
		const tab = this.activeTab();
		return tab ? tab.tone : '';
	}
	hideTabs() {
		return this.state.groupTabs.length === 0;
	}
	activeGroupView() {
		const tab = this.activeTab();
		if (!tab) {
			return '';
		}
		const groups = this.state.groups;
		const list = Array.isArray(groups) ? groups : [];
		let group = null;
		const count = list.length;
		for (let index = 0; index < count; index += 1) {
			const candidate = list[index];
			const id = String(candidate?.id || candidate?.heading || index);
			if (id === tab.id) {
				group = candidate;
				break;
			}
		}
		if (!group) {
			return '';
		}
		return this.htmlElement`<ui-changelog-group
			.state.heading=${''}
			.state.tone=${tab.tone}
			.state.items=${group.items || []}></ui-changelog-group>`;
	}
	dateTime() {
		const explicit = String(this.state.datetime ?? '').trim();
		if (explicit !== '') {
			return explicit;
		}
		return String(this.state.date ?? '').trim();
	}
	hideDate() {
		return isEmpty(String(this.state.date ?? '').trim());
	}
	hideSummary() {
		return isEmpty(String(this.state.heading ?? '').trim());
	}
	hideBadge() {
		return isEmpty(String(this.state.badge ?? '').trim());
	}
	badgeTone() {
		return this.state.tone || 'neutral';
	}
	renderBadge() {
		if (this.hideBadge()) {
			return '';
		}
		return this.htmlElement`<ui-badge
			.state.label=${this.state.badge}
			.state.tone=${this.badgeTone}
			.state.size=${'sm'}></ui-badge>`;
	}
	prereleaseLabel() {
		return this.words().prerelease;
	}
	renderPrerelease() {
		if (this.state.prerelease !== true) {
			return '';
		}
		return this.htmlElement`<ui-badge class="changelog-prerelease"
			.state.label=${this.prereleaseLabel}
			.state.tone=${'warning'}
			.state.size=${'sm'}></ui-badge>`;
	}
	/*
	 * A version with a safe page of its own is a link that opens in a new tab,
	 * with an arrow after it. Any other href leaves the version plain words.
	 */
	versionView() {
		const href = linkHref(this.state.href);
		if (href === '') {
			return this.htmlElement`<span class="changelog-version-text">${this.state.version}</span>`;
		}
		return this.htmlElement`<a class="changelog-version-link" href=${href} target="_blank" rel="noopener noreferrer"
			data-direction="row" data-inline data-align="center" data-gap="xs">
			<span class="changelog-version-text">${this.state.version}</span>
			<ui-icon class="changelog-version-go" aria-hidden="true" .state.name=${'arrow-up-right'} .state.size=${'xs'}></ui-icon>
		</a>`;
	}
	notesHeading() {
		return this.words().notes;
	}
	downloadsHeading() {
		return this.words().downloads;
	}
	assetCount() {
		return this.state.downloadSources.length;
	}
	hideNotes() {
		return blank(this.state.notes);
	}
	hideDownloads() {
		return this.assetCount() === 0;
	}
	hideMore() {
		return this.hideNotes() && this.hideDownloads();
	}
	/*
	 * Each fold is built only when the release carries its content, so a
	 * changelog of plain releases builds none. Each keeps its one root, so a
	 * fold left open stays open when its content changes.
	 */
	renderNotes() {
		if (this.hideNotes()) {
			return '';
		}
		return this.htmlElement`<ui-collapsible class="changelog-notes-fold"
			.state.heading=${this.notesHeading}
			.state.icon=${'scroll-text'}>
			<p class="changelog-notes">${this.state.notes}</p>
		</ui-collapsible>`;
	}
	renderDownloads() {
		if (this.hideDownloads()) {
			return '';
		}
		return this.htmlElement`<ui-collapsible class="changelog-downloads-fold"
			.state.heading=${this.downloadsHeading}
			.state.icon=${'download'}
			.state.count=${this.assetCount}>
			<ui-source-list class="changelog-downloads"
				.state.items=${this.state.downloadSources}
				.state.aria.label=${this.downloadsHeading}></ui-source-list>
		</ui-collapsible>`;
	}
	/*
	 * The groups box and the notes and downloads box are in the DOM only while
	 * they have content. Every condition and value inside reads state alone
	 * (groupTabs, activeGroup, groups, notes, downloadSources, words), so both
	 * stand as bare spots.
	 */
	groupsPart() {
		if (this.hideTabs()) {
			return '';
		}
		return this.htmlElement`
			<div class="changelog-groups" data-direction="column" data-gap="md">
				${this.activeGroupView}
			</div>
		`;
	}
	morePart() {
		if (this.hideMore()) {
			return '';
		}
		return this.htmlElement`
			<div class="changelog-more" data-direction="column" data-gap="none">
				${this.renderNotes}
				${this.renderDownloads}
			</div>
		`;
	}
	// Each of the date, the summary and the group tabs is in the DOM only while it has content.
	datePart() {
		if (this.hideDate()) {
			return '';
		}
		return this.htmlElement`<time class="changelog-date" datetime=${this.dateTime}>${this.state.date}</time>`;
	}
	summaryPart() {
		if (this.hideSummary()) {
			return '';
		}
		return this.htmlElement`<p class="changelog-summary">${this.state.heading}</p>`;
	}
	tabsPart() {
		if (this.hideTabs()) {
			return '';
		}
		return this.htmlElement`<ui-tabs class="changelog-tabs"
			.state.variant=${'pill'}
			.state.indicatorMotion=${'stretch'}
			.state.contentMode=${'remote'}
			.state.items=${this.state.groupTabs}
			.state.activeIndex=${this.state.activeGroup}
			@tabs:change=${this.onGroup}></ui-tabs>`;
	}
	render() {
		this.html`
			<article class="changelog-release" data-direction="column" data-gap="md" data-group-tone=${this.activeTone}>
				<header class="changelog-release-head" data-direction="row" data-wrap data-align="baseline" data-gap="sm">
					<h2 class="changelog-version">${this.versionView}</h2>
					${this.datePart}
					${this.renderPrerelease}
					${this.renderBadge}
				</header>
				${this.summaryPart}
				${this.tabsPart}
				${this.groupsPart}
				${this.morePart}
			</article>
		`;
	}
}
customElements.define('ui-changelog-release', UIChangelogRelease);
