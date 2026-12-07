/**
 * <i0-component name="episode-section" tag="ui-episode-section" version="1.0.4">
 *
 * NAME: episode-section
 * TAG: ui-episode-section
 * CATEGORY: library>sections
 * TAGS: episodes, seasons, series, tv, library, media, plex
 * VERSION: 1.0.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-episode-section — the episodes of a series, a season at a time:
 * season tabs over rows that lead with a still and carry the watch
 * progress.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-episode-section
 *   .state.seasons=${this.state.seasons}
 *   .state.season=${this.state.season}
 *   .state.episodes=${this.state.episodes}
 *   .state.current=${'cape'}
 *   @episode-section:season=${this.handleSeason}></ui-episode-section>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // episode-section:season detail.data is id, the season pressed, and previousId.
 * static state = {
 *   season: 's2',
 *   seasons: [
 *     {
 *       id: 's1',
 *       label: 'Season 1',
 *     },
 *     {
 *       id: 's2',
 *       label: 'Season 2',
 *     },
 *   ],
 *   episodes: [
 *     {
 *       id: 'ferryman',
 *       season: 's1',
 *       heading: 'A Coin for the Ferryman',
 *       src: '/images/ferryman.jpg',
 *       duration: '44m',
 *       progress: 100,
 *       href: '/coin-runners/s1/e1',
 *     },
 *     {
 *       id: 'cape',
 *       season: 's2',
 *       number: 4,
 *       heading: 'The Borrowed Cape',
 *       src: '/images/borrowed-cape.jpg',
 *       duration: '42m',
 *       progress: 60,
 *       badge: '4K',
 *       href: '/coin-runners/s2/e4',
 *     },
 *   ],
 * };
 * handleSeason(domEvent) {
 *   this.state.season = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * episode-section:season { id:string, previousId:string }
 * episode-section:select { id:string or number, index:number, item:object }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-media-row
 * ui-tabs
 * ui-section-header
 * ui-hero-show
 * ui-hero-episode
 * ui-media-shelf
 * ui-track-section
 * ui-review-section
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/media-row/index.js';
import 'uwc/section-header/index.js';
import 'uwc/tabs/index.js';
import 'uwc/text/index.js';
import {
	componentPartial,
	isArray,
	isSlotFilled,
	WebComponent,
} from 'uwc';
import { blank, textOf } from 'uwc/core/format/text.js';
// An id, or the place of an item that has none, as the text two ids are compared by.
function idText(id) {
	return String(id ?? '');
}
export class UIEpisodeSection extends WebComponent {
	static url = import.meta.url;
	static styles = {
		episodeSection: './index.css',
	};
	static state = {
		heading: 'Episodes',
		// A muted line beside the heading: a count, a next air date.
		caption: '',
		// Written from the actions slot, so the head stays shown for slotted actions alone.
		actionsSlotted: false,
		// { id, label }. Tabs show from two seasons up. With none, every episode shows.
		seasons: [],
		// The id of the season shown. Empty, or an id no season has, shows the first.
		season: '',
		// { id, season, number?, heading, subheading?, src?, duration?, progress?, badge?, href? }
		episodes: [],
		// The id of the episode in progress or up next. Its row is marked.
		current: '',
		emptyMessage: 'No episodes yet.',
		/*
		 * The shown season's episodes as plain rows, with the marked row and the
		 * fallback subheading folded in. Written by syncRows.
		 */
		rows: [],
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'episodes',
			'seasons',
			'season',
			'current',
		], this.syncRows, {
			immediate: true,
		});
	}
	seasonList() {
		return isArray(this.state.seasons) ? this.state.seasons : [];
	}
	// The id of the season shown: the chosen one while a season has it, else the first.
	seasonValue() {
		const seasons = this.seasonList();
		const chosen = idText(this.state.season);
		const count = seasons.length;
		for (let index = 0; index < count; index += 1) {
			if (idText(seasons[index]?.id) === chosen) {
				return seasons[index].id;
			}
		}
		return seasons[0]?.id ?? '';
	}
	tabsHidden() {
		return this.seasonList().length < 2;
	}
	syncRows() {
		const episodes = isArray(this.state.episodes) ? this.state.episodes : [];
		const bySeason = this.seasonList().length > 0;
		const season = idText(this.seasonValue());
		const current = idText(this.state.current);
		const rows = [];
		const count = episodes.length;
		for (let index = 0; index < count; index += 1) {
			const item = episodes[index];
			if (bySeason && idText(item?.season) !== season) {
				continue;
			}
			const key = item?.id ?? index;
			const number = String(item?.number ?? rows.length + 1);
			rows.push({
				key,
				id: String(key),
				position: index,
				number,
				heading: textOf(item?.heading),
				subheading: blank(item?.subheading) ? `Episode ${number}` : item.subheading,
				src: textOf(item?.src),
				duration: textOf(item?.duration),
				progress: Number(item?.progress) || 0,
				badge: textOf(item?.badge),
				href: textOf(item?.href),
				current: current !== '' && String(key) === current,
			});
		}
		this.state.rows = rows;
	}
	empty() {
		return this.state.rows.length === 0;
	}
	/*
	 * The head stays a hidden attribute (keep:slot): it holds the actions slot,
	 * and isSlotFilled(refs.actions_slot) feeds the actionsSlotted flag this
	 * condition reads, so an absent head could never return for later actions.
	 */
	headHidden() {
		return blank(this.state.heading) && blank(this.state.caption) && !this.state.actionsSlotted;
	}
	onRendered() {
		this.syncActionsSlot();
	}
	syncActionsSlot() {
		this.state.actionsSlotted = isSlotFilled(this.refs.actions_slot);
	}
	handleSeason(domEvent) {
		domEvent.stopPropagation();
		const id = domEvent.detail.data.id;
		const previousId = this.seasonValue();
		this.state.season = id;
		this.emit('episode-section:season', {
			id,
			previousId,
		});
	}
	// Only a row with no href asks to be played; a row with one is a link.
	handleSelect(domEvent, row) {
		domEvent.stopPropagation();
		this.emit('episode-section:select', {
			id: row.key,
			index: row.position,
			item: this.state.episodes[row.position] ?? null,
		});
	}
	/*
	 * An episode leads with its still and the watch progress runs along its
	 * foot. One with no still leads with its number.
	 */
	episodeRow(row) {
		return componentPartial`
			<ui-media-row class="episode-section-row" part="row" .state.index=${row.number} .state.src=${row.src} .state.heading=${row.heading} .state.subheading=${row.subheading} .state.duration=${row.duration} .state.progress=${row.progress} .state.badge=${row.badge} .state.href=${row.href} .state.active=${row.current} @media-row:select=${this.handleSelect}></ui-media-row>
		`;
	}
	render() {
		this.html`
			<section class="episode-section" part="section" data-direction="column" data-gap="md">
				<ui-section-header class="episode-section-head" part="head" exportparts="heading, caption" ?hidden=${this.headHidden} .state.heading=${this.state.heading} .state.caption=${this.state.caption}>
					<slot #actions_slot name="actions" slot="end" @slotchange=${this.syncActionsSlot}></slot>
				</ui-section-header>
				${this.seasonsPart}
				${this.rowsPart}
				${this.emptyPart}
			</section>
		`;
	}
	// The season tabs are in the DOM only from two seasons up.
	seasonsPart() {
		if (this.tabsHidden()) {
			return '';
		}
		return this.htmlElement`
			<ui-tabs class="episode-section-seasons" part="seasons" .state.contentMode=${'remote'} .state.items=${this.state.seasons} .state.activeIndex=${this.seasonValue} .state.size=${'sm'} @tabs:change=${this.handleSeason}></ui-tabs>
		`;
	}
	// The episode rows are in the DOM only while the shown season has episodes.
	rowsPart() {
		if (this.empty()) {
			return '';
		}
		return this.htmlElement`
			<div class="episode-section-rows" part="rows" data-direction="column" data-gap="2xs">
				${this.list('rows', this.episodeRow)}
			</div>
		`;
	}
	// The message is in the DOM only while the shown season has no episodes.
	emptyPart() {
		if (!this.empty()) {
			return '';
		}
		return this.htmlElement`
			<ui-text class="episode-section-empty" part="empty" .state.text=${this.state.emptyMessage} .state.tone=${'muted'}></ui-text>
		`;
	}
}
customElements.define('ui-episode-section', UIEpisodeSection);
