/**
 * <i0-component name="track-section" tag="ui-track-section" version="1.0.3">
 *
 * NAME: track-section
 * TAG: ui-track-section
 * CATEGORY: library>sections
 * TAGS: tracks, album, playlist, songs, player, music, library, media
 * VERSION: 1.0.3
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-track-section — the tracks of an album or a playlist with the
 * player that plays them: press a track to play it, and the next one
 * plays when it ends.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-track-section
 *   .state.tracks=${this.state.tracks}
 *   .state.active=${this.state.active}
 *   .state.artist=${'The Helmets'}
 *   @track-section:select=${this.handleTrack}></ui-track-section>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // track-section:select detail.data is id, index and item. play and pause carry the same.
 * static state = {
 *   active: 'launch',
 *   tracks: [
 *     {
 *       id: 'launch',
 *       heading: 'Launch Window',
 *       duration: '3:12',
 *       src: '/audio/launch-window.mp3',
 *     },
 *     {
 *       id: 'gravity',
 *       heading: 'Low Gravity',
 *       duration: '4:01',
 *       src: '/audio/low-gravity.mp3',
 *     },
 *   ],
 * };
 * handleTrack(domEvent) {
 *   this.state.active = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * track-section:select { id:string or number, index:number, item:object }
 * track-section:play { id:string or number, index:number, item:object }
 * track-section:pause { id:string or number, index:number, item:object }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-audio-player
 * ui-media-row
 * ui-section-header
 * ui-hero-album
 * ui-media-shelf
 * ui-episode-section
 * ui-review-section
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/audio-player/index.js';
import 'uwc/media-row/index.js';
import 'uwc/section-header/index.js';
import 'uwc/text/index.js';
import {
	componentPartial,
	isArray,
	isSlotFilled,
	WebComponent,
} from 'uwc';
import { blank, textOf } from 'uwc/core/format/text.js';
// Track numbers read as two digits: 01, 02 … 12.
const NUMBER_DIGITS = 2;
export class UITrackSection extends WebComponent {
	static url = import.meta.url;
	static styles = {
		frame: '../../core/dom/frame.css',
		trackSection: './index.css',
	};
	static state = {
		heading: '',
		// A muted line beside the heading: the track count, the running time.
		caption: '',
		// Written from the actions slot, so the head stays shown for slotted actions alone.
		actionsSlotted: false,
		// { id, number?, heading, subheading?, duration?, src, badge?, progress? }. src is the audio file.
		tracks: [],
		// The id of the track in the player. Empty, or an id no track has, is the first.
		active: '',
		// The player's second line when the track names no artist of its own.
		artist: '',
		// The player's art: cover, disc, banner or hidden. A page's hero already shows the cover.
		artwork: 'hidden',
		artworkSrc: '',
		// When a track ends, the next one plays.
		continuous: true,
		emptyMessage: 'No tracks yet.',
		// The section's own frame over a picture: glass is the popup frost, solid the panel colour. Empty draws none.
		surface: '',
		/*
		 * One plain row per track with its number and the active mark folded in.
		 * Written by syncRows.
		 */
		rows: [],
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'tracks',
			'active',
		], this.syncRows, {
			immediate: true,
		});
	}
	trackList() {
		return isArray(this.state.tracks) ? this.state.tracks : [];
	}
	// Where the active track sits in tracks: the one whose id is active, else the first.
	activePosition() {
		const tracks = this.trackList();
		const active = String(this.state.active ?? '');
		const count = tracks.length;
		for (let index = 0; index < count; index += 1) {
			if (String(tracks[index]?.id ?? index) === active) {
				return index;
			}
		}
		return 0;
	}
	activeItem() {
		return this.trackList()[this.activePosition()] ?? null;
	}
	playerSrc() {
		return textOf(this.activeItem()?.src);
	}
	playerHeading() {
		return textOf(this.activeItem()?.heading);
	}
	playerArtist() {
		const subheading = textOf(this.activeItem()?.subheading);
		return blank(subheading) ? textOf(this.state.artist) : subheading;
	}
	syncRows() {
		const tracks = this.trackList();
		const activePosition = this.activePosition();
		const rows = [];
		const count = tracks.length;
		for (let index = 0; index < count; index += 1) {
			const item = tracks[index];
			const key = item?.id ?? index;
			rows.push({
				key,
				id: String(key),
				position: index,
				number: String(item?.number ?? index + 1).padStart(NUMBER_DIGITS, '0'),
				heading: textOf(item?.heading),
				subheading: textOf(item?.subheading),
				duration: textOf(item?.duration),
				progress: Number(item?.progress) || 0,
				badge: textOf(item?.badge),
				active: index === activePosition,
			});
		}
		this.state.rows = rows;
	}
	empty() {
		return this.state.rows.length === 0;
	}
	headHidden() {
		return blank(this.state.heading) && blank(this.state.caption) && !this.state.actionsSlotted;
	}
	onRendered() {
		this.syncActionsSlot();
	}
	syncActionsSlot() {
		this.state.actionsSlotted = isSlotFilled(this.refs.actions_slot);
	}
	activeDetail() {
		const position = this.activePosition();
		const item = this.trackList()[position] ?? null;
		return {
			id: item?.id ?? position,
			index: position,
			item,
		};
	}
	/*
	 * A press on the track in the player plays or pauses it. Any other track
	 * moves into the player and plays. The player's bindings patch a microtask
	 * after the write, so the player is handed its new track here, at once, and
	 * starts the new file rather than the old one.
	 */
	playTrack(position) {
		const item = this.trackList()[position];
		if (!item) {
			return;
		}
		const player = this.findComponent('ui-audio-player');
		if (position !== this.activePosition()) {
			this.state.active = item.id ?? position;
			player?.assignState({
				src: this.playerSrc(),
				heading: this.playerHeading(),
				artist: this.playerArtist(),
			});
			this.emit('track-section:select', this.activeDetail());
		}
		player?.handlePlayToggle();
	}
	handleSelect(domEvent, row) {
		domEvent.stopPropagation();
		this.playTrack(row.position);
	}
	handlePlay(domEvent) {
		domEvent.stopPropagation();
		this.emit('track-section:play', this.activeDetail());
	}
	handlePause(domEvent) {
		domEvent.stopPropagation();
		this.emit('track-section:pause', this.activeDetail());
	}
	// The last track ends the run. continuous off leaves the player on the track that ended.
	handleComplete(domEvent) {
		domEvent.stopPropagation();
		const next = this.activePosition() + 1;
		if (this.state.continuous !== true || next >= this.trackList().length) {
			return;
		}
		this.playTrack(next);
	}
	// The playing track's row shows the playing glyph in place of its number.
	trackRow(row) {
		return componentPartial`
			<ui-media-row class="track-section-row" part="row" .state.index=${row.number} .state.heading=${row.heading} .state.subheading=${row.subheading} .state.duration=${row.duration} .state.progress=${row.progress} .state.badge=${row.badge} .state.active=${row.active} @media-row:select=${this.handleSelect}></ui-media-row>
		`;
	}
	playerPart() {
		if (this.empty()) {
			return '';
		}
		return this.htmlElement`<ui-audio-player class="track-section-player" part="player" .state.src=${this.playerSrc} .state.heading=${this.playerHeading} .state.artist=${this.playerArtist} .state.artwork=${this.state.artwork} .state.artworkSrc=${this.state.artworkSrc} @audio-player:play=${this.handlePlay} @audio-player:pause=${this.handlePause} @audio-player:complete=${this.handleComplete}></ui-audio-player>`;
	}
	rowsPart() {
		if (this.empty()) {
			return '';
		}
		return this.htmlElement`<div class="track-section-rows" part="rows" data-direction="column" data-gap="2xs">
			${this.list('rows', this.trackRow)}
		</div>`;
	}
	emptyPart() {
		if (!this.empty()) {
			return '';
		}
		return this.htmlElement`<ui-text class="track-section-empty" part="empty" .state.text=${this.state.emptyMessage} .state.tone=${'muted'}></ui-text>`;
	}
	// The head keeps ?hidden (slot): headHidden reads actionsSlotted, which the actions slot's slotchange writes.
	render() {
		this.html`
			<section class="track-section frame" part="section" data-surface=${this.state.surface} data-direction="column" data-gap="md">
				<ui-section-header class="track-section-head" part="head" exportparts="heading, caption" ?hidden=${this.headHidden} .state.heading=${this.state.heading} .state.caption=${this.state.caption}>
					<slot #actions_slot name="actions" slot="end" @slotchange=${this.syncActionsSlot}></slot>
				</ui-section-header>
				${this.playerPart}
				${this.rowsPart}
				${this.emptyPart}
			</section>
		`;
	}
}
customElements.define('ui-track-section', UITrackSection);
