/**
 * <i0-component name="marquee" tag="ui-marquee" version="1.0.2">
 *
 * NAME: marquee
 * TAG: ui-marquee
 * CATEGORY: base>media>carousels
 * TAGS: marquee, ticker, logos, feed, loop, scroll
 * VERSION: 1.0.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A strip that scrolls its items sideways on its own, in a seamless
 * loop, for logo walls, tickers and live feeds. The items are laid out
 * as many times as the view needs. The copies are aria-hidden, their
 * links leave the tab order, and app content in a copy is inert. One
 * loop keeps its pixel offset when the strip resizes, a picture loads
 * or an item arrives. The pause button shows a pressed state, and a
 * pause sticks. A pointer over it slows it to a stop (pauseOnHover).
 * Keyboard focus holds it and brings the focused item into view. An
 * item that arrives or leaves waits until the rows it moves are out of
 * view, then lands with the rows in view held still. An edit lands at
 * once. When no lap has room it lands at once and the rows glide.
 * Reduced motion is read when it connects, and followed live when the
 * app loads the environment module: one copy, no loop, a strip that
 * scrolls with arrows.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-marquee
 *   .state.items=${this.state.logos}
 *   .state.size=${'lg'}
 *   .state.gap=${'xl'}
 *   .state.speed=${36}
 *   .state.aria=${{ label: 'Built with' }}></ui-marquee>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * static state = {
 *   logos: [
 *     { id: 'github', icon: 'github', label: 'GitHub' },
 *     { id: 'installation0', icon: 'smile', label: 'Installation0' },
 *     { id: 'docker', icon: 'docker', label: 'Docker' },
 *     // A picture: { id: 'acme', src: '/logos/acme.svg', alt: 'Acme' }
 *   ],
 * };
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * marquee:toggle { paused }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-marquee-item
 * ui-carousel
 * ui-scroll-area
 * ui-metric-delta
 * ui-badge
 * ui-time-ago
 * ui-quote
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon-button/index.js';
import 'uwc/scroll-area/index.js';
import {
	clamp,
	composeAria,
	ResizeWatch,
	WebComponent,
} from 'uwc';
import { unwrapBoardItem } from 'uwc/core/board/items.js';
import { inlineIsRtl } from 'uwc/core/dom/direction.js';
import { containsDeep } from 'uwc/core/dom/flatTree.js';
import { deepestActiveElement } from 'uwc/core/dom/focus.js';
import { prefersReducedMotion } from 'uwc/core/environment/mediaQueries.js';
import { isArray } from 'uwc/core/utilities.js';
import { UIMarqueeItem } from 'uwc/marquee-item/index.js';
const GAPS = new Set([
	'none',
	'2xs',
	'xs',
	'sm',
	'md',
	'base',
	'lg',
	'xl',
]);
const SIZES = new Set([
	'sm',
	'md',
	'lg',
]);
// Pixels a second.
const DEFAULT_SPEED = 48;
// The most copies a strip lays out, however narrow its items are.
const MAX_COPIES = 16;
// How long a pause or a resume takes to settle, in ms.
const RAMP_MS = 420;
// How long the strip glides to a focused item, in ms.
const REVEAL_MS = 360;
// The share of the view a focused item keeps clear of each edge, so the fade never covers it.
const REVEAL_ROOM = 0.12;
// How often an add or a remove that waits looks again for a moment it lands out of sight, in ms.
const PENDING_POLL_MS = 120;
function easeOutCubic(share) {
	return 1 - ((1 - share) ** 3);
}
export class UIMarquee extends WebComponent {
	static url = import.meta.url;
	static styles = {
		marquee: './index.css',
	};
	static state = {
		/*
		 * The items, each an object (a ui-marquee-item's fields, or the state of
		 * itemComponent) or a plain string. Give each an id, so an append keeps
		 * every row it already drew.
		 */
		items: [],
		// Pixels a second.
		speed: DEFAULT_SPEED,
		// start | end: the way the items travel. start runs toward the inline start.
		direction: 'start',
		// A layout gap token between items.
		gap: 'lg',
		// sm | md | lg: the type and the logo size.
		size: 'md',
		// The reader's pause. A pointer or focus leaving never resumes it.
		paused: false,
		// A pointer over the strip holds it. Focus inside always does.
		pauseOnHover: true,
		// The pause button.
		controls: true,
		// The inline edges fade.
		fade: true,
		// An app's element class, drawn for every item with the item as its state.
		itemComponent: null,
		// The pause button's name.
		controlLabel: 'Pause',
		// Screen-reader names. aria.label names the strip.
		aria: {},
		// The items laid out once for each copy.
		track: [],
		// Reduced motion: one copy, no loop, and the strip scrolls.
		still: false,
	};
	// How many times the track lays the items out: enough to cover the view and one copy more.
	copies = 2;
	loop = null;
	// The length of one copy and the gap after it: how far one lap moves.
	loopDistance = 0;
	// 1, or -1 in right-to-left text, where the start edge is on the right.
	loopFlow = 1;
	nudge = null;
	held = false;
	pointerInside = false;
	focusInside = false;
	rampGeneration = 0;
	// Whether the next track refresh moves its rows: off for a change that lands out of sight.
	trackMotion = true;
	// The row that stays still while a change lands: { id, from }, its place from the view's start.
	trackAnchor = null;
	trackTimer = null;
	pendingTravel = 0;
	pendingOffset = 0;
	sizeWatch = null;
	onConnect() {
		super.onConnect();
		this.state.still = prefersReducedMotion();
		this.observe('items', this.queueTrack, {
			immediate: true,
		});
		this.observe('still', this.syncStill);
		this.observe([
			'speed',
			'direction',
		], this.syncLoop);
		this.observe('paused', this.syncRate);
		this.observe('pauseOnHover', this.syncHold);
		this.observe('itemComponent', this.reapplyRows);
		this.observeGlobal('environment.media', this.syncMotionPreference);
	}
	// The area's width sets the copies; the track's sets one lap, and it changes as items arrive and pictures load.
	onMount() {
		this.sizeWatch ??= new ResizeWatch(this, 'handleResize');
		this.sizeWatch.observe(this.refs.area);
		this.sizeWatch.observe(this.refs.track);
	}
	onDisconnect() {
		this.sizeWatch?.disconnect();
		this.stopLoop();
	}
	handleResize() {
		this.syncLoop();
	}
	syncMotionPreference() {
		this.state.still = prefersReducedMotion();
	}
	syncStill() {
		this.stopLoop();
		this.copies = 2;
		this.syncTrack(false);
	}
	/*
	 * A new set of items. An edit, or a new order, lands at once. An item that
	 * arrives or leaves moves every row after it, so on a moving strip it waits
	 * until the rows it touches are out of view, and then lands with the rows
	 * in view held still: a headline joins the loop where no one is reading.
	 */
	queueTrack() {
		if (this.loop === null || this.state.still === true || this.sameKeys()) {
			this.trackTimer?.clear();
			this.syncTrack(true);
			return;
		}
		if (!this.trackTimer?.id) {
			this.pendingTravel = 0;
			this.pendingOffset = this.loopOffset();
		}
		this.landPending();
	}
	// The poll's timer hands the component in as its first argument, not as this.
	retryPending(component) {
		component.landPending();
	}
	/*
	 * Land the waiting change once nothing it moves is in view. A strip whose
	 * every moment shows the change (a copy shorter than the view), or a lap
	 * that passes with no such moment, lands it at once, and its rows glide.
	 */
	landPending() {
		if (this.loop === null || this.state.still === true) {
			this.syncTrack(true);
			return;
		}
		const offset = this.loopOffset();
		const lap = this.loopDistance;
		let step = Math.abs(offset - this.pendingOffset);
		if (step > lap / 2) {
			step = lap - step;
		}
		this.pendingTravel += step;
		this.pendingOffset = offset;
		if (this.viewSize() >= lap || this.pendingTravel >= lap) {
			this.trackTimer?.clear();
			this.syncTrack(true);
			return;
		}
		if (this.changeInView()) {
			(this.trackTimer ??= this.createTimeout(this.retryPending, PENDING_POLL_MS)).run();
			return;
		}
		this.trackTimer?.clear();
		this.trackAnchor = this.readAnchor();
		this.syncTrack(false);
		this.settleAnchor();
	}
	// The ids the items carry now, in order. An item with no id is known by its place.
	nextIds() {
		const items = isArray(this.state.items) ? this.state.items : [];
		return items.map(this.itemId, this);
	}
	itemId(entry, index) {
		return String((typeof entry === 'string' ? null : unwrapBoardItem(entry)?.id) ?? index);
	}
	// The rows of the first copy, the one the reader meets, in order.
	copyRows() {
		return (this.list('track')?.rows() ?? []).filter(this.isFirstCopy);
	}
	isFirstCopy(row) {
		return row?.state?.clone !== true;
	}
	// The same items in any order: only the rows' contents or places change.
	sameKeys() {
		const shown = new Set(this.state.track.filter(this.isFirstCopyEntry).map(this.entryId));
		const next = this.nextIds();
		return next.length === shown.size && next.every(this.hasId, shown);
	}
	isFirstCopyEntry(entry) {
		return entry.clone !== true;
	}
	entryId(entry) {
		return entry.id;
	}
	hasId(id) {
		return this.has(id);
	}
	// Where along the track a row starts, from the track's start edge.
	rowStart(row) {
		return this.loopFlow === 1 ? row.offsetLeft : this.refs.track.offsetWidth - row.offsetLeft - row.offsetWidth;
	}
	/*
	 * Whether the waiting change touches the view: a row that leaves, or the
	 * place a new one lands, inside the view in the first copy or in the copy
	 * after it.
	 */
	changeInView() {
		const rows = this.copyRows();
		const shown = rows.map(this.rowId);
		const shownSet = new Set(shown);
		const next = this.nextIds();
		const nextSet = new Set(next);
		const lap = this.loopDistance;
		const spans = [];
		for (const row of rows) {
			if (!nextSet.has(row.state.id)) {
				const startAt = this.rowStart(row);
				spans.push([
					startAt,
					startAt + row.offsetWidth,
				]);
			}
		}
		for (let index = 0; index < next.length; index++) {
			if (shownSet.has(next[index])) {
				continue;
			}
			const after = next.slice(index + 1).find(this.hasId, shownSet);
			const at = after === undefined ? lap : this.rowStart(rows[shown.indexOf(after)]);
			spans.push([
				at,
				at,
			]);
		}
		const start = this.loopOffset();
		const end = start + this.viewSize();
		return spans.some(([
			from,
			to,
		]) => {
			return (from <= end && to >= start) || (from + lap <= end && to + lap >= start);
		});
	}
	rowId(row) {
		return row.state.id;
	}
	// The first row in view that stays: the strip keeps it where it is while the change lands.
	readAnchor() {
		const offset = this.loopOffset();
		const end = offset + this.viewSize();
		const next = new Set(this.nextIds());
		for (const row of this.copyRows()) {
			const start = this.rowStart(row);
			if (start + row.offsetWidth > offset && start < end && next.has(row.state.id)) {
				return {
					id: row.state.id,
					from: start - offset,
				};
			}
		}
		return null;
	}
	// The change has painted by the next frame: seek the loop so the anchor stands where it stood.
	async settleAnchor() {
		await this.nextFrame();
		this.syncLoop();
	}
	// The offset that puts the anchor back where it stood, or null.
	takeAnchorOffset() {
		const anchor = this.trackAnchor;
		this.trackAnchor = null;
		if (anchor === null) {
			return null;
		}
		const row = this.copyRows().find(this.isRow, anchor.id);
		return row ? this.rowStart(row) - anchor.from : null;
	}
	isRow(row) {
		return row.state.id === String(this);
	}
	/**
	 * Every item once for each copy. A copy only fills the loop: its rows are
	 * hidden from the reader. A row's key is its item's id and its copy, so an
	 * append adds rows and keeps the rest.
	 * @param {boolean} motion - Whether the rows that move glide and new ones fade in.
	 */
	syncTrack(motion) {
		const items = isArray(this.state.items) ? this.state.items : [];
		const copies = this.state.still === true ? 1 : this.copies;
		const track = [];
		for (let copy = 0; copy < copies; copy++) {
			for (let index = 0; index < items.length; index++) {
				const id = this.itemId(items[index], index);
				track.push({
					key: `${id}~${copy}`,
					id,
					item: this.itemOf(items[index]),
					clone: copy > 0,
				});
			}
		}
		this.trackMotion = motion === true;
		this.state.track = track;
	}
	itemOf(entry) {
		return typeof entry === 'string' ? {
			text: entry,
		} : {
			...unwrapBoardItem(entry),
		};
	}
	rowFlags() {
		return {
			component: this.state.itemComponent ?? null,
		};
	}
	reapplyRows() {
		this.list('track')?.reapplyRowState();
	}
	/*
	 * The list asks before it moves rows. A change that landed out of sight
	 * moves nothing, and neither does a new count of copies: those rows lie
	 * past the view's end.
	 */
	trackMoves() {
		return this.trackMotion;
	}
	speedValue() {
		const speed = Number(this.state.speed);
		return Number.isFinite(speed) && speed > 0 ? speed : DEFAULT_SPEED;
	}
	viewSize() {
		return this.refs.view?.getBoundingClientRect().width ?? 0;
	}
	// One copy and the gap after it. The track holds `copies` of them, less the last gap.
	copyDistance(track) {
		const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
		return (track.getBoundingClientRect().width + gap) / this.copies;
	}
	/*
	 * Lay out enough copies to cover the view and one more, then move the
	 * track one copy's length a lap, so the copy that slides in lands where the
	 * first began. A new length keeps the pixel offset the strip has reached,
	 * so a resize, a loaded picture or an append never makes it jump.
	 */
	syncLoop() {
		const track = this.refs.track;
		if (!track || this.isConnected !== true) {
			return;
		}
		if (this.state.still === true || this.state.track.length === 0 || typeof track.animate !== 'function') {
			this.stopLoop();
			return;
		}
		const distance = this.copyDistance(track);
		if (!(distance > 0)) {
			return;
		}
		const copies = clamp(Math.ceil(this.viewSize() / distance) + 1, 2, MAX_COPIES);
		if (copies !== this.copies) {
			this.copies = copies;
			this.syncTrack(false);
			return;
		}
		this.runLoop(track, distance, this.takeAnchorOffset());
	}
	/**
	 * Start the loop, or give it a new length, speed or direction.
	 * @param {Element} track - The track the loop moves.
	 * @param {number} distance - One lap, in pixels.
	 * @param {number|null} anchored - The offset a change that just landed asks for, or null to keep the one the strip has reached.
	 * @returns {void} Nothing.
	 */
	runLoop(track, distance, anchored) {
		const flow = inlineIsRtl(track) ? -1 : 1;
		const duration = (distance / this.speedValue()) * 1000;
		const direction = this.state.direction === 'end' ? 'reverse' : 'normal';
		if (anchored === null && this.loop !== null && distance === this.loopDistance && flow === this.loopFlow) {
			const timing = this.loop.effect.getTiming();
			if (timing.duration === duration && timing.direction === direction) {
				return;
			}
		}
		const offset = anchored ?? this.loopOffset();
		const keyframes = [
			{
				translate: '0px 0px',
			},
			{
				translate: `${-flow * distance}px 0px`,
			},
		];
		if (this.loop === null) {
			// A new loop starts still and eases up to speed.
			this.loop = track.animate(keyframes, {
				duration,
				direction,
				easing: 'linear',
				iterations: Infinity,
			});
			this.loop.playbackRate = 0;
		} else {
			this.loop.effect.setKeyframes(keyframes);
			this.loop.effect.updateTiming({
				duration,
				direction,
			});
		}
		this.loopDistance = distance;
		this.loopFlow = flow;
		this.seekLoop(((offset % distance) + distance) % distance);
		this.syncRate();
	}
	// How far the track has moved toward its start in this lap, in pixels.
	loopOffset() {
		if (this.loop === null || !(this.loopDistance > 0)) {
			return 0;
		}
		const progress = this.loop.effect.getComputedTiming().progress;
		return Number.isFinite(progress) ? progress * this.loopDistance : 0;
	}
	seekLoop(offset) {
		const timing = this.loop.effect.getTiming();
		const share = this.loopDistance > 0 ? offset / this.loopDistance : 0;
		this.loop.currentTime = (timing.direction === 'reverse' ? 1 - share : share) * timing.duration;
	}
	stopLoop() {
		this.rampGeneration += 1;
		this.nudge?.cancel();
		this.nudge = null;
		this.loop?.cancel();
		this.loop = null;
		this.loopDistance = 0;
	}
	targetRate() {
		return this.state.paused === true || this.held === true ? 0 : 1;
	}
	syncRate() {
		this.rampTo(this.targetRate());
	}
	/*
	 * A pause slows the strip to a stop and a resume brings it back up to
	 * speed: the rate eases, so the items never halt mid-stride.
	 */
	async rampTo(target) {
		const loop = this.loop;
		if (loop === null) {
			return;
		}
		this.rampGeneration += 1;
		const generation = this.rampGeneration;
		const from = loop.playbackRate;
		if (from === target) {
			if (target === 0) {
				loop.pause();
			}
			return;
		}
		if (loop.playState === 'paused') {
			loop.play();
		}
		const started = performance.now();
		let share = 0;
		while (share < 1) {
			await this.nextFrame();
			if (generation !== this.rampGeneration || this.loop !== loop) {
				return;
			}
			share = Math.min(1, (performance.now() - started) / RAMP_MS);
			loop.updatePlaybackRate(from + ((target - from) * easeOutCubic(share)));
		}
		if (target === 0) {
			loop.pause();
		}
	}
	syncHold() {
		const held = this.focusInside === true || (this.pointerInside === true && this.state.pauseOnHover !== false);
		if (held === this.held) {
			return;
		}
		this.held = held;
		this.syncRate();
	}
	handlePointerEnter() {
		this.pointerInside = true;
		this.syncHold();
	}
	handlePointerLeave() {
		this.pointerInside = false;
		this.syncHold();
	}
	/*
	 * Keyboard focus holds the strip and brings its item into view. The focus a
	 * press leaves behind does neither: a click on the pause button, or on an
	 * item, would otherwise hold the strip until focus moved on.
	 */
	handleFocusIn(domEvent) {
		const keyboard = deepestActiveElement()?.matches(':focus-visible') === true;
		this.focusInside = keyboard;
		this.syncHold();
		if (keyboard) {
			this.revealRow(domEvent.target);
		}
	}
	handleFocusOut(domEvent) {
		if (containsDeep(this, domEvent.relatedTarget)) {
			return;
		}
		this.focusInside = false;
		this.syncHold();
	}
	/*
	 * The view clips the track and never scrolls, so the browser cannot bring
	 * a focused item into view. Seek the loop until the item shows whole,
	 * clear of the fades, and glide there from where the strip stood.
	 */
	revealRow(row) {
		if (this.loop === null || !(row instanceof UIMarqueeItem) || row.state.clone === true) {
			return;
		}
		const view = this.viewSize();
		const room = view * REVEAL_ROOM;
		const start = this.rowStart(row);
		const end = start + row.offsetWidth;
		const offset = this.loopOffset();
		const wanted = Math.min(Math.max(offset, end + room - view), start - room);
		const next = clamp(wanted, 0, Math.max(0, this.loopDistance - 1));
		if (Math.abs(next - offset) < 0.5) {
			return;
		}
		this.seekLoop(next);
		this.glide(this.loopFlow * (next - offset));
	}
	// The track jumped by `shift` pixels: it starts where it stood and glides to its new place.
	glide(shift) {
		this.nudge?.cancel();
		this.nudge = this.refs.track.animate([
			{
				transform: `translateX(${shift}px)`,
			},
			{
				transform: 'none',
			},
		], {
			duration: REVEAL_MS,
			easing: getComputedStyle(this).getPropertyValue('--ease-out').trim() || 'ease-out',
		});
	}
	handleToggle(domEvent) {
		domEvent.stopPropagation();
		const paused = this.state.paused !== true;
		this.state.paused = paused;
		this.emit('marquee:toggle', {
			paused,
		});
	}
	gapValue() {
		return GAPS.has(this.state.gap) ? this.state.gap : 'lg';
	}
	sizeValue() {
		return SIZES.has(this.state.size) ? this.state.size : 'md';
	}
	viewFade() {
		return this.state.fade !== false && this.state.still !== true ? 'inline' : '';
	}
	areaFade() {
		return this.state.still === true ? 'both' : 'none';
	}
	areaArrows() {
		return this.state.still === true ? 'auto' : 'none';
	}
	areaGrab() {
		return this.state.still === true;
	}
	/*
	 * The control stays a hidden attribute (keep:focus): it takes keyboard focus,
	 * and the strip's focusInside hold clears only on a focusout, which a removed
	 * button may not send when these keys flip under it.
	 */
	controlHidden() {
		return this.state.controls === false || this.state.still === true || this.state.track.length === 0;
	}
	controlPressed() {
		return this.state.paused === true;
	}
	controlIcon() {
		return this.state.paused === true ? 'play' : 'pause';
	}
	marqueeAria() {
		return composeAria({
			label: 'Scrolling items',
		}, this.state.aria, null);
	}
	render() {
		this.html`
			<div
				class="marquee"
				#frame
				role="marquee"
				aria=${this.marqueeAria}
				data-direction="row"
				data-align="center"
				data-gap="xs"
				data-size=${this.sizeValue}
				?data-still=${this.state.still}
				@pointerenter=${this.handlePointerEnter}
				@pointerleave=${this.handlePointerLeave}
				@focusin=${this.handleFocusIn}
				@focusout=${this.handleFocusOut}>
				<ui-scroll-area
					class="marquee-area"
					#area
					data-flex="1"
					.state.orientation=${'horizontal'}
					.state.maxHeight=${''}
					.state.scrollbar=${'none'}
					.state.fade=${this.areaFade}
					.state.arrows=${this.areaArrows}
					.state.grabPan=${this.areaGrab}>
					<div class="marquee-view" #view data-scroll-fade=${this.viewFade} style="--scroll-fade-size: var(--marquee-fade-size)">
						<div class="marquee-track" #track role="list" data-direction="row" data-align="center" data-gap=${this.gapValue}>
							${this.list('track', UIMarqueeItem, {
								rowState: this.rowFlags,
								motion: {
									enter: 'fade-in',
									leave: 'fade-out',
									duration: 360,
									when: this.trackMoves,
								},
							})}
						</div>
					</div>
				</ui-scroll-area>
				<ui-icon-button
					class="marquee-control"
					data-flex="none"
					.state.icon=${this.controlIcon}
					.state.pressed=${this.controlPressed}
					.state.size=${'sm'}
					.state.tooltip=${this.state.controlLabel}
					?hidden=${this.controlHidden}
					@icon-button:click=${this.handleToggle}></ui-icon-button>
			</div>
		`;
	}
}
customElements.define('ui-marquee', UIMarquee);
