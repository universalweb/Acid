/**
 * <i0-component name="tracker" tag="ui-tracker" version="2.0.7">
 *
 * NAME: tracker
 * TAG: ui-tracker
 * VERSION: 2.0.7
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A strip of status blocks. A press opens a detail panel under the
 * strip.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-tracker
 *   .state.aria=${this.state.names}
 *   .state.items=${this.state.segments}
 *   .state.expandedIndex=${this.state.openIndex}
 *   @tracker:select=${this.handleSelect}
 *   @tracker:collapse=${this.handleCollapse}></ui-tracker>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // tracker:select detail.data is index, item, tone, label, title, detail, icon, meta, actions, expanded.
 * // The select event can be cancelled. A cancelled select does not open.
 * // tracker:collapse detail.data is index. The handler clears the open key.
 * static state = {
 *   openIndex: -1,
 *   names: {
 *     label: 'Finality',
 *   },
 *   segments: [
 *     {
 *       tone: 'success',
 *       label: 'ok',
 *       detail: 'Finalized in 1s',
 *     },
 *     {
 *       tone: 'warning',
 *       label: 'slow',
 *       detail: 'Peer lag 400ms',
 *     },
 *     {
 *       tone: 'danger',
 *       label: 'missed',
 *       detail: 'Slot skipped',
 *     },
 *   ],
 * };
 * handleSelect(domEvent) {
 *   this.state.openIndex = domEvent.detail.data.index;
 * }
 * handleCollapse() {
 *   this.state.openIndex = -1;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * tracker:select { index:number, item:object, tone:string, label:string, title:string, detail:string, icon:string, meta:string, actions:array, expanded }
 * tracker:hover { index:number, item:object, tone:string, label:string, title:string, detail:string, icon:string, meta:string }
 * tracker:collapse { index:number }
 * tracker:action { index:number, action:string, item:object }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-tabs
 * ui-button-group
 * ui-surface-edge
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/button/index.js';
import 'uwc/button-group/index.js';
import 'uwc/icon/index.js';
import 'uwc/surface-edge/index.js';
import 'uwc/tabs/index.js';
import {
	composeAria,
	durationOf,
	formatTime,
	isArray,
	isFalse,
	isString,
	isTrue,
	noValue,
	WebComponent,
} from 'uwc';
const TONES = new Set([
	'accent',
	'success',
	'warning',
	'danger',
	'info',
	'neutral',
]);
function normalizeTone(tone) {
	return TONES.has(tone) ? tone : 'neutral';
}
// A segment tone names a fill. A button has its own tones, and accent and info paint as primary.
const ACTION_TONES = new Map([
	[
		'primary',
		'primary',
	],
	[
		'accent',
		'primary',
	],
	[
		'info',
		'primary',
	],
	[
		'success',
		'success',
	],
	[
		'warning',
		'warning',
	],
	[
		'danger',
		'danger',
	],
]);
function actionTone(tone) {
	return ACTION_TONES.get(tone) ?? 'neutral';
}
/*
 * One ui-button-group row per action. value is what tracker:action reports:
 * the id, else the label. The position keys the row, so two actions with the
 * same label stay two rows. An action that sets variant keeps it; the others
 * take the paint of the action style.
 */
