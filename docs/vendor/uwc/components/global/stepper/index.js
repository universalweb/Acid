/**
 * <i0-component name="stepper" tag="ui-stepper" version="1.0.8">
 *
 * NAME: stepper
 * TAG: ui-stepper
 * CATEGORY: base>feedback>status
 * TAGS: steps, wizard, progress, checkout, onboarding
 * VERSION: 1.0.8
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * ui-stepper — a multi-step progress rail. DISTINCT from
 * ui-number-stepper (the ± amount control). Steps-only is the default.
 * Panels and custom step content are opt-in slots. Each step is a node
 * on a rail: a step done turns to a check and fills the line on with
 * its tone, the step reached wears a halo (and pings with pulse), a
 * step ahead waits hollow, and an error wins the node.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-stepper>
 *     <p slot="panel-pay">Payment fields</p>
 *   </ui-stepper>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIStepper } from './index.js';
 *   const host = new UIStepper({
 *     label: 'Checkout',
 *     activeIndex: 1,
 *     items: [
 *       { id: 'plan', label: 'Plan', icon: 'pencil' },
 *       { id: 'pay', label: 'Pay' },
 *     ],
 *   });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * stepper:change { index:number, previousIndex:number, item:object | null, id:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-timeline
 * ui-progress
 * ui-tabs
 * ui-number-stepper
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import {
	bindSlotChange,
	inlineIsRtl,
	isSlotFilled,
	panelSwitchFrames,
	playPanelIn,
	playPanelOut,
	settlePanelOut,
	syncSlotPresence,
	WebComponent,
	wrapEnabledIndex,
} from 'uwc';
let stepperSeq = 0;
// The tone each status paints the node and the line it fills.
const STATUS_TONES = {
	done: 'success',
	active: 'accent',
	error: 'danger',
	upcoming: 'neutral',
};
// Only the first steps wait their turn as they arrive; the rest come in with the last of them.
const STAGGER_STEPS = 10;
export class UIStepper extends WebComponent {
	static url = import.meta.url;
	static styles = {
		stepper: './index.css',
	};
	static state = {
		items: [],
		activeIndex: 0,
		orientation: 'horizontal',
		linear: true,
		clickable: true,
		label: '',
		// The active step's node pings, a disc of its tone that grows out and fades: for a run that is live.
		pulse: false,
	};
	rovingIndex = 0;
	panelsFilled = false;
	panelEpoch = 0;
	// The panels' leave, held at its last frame until a switch enters. Kept here so it is always cancelled: a browser can collect a held animation nothing references and keep its pose.
	panelLeave = null;
	filledStepSlots = '';
	ariaPrefix = 'ui-stepper';
	onInit() {
		stepperSeq += 1;
		this.ariaPrefix = `ui-stepper-${stepperSeq}`;
	}
	onConnect() {
		this.observe([
			'activeIndex',
			'orientation',
			'linear',
			'clickable',
			'pulse',
		], this.onStepChrome);
		this.rovingIndex = this.defaultRovingIndex();
	}
	onRendered() {
		this.syncSlotFlags();
		this.syncPanelPresence();
		this.syncStepSlots();
	}
	handleEvent(domEvent) {
		switch (domEvent.type) {
			case 'slotchange': {
				this.syncSlotFlags();
				this.syncPanelPresence();
				this.syncStepSlots();
				break;
			}
			default: {
				break;
			}
		}
	}
	syncSlotFlags() {
		bindSlotChange(this, this.refs.start_slot);
		bindSlotChange(this, this.refs.end_slot);
		syncSlotPresence(this, this.refs.start_slot, this.refs.startwrap, 'data-has-start');
		syncSlotPresence(this, this.refs.end_slot, this.refs.endwrap, 'data-has-end');
	}
	syncPanelPresence() {
		const slots = this.shadowRoot?.querySelectorAll('slot[name^="panel-"]');
		let filled = false;
		const count = slots?.length || 0;
		for (let index = 0; index < count; index += 1) {
			const slot = slots[index];
			bindSlotChange(this, slot);
			if (isSlotFilled(slot)) {
				filled = true;
			}
		}
		const region = this.refs.panels;
		if (region) {
			region.hidden = filled !== true || this.state.orientation === 'vertical';
		}
		if (this.panelsFilled !== filled) {
			this.panelsFilled = filled;
			this.toggleAttribute('data-has-panels', filled);
			this.list('items')?.reapplyRowState();
		}
		this.syncListAria();
	}
	syncStepSlots() {
		const slots = this.shadowRoot?.querySelectorAll('slot[name^="step-"]');
		const filledNames = [];
		const count = slots?.length || 0;
		for (let index = 0; index < count; index += 1) {
			const slot = slots[index];
			bindSlotChange(this, slot);
			if (isSlotFilled(slot)) {
				filledNames.push(slot.name);
			}
		}
		let signature = '';
		if (filledNames.length) {
			signature = `\n${filledNames.join('\n')}\n`;
		}
		if (signature === this.filledStepSlots) {
			return;
		}
		this.filledStepSlots = signature;
		this.list('items')?.reapplyRowState();
	}
	syncListAria() {
		const list = this.refs.steps;
		if (!list) {
			return;
		}
		if (this.panelsAreTabs()) {
			list.setAttribute('role', 'tablist');
			list.setAttribute('aria-orientation', 'horizontal');
			return;
		}
		list.removeAttribute('role');
		list.removeAttribute('aria-orientation');
	}
	panelsAreTabs() {
		return this.panelsFilled === true && this.state.orientation !== 'vertical';
	}
	panelsAreInline() {
		return this.panelsFilled === true && this.state.orientation === 'vertical';
	}
	onStepChrome(next, previous, path) {
		this.rovingIndex = this.defaultRovingIndex();
		if (path === 'activeIndex' && this.panelsAreTabs()) {
			const direction = Number(next) < Number(previous) ? -1 : 1;
			this.playPanelSwitch(direction);
			return;
		}
		this.reapplyRows();
	}
	/*
	 * The panels leave once, however many switches land while they go: a
	 * switch during the leave waits on that same leave, so the panels never
	 * jump back up to start a second one. The newest switch shows its step and
	 * enters, and only it cancels the leave.
	 */
	async playPanelSwitch(direction) {
		this.panelEpoch += 1;
		const epoch = this.panelEpoch;
		const motion = panelSwitchFrames({
			mode: 'fade',
			direction,
		});
		this.panelLeave ??= playPanelOut(this.refs.panels, motion);
		const outgoing = this.panelLeave;
		await settlePanelOut(outgoing);
		if (epoch !== this.panelEpoch) {
			return;
		}
		this.reapplyRows();
		await this.nextFrame();
		if (epoch !== this.panelEpoch) {
			return;
		}
		this.panelLeave = null;
		outgoing?.cancel();
		playPanelIn(this.refs.panels, motion);
	}
	reapplyRows() {
		this.list('items')?.reapplyRowState();
		this.syncPanelPresence();
	}
	activeNumber() {
		const active = Number(this.state.activeIndex);
		if (Number.isFinite(active)) {
			return active;
		}
		return 0;
	}
	itemCount() {
		if (Array.isArray(this.state.items)) {
			return this.state.items.length;
		}
		return 0;
	}
	clampIndex(index) {
		const count = this.itemCount();
		const numeric = Number(index);
		if (!Number.isFinite(numeric)) {
			return this.activeNumber();
		}
		if (numeric < 0) {
			return 0;
		}
		if (numeric > count) {
			return count;
		}
		return numeric;
	}
	/*
	 * Paint flags for one row. The list merges this into a copy. The caller's
	 * item is never written.
	 */
	stepRowState(item, index) {
		const active = this.activeNumber();
		let stepStatus = 'upcoming';
		if (item.error) {
			stepStatus = 'error';
		} else if (index < active) {
			stepStatus = 'done';
		} else if (index === active) {
			stepStatus = 'active';
		}
		const glyph = String(index + 1);
		let statusText = '';
		if (stepStatus === 'done') {
			statusText = 'Completed';
		} else if (stepStatus === 'error') {
			statusText = 'Error';
		} else if (stepStatus === 'active') {
			statusText = 'Current';
		}
		const key = this.panelKey(item, index);
		const stepSlot = `step-${key}`;
		// The node shows the status mark once a step is done or fails, else the step's icon, else its number.
		let face = 'number';
		if (stepStatus === 'done' || stepStatus === 'error') {
			face = 'mark';
		} else if (item.icon) {
			face = 'icon';
		}
		const stepDomId = `${this.ariaPrefix}-tab-${key}`;
		const panelDomId = `${this.ariaPrefix}-panel-${key}`;
		const vertical = this.state.orientation === 'vertical';
		const panelName = `panel-${key}`;
		const parkedName = `stepper-off-${key}`;
		const tabMode = this.panelsAreTabs();
		const inlineMode = this.panelsAreInline();
		const isActive = index === active;
		return {
			status: stepStatus,
			stepIndex: index,
			glyph,
			canClick: this.stepBlocked(index) !== true,
			connectorDone: index < active,
			tabIndex: index === this.rovingStop() ? 0 : -1,
			statusText,
			stepSlot,
			stepSlotFilled: this.filledStepSlots.includes(`\n${stepSlot}\n`),
			tone: STATUS_TONES[stepStatus],
			face,
			markIcon: stepStatus === 'error' ? 'circle-alert' : 'check',
			ping: stepStatus === 'active' && this.state.pulse === true ? 'stepper-ping animation-ping' : 'stepper-ping',
			order: `--stepper-order: ${Math.min(index, STAGGER_STEPS)}`,
			inlineSlot: vertical ? panelName : parkedName,
			regionSlot: vertical ? parkedName : panelName,
			inlineId: vertical ? panelDomId : false,
			regionId: vertical ? false : panelDomId,
			inlineHidden: vertical !== true,
			stepDomId,
			panelDomId,
			stepRole: tabMode ? 'tab' : false,
			ariaSelected: tabMode ? String(isActive) : false,
			ariaCurrent: tabMode || stepStatus !== 'active' ? false : 'step',
			ariaControls: tabMode || inlineMode ? panelDomId : false,
			ariaExpanded: inlineMode ? String(isActive) : false,
			panelRole: tabMode ? 'tabpanel' : false,
			panelLabel: tabMode ? stepDomId : false,
			panelShown: tabMode && isActive,
			inlineOpen: inlineMode && isActive,
			inlineInert: inlineMode && isActive !== true,
			inlineRole: inlineMode ? 'region' : false,
			inlineLabel: inlineMode ? stepDomId : false,
			panelsOn: this.panelsFilled === true,
		};
	}
	/*
	 * Slot and id key for a step panel. Shared by the horizontal region and
	 * the vertical inline body. An id wins; otherwise the source index.
	 */
	panelKey(item, index) {
		const id = item?.id;
		if (id != null && id !== '') {
			return id;
		}
		return index;
	}
	/*
	 * clickable false disables every step except the active one. The active
	 * step stays focusable so aria-current never sits on a disabled button.
	 * Linear still blocks steps ahead of the active one. A disabled item
	 * is blocked even when it is active.
	 */
	stepBlocked(index) {
		const items = this.state.items;
		if (!Array.isArray(items) || index < 0 || index >= items.length) {
			return true;
		}
		if (items[index]?.disabled === true) {
			return true;
		}
		if (this.state.clickable === false && index !== this.activeNumber()) {
			return true;
		}
		if (this.state.linear === true && index > this.activeNumber()) {
			return true;
		}
		return false;
	}
	stepFocusable(index) {
		return this.stepBlocked(index) !== true;
	}
	defaultRovingIndex() {
		const active = this.activeNumber();
		if (this.stepFocusable(active)) {
			return active;
		}
		const first = this.firstFocusable();
		if (first >= 0) {
			return first;
		}
		return active;
	}
	rovingStop() {
		if (this.stepFocusable(this.rovingIndex)) {
			return this.rovingIndex;
		}
		return this.defaultRovingIndex();
	}
	firstFocusable() {
		const count = this.itemCount();
		for (let index = 0; index < count; index += 1) {
			if (this.stepFocusable(index)) {
				return index;
			}
		}
		return -1;
	}
	lastFocusable() {
		const count = this.itemCount();
		for (let index = count - 1; index >= 0; index -= 1) {
			if (this.stepFocusable(index)) {
				return index;
			}
		}
		return -1;
	}
	stepButton(index) {
		const buttons = this.shadowRoot?.querySelectorAll('button.stepper-step');
		return buttons?.[index] || null;
	}
	listLabel() {
		if (this.state.label) {
			return this.state.label;
		}
		return false;
	}
	moveTo(index) {
		const next = this.clampIndex(index);
		const previousIndex = this.activeNumber();
		if (next === previousIndex) {
			return;
		}
		const items = this.state.items;
		const item = Array.isArray(items) ? items[next] ?? null : null;
		this.state.activeIndex = next;
		this.emit('stepper:change', {
			index: next,
			previousIndex,
			item,
			id: item?.id,
		});
	}
	goTo(index) {
		this.moveTo(index);
	}
	next() {
		this.goTo(this.activeNumber() + 1);
	}
	prev() {
		this.goTo(this.activeNumber() - 1);
	}
	handleStepClick(domEvent, item, index) {
		if (this.stepBlocked(index)) {
			return;
		}
		if (index === this.activeNumber()) {
			return;
		}
		this.moveTo(index);
	}
	keyDelta(domEvent) {
		if (this.state.orientation === 'vertical') {
			if (domEvent.key === 'ArrowDown') {
				return 1;
			}
			if (domEvent.key === 'ArrowUp') {
				return -1;
			}
			return 0;
		}
		let forward = 0;
		if (domEvent.key === 'ArrowRight') {
			forward = 1;
		} else if (domEvent.key === 'ArrowLeft') {
			forward = -1;
		}
		if (!forward) {
			return 0;
		}
		if (inlineIsRtl(this)) {
			return -forward;
		}
		return forward;
	}
	/* Arrows, Home, and End move the roving tab stop only. Enter and Space stay the button's. */
	handleKey(domEvent) {
		const key = domEvent.key;
		if (key === 'Home' || key === 'End') {
			domEvent.preventDefault();
			const target = key === 'Home' ? this.firstFocusable() : this.lastFocusable();
			this.moveRoving(target);
			return;
		}
		const delta = this.keyDelta(domEvent);
		if (!delta) {
			return;
		}
		domEvent.preventDefault();
		const nextIndex = wrapEnabledIndex(this.rovingStop(), delta, this.itemCount(), this.stepFocusable, this);
		if (nextIndex < 0) {
			return;
		}
		this.moveRoving(nextIndex);
	}
	moveRoving(index) {
		if (index < 0) {
			return;
		}
		this.rovingIndex = index;
		this.reapplyRows();
		this.stepButton(index)?.focus();
	}
	stepperDirection() {
		return this.state.orientation === 'vertical' ? 'column' : 'row';
	}
	stepperAlign() {
		return this.state.orientation === 'vertical' ? 'stretch' : 'start';
	}
	// Vertical sets the words beside the node; horizontal sets them under it.
	stepDirection() {
		return this.state.orientation === 'vertical' ? 'row' : 'column';
	}
	/*
	 * One row: the step button (the node and its words), the line on to the
	 * next step, and the inline body. The line lies over the row, so it runs
	 * through an open inline body. The inline body stays in the tree and hides
	 * outside vertical mode. The mode that shows the panel names its slot
	 * panel-<key>. The other uses stepper-off-<key>, because a missing name is
	 * the default slot.
	 * Every ?hidden here stays (light): this is a list row, and a row's template
	 * is one literal per row with no part root of its own to cache.
	 */
	stepRow(item) {
		const optionalLabel = item.optional ? 'Optional' : '';
		const description = item.description || '';
		const statusText = item.statusText || '';
		return this.partial`
			<li class="stepper-item" part="item"
				data-direction=${'column'}
				data-align=${'start'}
				data-status=${item.status || 'upcoming'}
				data-tone=${item.tone}
				data-connector=${item.connectorDone ? 'done' : 'upcoming'}
				?data-disabled=${item.disabled === true}
				style=${item.order}>
				<button type="button" class="stepper-step" part="step" data-plain data-step=${item.stepIndex}
					data-direction=${this.stepDirection()}
					data-align=${'start'}
					id=${item.stepDomId}
					tabindex=${item.tabIndex}
					role=${item.stepRole}
					?disabled=${!item.canClick}
					aria-selected=${item.ariaSelected}
					aria-current=${item.ariaCurrent}
					aria-controls=${item.ariaControls}
					aria-expanded=${item.ariaExpanded}
					@click=${this.handleStepClick}>
					<span class="stepper-node" part="node" aria-hidden="true" data-face=${item.face}>
						<span class=${item.ping}></span>
						<span class="stepper-glyph">${item.glyph}</span>
						<ui-icon class="stepper-icon" .state.name=${item.icon} .state.size=${'sm'} ?hidden=${!item.icon}></ui-icon>
						<ui-icon class="stepper-mark" .state.name=${item.markIcon} .state.size=${'sm'}></ui-icon>
					</span>
					<span class="stepper-body">
						<span class="stepper-text" data-direction="column" ?hidden=${item.stepSlotFilled}>
							<span class="stepper-label" part="label">${item.label}</span>
							<span class="stepper-optional" ?hidden=${!optionalLabel}>${optionalLabel}</span>
							<span class="stepper-description" part="description" ?hidden=${!description}>${description}</span>
						</span>
						<slot name=${item.stepSlot}></slot>
					</span>
					<span class="visually-hidden" ?hidden=${!statusText}>${statusText}</span>
				</button>
				<span class="stepper-line" aria-hidden="true"><span class="stepper-line-fill"></span></span>
				<div class="stepper-inline" part="panel" data-collapse
					id=${item.inlineId}
					role=${item.inlineRole}
					aria-labelledby=${item.inlineLabel}
					?data-open=${item.inlineOpen}
					?hidden=${item.inlineHidden}
					?inert=${item.inlineInert}>
					<div data-collapse-inner>
						<div class="stepper-inline-body">
							<slot name=${item.inlineSlot}></slot>
						</div>
					</div>
				</div>
			</li>`;
	}
	stepKey(item, index) {
		return item.id ?? item.label ?? index;
	}
	// The panel keeps its ?hidden (light): it is a list row.
	panelRow(item) {
		return this.partial`
			<div class="stepper-panel" part="panel"
				id=${item.regionId}
				role=${item.panelRole}
				aria-labelledby=${item.panelLabel}
				?hidden=${!item.panelShown}
				?inert=${!item.panelShown}>
				<slot name=${item.regionSlot}></slot>
			</div>`;
	}
	render() {
		this.html`
			<div class="stepper-edge" hidden #startwrap>
				<slot name="start" #start_slot></slot>
			</div>
			<ol class="stepper" #steps data-orientation=${this.state.orientation}
				data-direction=${this.stepperDirection}
				data-align=${this.stepperAlign}
				aria-label=${this.listLabel}
				@keydown=${this.handleKey}>
				${this.list('items', this.stepRow, {
					keyFn: this.stepKey,
					rowState: this.stepRowState,
				})}
			</ol>
			<div class="stepper-panels" #panels hidden>
				${this.list('items', this.panelRow, {
					keyFn: this.stepKey,
					rowState: this.stepRowState,
				})}
			</div>
			<div class="stepper-edge" hidden #endwrap>
				<slot name="end" #end_slot></slot>
			</div>
		`;
	}
}
customElements.define('ui-stepper', UIStepper);