function actionRow(action, index) {
	const text = action?.label ? String(action.label) : '';
	const value = action?.id ? String(action.id) : text || 'Action';
	const row = {
		key: index,
		value,
		text: text || value,
		tone: actionTone(action?.tone),
		leadicon: action?.icon ? String(action.icon) : '',
	};
	if (isString(action?.variant) && action.variant !== '') {
		return {
			...row,
			variant: action.variant,
		};
	}
	return row;
}
function segmentTime(segment, index) {
	const start = Number(segment?.start);
	const end = Number(segment?.end);
	if (Number.isFinite(start) && Number.isFinite(end) && end > start) {
		return {
			start,
			end,
			duration: durationOf({
				start,
				end,
			}),
		};
	}
	return {
		start: index,
		end: index + 1,
		duration: 1,
	};
}
function segmentFields(segment, index) {
	if (isString(segment)) {
		const fallback = segmentTime(null, index);
		return {
			tone: normalizeTone(segment),
			label: '',
			title: '',
			detail: '',
			icon: '',
			meta: '',
			actions: [],
			empty: false,
			display: '',
			color: '',
			start: fallback.start,
			end: fallback.end,
			duration: fallback.duration,
		};
	}
	const label = segment?.label ? String(segment.label) : '';
	const title = segment?.title ? String(segment.title) : label;
	const detail = noValue(segment?.detail) ? '' : String(segment.detail);
	const icon = segment?.icon ? String(segment.icon) : '';
	const meta = segment?.meta ? String(segment.meta) : '';
	const actions = isArray(segment?.actions) ? segment.actions : [];
	const range = segmentTime(segment, index);
	return {
		tone: normalizeTone(segment?.tone),
		label,
		title,
		detail,
		icon,
		meta,
		actions,
		empty: isTrue(segment?.empty) || isFalse(segment?.filled),
		display: segment?.display ? String(segment.display) : '',
		color: segment?.color ? String(segment.color) : '',
		start: range.start,
		end: range.end,
		duration: range.duration,
	};
}
const EMPTY_FIELDS = {
	tone: 'neutral',
	label: '',
	title: '',
	detail: '',
	icon: '',
	meta: '',
	actions: [],
	empty: false,
	display: '',
	color: '',
	start: 0,
	end: 1,
	duration: 1,
};
export class UITracker extends WebComponent {
	static url = import.meta.url;
	static styles = {
		tracker: './index.css',
	};
	static state = {
		items: [],
		tabItems: [],
		aria: {},
		expandedIndex: -1,
		expandOnSelect: true,
		openOnHover: true,
		join: 'detached',
		/*
		 * The open segment's actions are built into the panel's bottom edge.
		 * fill: they share the edge's width. corner: each keeps the width of
		 * its words, in the corner actionAlign names (end or start).
		 */
		actionStyle: 'fill',
		actionAlign: 'end',
		// The corner that faces the body: rounded (empty), square, or circle.
		actionRadius: '',
		actionItems: [],
		slideDir: 'none',
		// Flips between a and b on each open, so the body's slide plays again.
		slideRun: '',
		/*
		 * ui-tabs navStyle for the strip's arrows. fixed gives them a rail of
		 * their own beside the blocks; float lays them over the strip's edges.
		 */
		navStyle: 'fixed',
		timeGuide: false,
		labelPlace: 'in',
	};
	expandedCache = EMPTY_FIELDS;
	expandedCacheIndex = -2;
	expandedCacheItems = null;
	/*
	 * The segment a hover opened, until a press or a close. A press on it while
	 * it is still the open one picks it; only a press on a segment a press opened
	 * closes it.
	 */
	hoverIndex = -1;
	onConnect() {
		super.onConnect();
		this.on('keydown', this.handleHostKeydown);
		this.observe([
			'expandedIndex',
			'items',
		], this.syncActionItems);
		this.observe('items', this.syncTabItems);
		this.observe('timeGuide', this.syncTabItems);
		this.observe('labelPlace', this.syncTabItems);
		this.syncTabItems();
		this.syncActionItems();
	}
	syncTabItems() {
		const items = this.state.items;
		const next = [];
		let totalDuration = 0;
		if (isArray(items)) {
			const itemCount = items.length;
			for (let index = 0; index < itemCount; index++) {
				const fields = segmentFields(items[index], index);
				totalDuration += fields.duration;
			}
			const span = totalDuration > 0 ? totalDuration : 1;
			const guide = this.state.timeGuide === true;
			for (let index = 0; index < itemCount; index++) {
				const fields = segmentFields(items[index], index);
				const last = index === itemCount - 1;
				next.push({
					id: String(index),
					label: fields.label,
					icon: fields.icon,
					tone: fields.tone,
					empty: fields.empty,
					display: fields.display,
					color: fields.color,
					weight: fields.duration / span,
					labelPlace: this.state.labelPlace === 'over' ? 'over' : 'in',
					tickStart: guide ? formatTime(fields.start) : '',
					tickEnd: guide && last ? formatTime(fields.end) : '',
				});
			}
		}
		this.state.tabItems = next;
	}
	syncActionItems() {
		this.state.actionItems = this.expandedFields().actions.map(actionRow);
	}
	activeTabId() {
		const index = this.state.expandedIndex;
		if (index < 0) {
			return '';
		}
		return String(index);
	}
	handleTabsChange(domEvent) {
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		if (data.collapsed === true) {
			this.collapse();
			return;
		}
		const index = Number(data.id);
		if (!Number.isFinite(index)) {
			return;
		}
		this.selectSegment(index, true);
	}
	/*
	 * The strip asks before a press on the open block closes it. The block a
	 * hover opened stays: the press picks it, and the next press closes it.
	 */
	handleTabsToggle(domEvent) {
		const index = Number(domEvent.detail?.data?.id);
		if (index !== this.hoverIndex || index !== this.state.expandedIndex) {
			return;
		}
		domEvent.preventDefault();
		this.selectSegment(index, true);
	}
	handleTabsHover(domEvent) {
		if (this.state.openOnHover !== true) {
			return;
		}
		if (this.state.expandedIndex < 0) {
			return;
		}
		const tabId = domEvent.detail?.data?.id;
		if (!tabId) {
			return;
		}
		const index = Number(tabId);
		if (!Number.isFinite(index) || index < 0 || index === this.state.expandedIndex) {
			return;
		}
		this.previewSegment(index);
	}
	handleHostKeydown(domEvent) {
		/*
		 * The block strip claims Escape on its own when a block is active.
		 * A prevented key stays with that strip. Stopping the key would hide
		 * it from whatever sits outside this disclosure.
		 */
		if (domEvent.key !== 'Escape' || domEvent.defaultPrevented === true) {
			return;
		}
		if (this.state.expandedIndex < 0) {
			return;
		}
		domEvent.preventDefault();
		this.collapse();
	}
	selectSegment(index, fromTabs) {
		const items = this.state.items;
		if (!isArray(items) || index < 0 || index >= items.length) {
			return;
		}
		const item = items[index];
		const fields = segmentFields(item, index);
		if (isTrue(fields.empty)) {
			return;
		}
		const proceed = this.emit('tracker:select', {
			index,
			item,
			tone: fields.tone,
			label: fields.label,
			title: fields.title,
			detail: fields.detail,
			icon: fields.icon,
			meta: fields.meta,
			actions: fields.actions,
			expanded: this.state.expandedIndex === index,
		}, {
			cancelable: true,
		});
		if (proceed === false) {
			return;
		}
		if (this.state.expandOnSelect !== true) {
			return;
		}
		this.hoverIndex = -1;
		if (!fromTabs && this.state.expandedIndex === index) {
			this.collapse();
			return;
		}
		this.openAt(index);
	}
	previewSegment(index) {
		const items = this.state.items;
		if (!isArray(items) || index < 0 || index >= items.length) {
			return;
		}
		if (this.state.expandedIndex < 0 || this.state.expandedIndex === index) {
			return;
		}
		this.openAt(index);
		this.hoverIndex = index;
		const fields = segmentFields(items[index], index);
		this.emit('tracker:hover', {
			index,
			item: items[index],
			tone: fields.tone,
			label: fields.label,
			title: fields.title,
			detail: fields.detail,
			icon: fields.icon,
			meta: fields.meta,
		});
	}
	openAt(index) {
		const previous = this.state.expandedIndex;
		if (index === previous) {
			return;
		}
		if (previous < 0) {
			this.state.slideDir = 'in';
		} else if (index > previous) {
			this.state.slideDir = 'next';
		} else if (index < previous) {
			this.state.slideDir = 'prev';
		}
		/*
		 * The slide is a CSS animation, and a direction that repeats would not
		 * play it again. The two runs name two copies of it, so each open does.
		 */
		this.state.slideRun = this.state.slideRun === 'a' ? 'b' : 'a';
		this.state.expandedIndex = index;
	}
	collapse() {
		if (this.state.expandedIndex < 0) {
			return;
		}
		const previous = this.state.expandedIndex;
		this.hoverIndex = -1;
		this.state.slideDir = 'none';
		this.state.expandedIndex = -1;
		this.emit('tracker:collapse', {
			index: previous,
		});
	}
	hasExpanded() {
		return this.state.expandedIndex >= 0;
	}
	detailHidden() {
		return this.state.expandedIndex < 0;
	}
	timeGuideOn() {
		return this.state.timeGuide === true;
	}
	labelPlaceAttr() {
		return this.state.labelPlace === 'over' ? 'over' : 'in';
	}
	expandedFields() {
		const index = this.state.expandedIndex;
		const items = this.state.items;
		if (index === this.expandedCacheIndex && items === this.expandedCacheItems) {
			return this.expandedCache;
		}
		this.expandedCacheIndex = index;
		this.expandedCacheItems = items;
		if (!isArray(items) || index < 0 || index >= items.length) {
			this.expandedCache = EMPTY_FIELDS;
			return EMPTY_FIELDS;
		}
		const fields = segmentFields(items[index], index);
		this.expandedCache = fields;
		return fields;
	}
	expandedTitle() {
		const fields = this.expandedFields();
		return fields.title || fields.label || 'Segment';
	}
	expandedDetail() {
		const fields = this.expandedFields();
		if (fields.detail) {
			return fields.detail;
		}
		return fields.label || 'No additional detail.';
	}
	expandedTone() {
		return this.expandedFields().tone;
	}
	expandedIcon() {
		return this.expandedFields().icon;
	}
	expandedMeta() {
		return this.expandedFields().meta;
	}
	expandedLabel() {
		return this.expandedFields().label;
	}
	hideExpandedIcon() {
		return !this.expandedIcon();
	}
	// The tone dot stands in for an icon. An icon takes the tone itself.
	hideExpandedSwatch() {
		return !this.hideExpandedIcon();
	}
	hideExpandedMeta() {
		return !this.expandedMeta();
	}
	// The caption is set in capitals, so a label that is the title in another case adds nothing.
	hideExpandedLabel() {
		const fields = this.expandedFields();
		return !fields.label || fields.label.toLowerCase() === fields.title.toLowerCase();
	}
	hideExpandedCaption() {
		return this.hideExpandedLabel() && this.hideExpandedMeta();
	}
	expandedSwatchPart() {
		if (this.hideExpandedSwatch()) {
			return '';
		}
		return this.htmlElement`<span class="tracker-detail-swatch" aria-hidden="true"></span>`;
	}
	expandedIconPart() {
		if (this.hideExpandedIcon()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="tracker-detail-icon" .state.name=${this.expandedIcon} .state.size=${'sm'}></ui-icon>`;
	}
	expandedLabelPart() {
		if (this.hideExpandedLabel()) {
			return '';
		}
		return this.htmlElement`<span class="tracker-detail-label">${this.expandedLabel}</span>`;
	}
	expandedMetaPart() {
		if (this.hideExpandedMeta()) {
			return '';
		}
		return this.htmlElement`<span class="tracker-detail-meta">${this.expandedMeta}</span>`;
	}
	expandedCaptionPart() {
		if (this.hideExpandedCaption()) {
			return '';
		}
		return this.htmlElement`<div class="tracker-detail-caption" data-direction="column" data-gap="2xs">
			${this.expandedLabelPart}
			${this.expandedMetaPart}
		</div>`;
	}
	hasActions() {
		return this.state.actionItems.length > 0;
	}
	actionGroupLabel() {
		return `${this.expandedTitle()} actions`;
	}
	actionEdge() {
		if (this.state.actionStyle !== 'corner') {
			return 'bottom';
		}
		return this.state.actionAlign === 'start' ? 'bottom-start' : 'bottom-end';
	}
	// Across the edge the strip is the face, so the rows are ghost. A corner action is its own face.
	actionVariant() {
		return this.state.actionStyle === 'corner' ? 'solid' : 'ghost';
	}
	handleDetailClose() {
		this.collapse();
	}
	handleActionClick(domEvent) {
		const actionId = domEvent.detail?.data?.value;
		if (!isString(actionId) || actionId === '') {
			return;
		}
		const index = this.state.expandedIndex;
		const items = this.state.items;
		const item = isArray(items) ? items[index] : null;
		this.emit('tracker:action', {
			index,
			action: actionId,
			item,
		});
	}
	/**
	 * The strip has no default name. An author aria.label names it.
	 * @returns {object} Normalized aria suffix map.
	 */
	tabsAria() {
		return composeAria({}, this.state.aria, null);
	}
	render() {
		this.html`
			<div class="tracker-root" data-direction="column" data-gap="none" ?data-expanded=${this.hasExpanded}>
				<div class="tracker-strip-row" data-direction="row" data-align="center" data-gap="2xs">
					<ui-tabs class="tracker-tabs"
						?data-time-guide=${this.timeGuideOn}
						data-label-place=${this.labelPlaceAttr}
						.state.variant=${'blocks'}
						.state.join=${this.state.join}
						.state.toggleActive=${true}
						.state.contentMode=${'remote'}
						.state.navStyle=${this.state.navStyle}
						.state.items=${this.state.tabItems}
						.state.activeIndex=${this.activeTabId}
						aria=${this.tabsAria}
						@tabs:change=${this.handleTabsChange}
						@tabs:toggle=${this.handleTabsToggle}
						@tabs:hover=${this.handleTabsHover}></ui-tabs>
				</div>
				<div
					id="tracker-detail"
					class="tracker-detail"
					data-collapse
					?data-open=${this.hasExpanded}
					data-tone=${this.expandedTone}
					aria-hidden=${this.detailHidden}
					?inert=${this.detailHidden}
					role="region"
					aria-labelledby="tracker-detail-title">
					<div data-collapse-inner>
						<div class="tracker-detail-viewport">
							<ui-surface-edge .state.tone=${this.expandedTone} .state.side=${'top'}></ui-surface-edge>
							<div class="tracker-detail-head" data-direction="row" data-align="center" data-gap="sm">
								${this.expandedSwatchPart}
								${this.expandedIconPart}
								<span id="tracker-detail-title" class="tracker-detail-title truncate">${this.expandedTitle}</span>
								<ui-button
									class="tracker-detail-close"
									.state.variant=${'ghost'}
									.state.size=${'sm'}
									.state.tone=${'neutral'}
									.state.leadicon=${'x'}
									.state.tooltip=${'Close detail'}
									@button:click=${this.handleDetailClose}></ui-button>
							</div>
							<div class="tracker-detail-pane" data-direction="column" data-gap="sm" data-slide=${this.state.slideDir} data-run=${this.state.slideRun} aria-live="polite">
								${this.expandedCaptionPart}
								<p class="tracker-detail-body">${this.expandedDetail}</p>
							</div>
							<div class="tracker-detail-actions" data-collapse ?data-open=${this.hasActions}>
								<div data-collapse-inner>
									<ui-button-group
										class="tracker-detail-action-group"
										.state.items=${this.state.actionItems}
										.state.edge=${this.actionEdge}
										.state.variant=${this.actionVariant}
										.state.size=${'xs'}
										.state.radius=${this.state.actionRadius}
										.state.aria.label=${this.actionGroupLabel}
										@button-group:click=${this.handleActionClick}></ui-button-group>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		`;
	}
}
customElements.define('ui-tracker', UITracker);
