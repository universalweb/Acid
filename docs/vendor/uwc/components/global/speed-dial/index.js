/**
 * <i0-component name="speed-dial" tag="ui-speed-dial" version="1.2.4">
 *
 * NAME: speed-dial
 * TAG: ui-speed-dial
 * VERSION: 1.2.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A button that fans out actions. The dial draws one
 * ui-speed-dial-action per item and opens them toward the room around
 * it. A press emits speed-dial:action.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <button type="button" @click=${this.handleOpen}>Open</button>
 * <ui-speed-dial
 *   .state.open=${this.state.open}
 *   .state.items=${this.state.actions}
 *   @speed-dial:action=${this.handleAction}></ui-speed-dial>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // speed-dial:action detail.data is value.
 * // The trigger toggles the dial's own open and does not emit. This key is not written back.
 * static state = {
 *   open: false,
 *   picked: '',
 *   actions: [
 *     {
 *       icon: 'pencil',
 *       label: 'Edit',
 *       value: 'edit',
 *     },
 *   ],
 * };
 * handleOpen(domEvent) {
 *   this.state.open = true;
 * }
 * handleAction(domEvent) {
 *   this.state.picked = domEvent.detail.data.value;
 *   this.state.open = false;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * speed-dial:action
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/backdrop/index.js';
import 'uwc/button/index.js';
import { composeAria, pointerHovers, WebComponent } from 'uwc';
import { closeLayer, openLayer } from 'uwc/core/layers/layerStack.js';
import { UISpeedDialAction } from 'uwc/speed-dial-action/index.js';
const OPPOSITE_DIRECTION = {
	up: 'down',
	down: 'up',
	left: 'right',
	right: 'left',
};
const ORTHOGONAL_DIRECTIONS = {
	up: ['right', 'left'],
	down: ['right', 'left'],
	left: ['down', 'up'],
	right: ['down', 'up'],
};
/*
 * Where a semi or quarter fan starts, in degrees: 0 points right and angles
 * turn clockwise, as CSS rotate() does. up opens the upper half or the
 * upper-left quarter, right the right half or the upper-right quarter, down
 * the lower half or the lower-right quarter, left the left half or the
 * lower-left quarter.
 */
const ARC_START = {
	up: 180,
	right: -90,
	down: 0,
	left: 90,
};
const ARC_SWEEP = {
	semi: 180,
	quarter: 90,
};
/*
 * The edges of the view a pinned corner sits against, for a left-to-right
 * page. The fan and its labels never open into them: the seat already keeps
 * the dial clear of whatever chrome is there, and the room past it is not
 * the fan's to take.
 */
const CORNER_WALLS = {
	'bottom-end': ['down', 'right'],
	'bottom-start': ['down', 'left'],
	'top-end': ['up', 'right'],
	'top-start': ['up', 'left'],
};
// The sides of the trigger an arc spreads toward, per direction.
const ARC_SIDES = {
	semi: {
		up: [
			'left', 'up', 'right',
		],
		right: [
			'up', 'right', 'down',
		],
		down: [
			'right', 'down', 'left',
		],
		left: [
			'down', 'left', 'up',
		],
	},
	quarter: {
		up: ['left', 'up'],
		right: ['up', 'right'],
		down: ['right', 'down'],
		left: ['down', 'left'],
	},
};
// The open fan keeps this far inside the view.
const VIEW_PADDING = 8;
/*
 * The fan's spacing is read from the cluster's computed gap. happy-dom
 * computes none, so tests fall back to the --space-3 step.
 */
const FAN_GAP_FALLBACK = 8;
function isArcLayout(layout) {
	return layout === 'radial' || layout === 'semi' || layout === 'quarter';
}
/**
 * The angle of a fan's first item and the angle between neighbours, in degrees.
 * A radial fan rings the trigger from the top. A semi or quarter fan opens
 * toward `direction` and spreads its items across its sweep end to end.
 * @param {string} layout - radial, semi or quarter.
 * @param {string} direction - up, down, left or right.
 * @param {number} count - How many actions the fan holds.
 * @returns {{start:number,step:number}} Degrees.
 */
export function fanAngles(layout, direction, count) {
	const total = Math.max(count, 1);
	const sweep = ARC_SWEEP[layout];
	if (!sweep) {
		return {
			start: -90,
			step: 360 / total,
		};
	}
	return {
		start: ARC_START[direction] ?? ARC_START.up,
		step: sweep / Math.max(total - 1, 1),
	};
}
// Grow the reach to hold a box centred on (centreX, centreY), the trigger's centre at 0.
function widenReach(reach, centreX, centreY, halfWidth, halfHeight) {
	reach.left = Math.max(reach.left, halfWidth - centreX);
	reach.top = Math.max(reach.top, halfHeight - centreY);
	reach.right = Math.max(reach.right, centreX + halfWidth);
	reach.bottom = Math.max(reach.bottom, centreY + halfHeight);
}
function linearReach(direction, trigger, geometry) {
	const halfWidth = trigger.width / 2;
	const halfHeight = trigger.height / 2;
	const gap = geometry.gap ?? 0;
	const acrossWidth = Math.max(halfWidth, geometry.width / 2);
	const acrossHeight = Math.max(halfHeight, geometry.height / 2);
	switch (direction) {
		case 'down': {
			return {
				top: halfHeight,
				right: acrossWidth,
				bottom: halfHeight + gap + geometry.height,
				left: acrossWidth,
			};
		}
		case 'left': {
			return {
				top: acrossHeight,
				right: halfWidth,
				bottom: acrossHeight,
				left: halfWidth + gap + geometry.width,
			};
		}
		case 'right': {
			return {
				top: acrossHeight,
				right: halfWidth + gap + geometry.width,
				bottom: acrossHeight,
				left: halfWidth,
			};
		}
		default: {
			return {
				top: halfHeight + gap + geometry.height,
				right: acrossWidth,
				bottom: halfHeight,
				left: acrossWidth,
			};
		}
	}
}
/*
 * Each action sits on the orbit. Its label runs out along the same ray, its
 * inner edge one gap past the action's box; a text-only action is a chip on
 * the orbit itself. Mirrors the transforms in index.css.
 */
function arcReach(layout, direction, trigger, geometry) {
	const items = geometry.items ?? [];
	const itemCount = items.length;
	const angles = fanAngles(layout, direction, itemCount);
	const gap = geometry.gap ?? 0;
	const reach = {
		top: trigger.height / 2,
		right: trigger.width / 2,
		bottom: trigger.height / 2,
		left: trigger.width / 2,
	};
	for (let index = 0; index < itemCount; index += 1) {
		const item = items[index];
		const radians = ((angles.start + (index * angles.step)) * Math.PI) / 180;
		const cosine = Math.cos(radians);
		const sine = Math.sin(radians);
		const centreX = geometry.radius * cosine;
		const centreY = geometry.radius * sine;
		const halfWidth = item.width / 2;
		const halfHeight = item.height / 2;
		widenReach(reach, centreX, centreY, halfWidth, halfHeight);
		if (item.labelWidth > 0 && !item.solo) {
			const halfLabelWidth = item.labelWidth / 2;
			const halfLabelHeight = item.labelHeight / 2;
			const labelX = centreX + (cosine * (halfWidth + gap + halfLabelWidth));
			const labelY = centreY + (sine * (halfHeight + gap + halfLabelHeight));
			widenReach(reach, labelX, labelY, halfLabelWidth, halfLabelHeight);
		}
	}
	return reach;
}
/**
 * How far an open fan reaches past the trigger's centre on each side, in px.
 * @param {string} layout - linear, radial, semi or quarter.
 * @param {string} direction - up, down, left or right.
 * @param {{width:number,height:number}} trigger - The trigger's box.
 * @param {object} geometry - Measured fan: `width` and `height` of a linear
 * cluster, `gap`, `radius`, and `items` ({ width, height, labelWidth,
 * labelHeight, solo } per action) for an arc.
 * @returns {{top:number,right:number,bottom:number,left:number}} Reach in px.
 */
export function fanReach(layout, direction, trigger, geometry) {
	if (isArcLayout(layout)) {
		return arcReach(layout, direction, trigger, geometry);
	}
	return linearReach(direction, trigger, geometry);
}
function fanFits(reach, trigger, view) {
	const centreX = trigger.left + (trigger.width / 2);
	const centreY = trigger.top + (trigger.height / 2);
	return centreX - reach.left >= VIEW_PADDING &&
		centreY - reach.top >= VIEW_PADDING &&
		centreX + reach.right <= view.width - VIEW_PADDING &&
		centreY + reach.bottom <= view.height - VIEW_PADDING;
}
function viewOf(viewSize) {
	return {
		width: viewSize?.width ?? globalThis.innerWidth ?? 0,
		height: viewSize?.height ?? globalThis.innerHeight ?? 0,
	};
}
/**
 * The walls of a pinned corner: the two edges of the view the dial sits against.
 * @param {string} position - bottom-end, bottom-start, top-end, top-start or static.
 * @returns {string[]} Sides (up, down, left, right); none for a static dial.
 */
export function cornerWalls(position) {
	return CORNER_WALLS[position] ?? [];
}
function opensIntoWall(layout, direction, walls) {
	const sides = ARC_SIDES[layout]?.[direction] ?? [direction];
	const sideCount = sides.length;
	for (let index = 0; index < sideCount; index += 1) {
		if (walls.includes(sides[index])) {
			return true;
		}
	}
	return false;
}
/**
 * The side an open fan takes. The request wins when the fan fits inside the
 * view. A linear fan otherwise flips to the opposite side when that fits. A
 * semi or quarter fan also tries the two sides across, so a quarter fan finds
 * the corner of the view with room on both axes. A radial fan has no side.
 * A pinned dial never opens into the walls of its corner, so a top corner
 * opens down and a quarter fan takes the quarter facing out of its corner.
 * When nothing fits, the request stays, or the first side clear of the walls.
 * @param {string} direction - The requested side: up, down, left or right.
 * @param {DOMRect|object} triggerRect - The trigger's viewport rect.
 * @param {object} geometry - Measured fan, as fanReach takes it; `layout`
 * defaults to linear.
 * @param {{width:number,height:number}} [viewSize] - The view; defaults to the window.
 * @param {string[]} [walls] - Sides the fan must not open into (cornerWalls).
 * @returns {string} The side to open toward.
 */
export function resolveDialDirection(direction, triggerRect, geometry, viewSize, walls = []) {
	const layout = geometry?.layout ?? 'linear';
	if (layout === 'radial' || !OPPOSITE_DIRECTION[direction]) {
		return direction;
	}
	const view = viewOf(viewSize);
	const candidates = [direction, OPPOSITE_DIRECTION[direction]];
	if (isArcLayout(layout)) {
		candidates.push(...ORTHOGONAL_DIRECTIONS[direction]);
	}
	const candidateCount = candidates.length;
	let firstClear = '';
	for (let index = 0; index < candidateCount; index += 1) {
		const candidate = candidates[index];
		if (opensIntoWall(layout, candidate, walls)) {
			continue;
		}
		firstClear ||= candidate;
		if (fanFits(fanReach(layout, candidate, triggerRect, geometry), triggerRect, view)) {
			return candidate;
		}
	}
	return firstClear || direction;
}
/**
 * The side an up or down fan hangs its labels on. auto takes the left when
 * the widest label fits there, else the right, else the side with more room.
 * left or right is a request that moves across only when it does not fit and
 * the other side does. Labels never hang into a pinned corner's wall.
 * @param {string} labelSide - auto, left or right.
 * @param {DOMRect|object} triggerRect - The trigger's viewport rect.
 * @param {{gap:number,items:Array<{width:number,labelWidth:number}>}} geometry - Measured fan.
 * @param {{width:number,height:number}} [viewSize] - The view; defaults to the window.
 * @param {string[]} [walls] - Sides the labels must not hang into (cornerWalls).
 * @returns {string} left or right.
 */
export function resolveLabelSide(labelSide, triggerRect, geometry, viewSize, walls = []) {
	if (walls.includes('left')) {
		return 'right';
	}
	if (walls.includes('right')) {
		return 'left';
	}
	const view = viewOf(viewSize);
	const items = geometry?.items ?? [];
	const itemCount = items.length;
	const gap = geometry?.gap ?? 0;
	let reach = 0;
	for (let index = 0; index < itemCount; index += 1) {
		const item = items[index];
		if (item.labelWidth > 0 && !item.solo) {
			reach = Math.max(reach, (item.width / 2) + gap + item.labelWidth);
		}
	}
	const centreX = triggerRect.left + (triggerRect.width / 2);
	const fitsLeft = centreX - reach >= VIEW_PADDING;
	const fitsRight = centreX + reach <= view.width - VIEW_PADDING;
	if (labelSide === 'right') {
		return fitsRight || !fitsLeft ? 'right' : 'left';
	}
	if (labelSide === 'left') {
		return fitsLeft || !fitsRight ? 'left' : 'right';
	}
	if (fitsLeft) {
		return 'left';
	}
	if (fitsRight) {
		return 'right';
	}
	return centreX >= view.width - centreX ? 'left' : 'right';
}
function readActionBox(action) {
	return action.actionBox();
}
export class UISpeedDial extends WebComponent {
	static url = import.meta.url;
	static styles = {
		speedDial: './index.css',
	};
	static state = {
		icon: 'plus',
		tone: 'primary',
		items: [],
		// up · down · left · right — the caller's requested fan-out
		direction: 'up',
		// Display fan-out after viewport flip; CSS reads this, never `direction`.
		resolvedDirection: 'up',
		// auto · left · right — where an up or down fan hangs its labels.
		labelSide: 'auto',
		// The side the labels took after measuring the room; CSS reads this.
		resolvedLabelSide: 'left',
		// click (toggle) · hover (open on enter, close on leave)
		trigger: 'click',
		position: 'bottom-end',
		// Spin the trigger 45° when open (turns a + into an ×).
		rotateTrigger: true,
		open: false,
		/*
		 * Fan geometry: linear (default) · radial · semi · quarter.
		 * `direction` still steers linear and the open arc of semi/quarter.
		 */
		layout: 'linear',
		radius: '5.5rem',
		mask: false,
		hideOnClick: true,
		/*
		 * Author aria. label replaces the trigger name Actions.
		 * The trigger owns expanded, which follows the open fan.
		 */
		aria: {},
	};
	// Hover-close is DEFERRED: the actions cluster is absolutely positioned just
	// outside the trigger's box with a gap, so moving the pointer onto a sub-item
	// momentarily leaves `.speed-dial` (pointerleave). A short close timer bridges
	// that gap — reaching an action re-fires pointerenter (it's a descendant) and
	// cancels the timer, so the dial stays open. Without this you can't reach the
	// items. (`this.setTimeout` is auto-cleaned on disconnect.)
	closeTimer = null;
	fanToken = 0;
	onConnect() {
		super.onConnect();
		this.observe([
			'open', 'direction', 'labelSide', 'layout', 'radius', 'items',
		], this.onFanStateChange, {
			immediate: true,
		});
		this.delegate('viewport:resize', this.handleViewportChange);
		/*
		 * Global, not a keydown on this subtree. A hover-opened dial has the
		 * POINTER over it while focus is wherever it was, so a subtree listener
		 * would never fire — and hover-opening is exactly the case WCAG 1.4.13
		 * wants dismissable without moving pointer or focus. The layer stack
		 * owns that key.
		 */
	}
	onDisconnect() {
		closeLayer(this);
	}
	/**
	 * Whether the fan is the open layer.
	 * @returns {boolean} Whether the dial is open.
	 */
	dialOpen() {
		return this.state.open === true;
	}
	/*
	 * A write to open, and the call with no path that syncs every key at
	 * connect, set the Escape layer, so a dial that connects open takes the key.
	 * Closed-branch sync is only for a caller rewriting `direction` or
	 * `labelSide` while the cluster is not painting. A close (`open`
	 * true→false) must keep the last resolved sides — the 0.16s opacity
	 * close is still on screen, and snapping to the request jumps it.
	 */
	onFanStateChange(next, previous, changedPath) {
		if (changedPath === 'open' || changedPath === undefined) {
			this.syncDialLayer();
		}
		if (this.state.open) {
			this.resolveFan();
			return;
		}
		if (changedPath === 'open') {
			return;
		}
		this.showRequestedFan();
	}
	/**
	 * Register the open fan as a layer, or release it when the fan is closed.
	 * @returns {void}
	 */
	syncDialLayer() {
		if (this.state.open === true) {
			openLayer(this, {
				close: 'closeDial',
				isOpen: 'dialOpen',
			});
			return;
		}
		closeLayer(this);
	}
	handleViewportChange() {
		if (this.state.open) {
			this.resolveFan();
		}
	}
	/*
	 * auto asks for the left first, so the request it paints before measuring
	 * is left.
	 */
	requestedLabelSide() {
		return this.state.labelSide === 'right' ? 'right' : 'left';
	}
	showRequestedFan() {
		if (this.state.resolvedDirection !== this.state.direction) {
			this.state.resolvedDirection = this.state.direction;
		}
		const labelSide = this.requestedLabelSide();
		if (this.state.resolvedLabelSide !== labelSide) {
			this.state.resolvedLabelSide = labelSide;
		}
	}
	async resolveFan() {
		const token = ++this.fanToken;
		this.showRequestedFan();
		/*
		 * A dial that is open when it mounts must not measure before its trigger
		 * and actions have rendered: an unsized trigger reads as the view's
		 * corner and turns the fan the wrong way.
		 */
		await this.lifecycle.whenMounted;
		await this.nextFrame();
		if (token !== this.fanToken || !this.state.open) {
			return;
		}
		this.applyResolvedFan();
	}
	/**
	 * Measure the painted fan: the cluster, the gap between its parts, and each
	 * action's box and label. Layout sizes only, so the scale-in transition does
	 * not distort them. An arc's cluster is the origin box, as wide as the radius.
	 * @returns {object|null} Geometry for fanReach, or null before the first render.
	 */
	fanGeometry() {
		const actions = this.refs.actions;
		if (!actions) {
			return null;
		}
		const gap = Number.parseFloat(globalThis.getComputedStyle(actions).rowGap);
		return {
			layout: this.state.layout || 'linear',
			width: actions.offsetWidth,
			height: actions.offsetHeight,
			radius: actions.offsetWidth,
			gap: Number.isFinite(gap) ? gap : FAN_GAP_FALLBACK,
			items: this.getChildren('ui-speed-dial-action').map(readActionBox),
		};
	}
	applyResolvedFan() {
		const trigger = this.refs.trigger;
		const geometry = this.fanGeometry();
		if (!trigger || !geometry) {
			return;
		}
		const triggerRect = trigger.getBoundingClientRect();
		const walls = cornerWalls(this.state.position);
		const direction = resolveDialDirection(this.state.direction, triggerRect, geometry, null, walls);
		const labelSide = resolveLabelSide(this.state.labelSide, triggerRect, geometry, null, walls);
		if (this.state.resolvedDirection !== direction) {
			this.state.resolvedDirection = direction;
		}
		if (this.state.resolvedLabelSide !== labelSide) {
			this.state.resolvedLabelSide = labelSide;
		}
	}
	openDial() {
		if (!this.state.open) {
			this.state.open = true;
		}
	}
	closeDial() {
		this.cancelClose();
		if (this.state.open) {
			this.state.open = false;
		}
	}
	cancelClose() {
		this.closeTimer?.clear();
	}
	handleTriggerClick() {
		this.state.open = !this.state.open;
	}
	/*
	 * A finger enters where it lands and leaves as it lifts, before the click,
	 * so neither is a hover: on a touch the trigger's click alone toggles.
	 */
	handlePointerEnter(domEvent) {
		if (this.state.trigger === 'hover' && pointerHovers(domEvent)) {
			this.cancelClose();
			this.openDial();
		}
	}
	handlePointerLeave(domEvent) {
		if (this.state.trigger === 'hover' && pointerHovers(domEvent)) {
			(this.closeTimer ??= this.createTimeout(this.onCloseTimer, 150)).run();
		}
	}
	/*
	 * Reusable close timer's callback — close the dial after the hover-out grace
	 * period. run() supersedes any pending close, so a re-enter (cancelClose) then
	 * re-leave just re-arms the same handle.
	 */
	onCloseTimer(component) {
		component.closeDial();
	}
	handleAction(domEvent) {
		this.emit('speed-dial:action', {
			value: domEvent.detail?.data?.value,
		});
		if (this.state.hideOnClick !== false) {
			this.closeDial();
		}
	}
	showMask() {
		return this.state.mask === true && this.state.open === true;
	}
	/**
	 * The arc a radial, semi or quarter fan draws, as custom properties on the
	 * cluster. The start angle follows the resolved side, so a flipped fan
	 * opens toward the room.
	 * @returns {object} Style keys for the actions cluster.
	 */
	fanStyle() {
		const radius = this.state.radius || '5.5rem';
		const angles = fanAngles(this.state.layout, this.state.resolvedDirection, this.state.items?.length ?? 0);
		return {
			'--speed-dial-radius': typeof radius === 'number' ? `${radius}px` : radius,
			'--speed-dial-start': `${angles.start}deg`,
			'--speed-dial-step': `${angles.step}deg`,
		};
	}
	actionKey(item) {
		return item.value;
	}
	/**
	 * Name for the icon trigger. The author's `aria.label` replaces Actions.
	 * @returns {object} Screen-reader attributes forwarded to the trigger.
	 */
	triggerAria() {
		return composeAria({
			label: 'Actions',
		}, this.state.aria, null);
	}
	/**
	 * Open state for the trigger. The button owns `expanded`, so an author value cannot replace it.
	 * @returns {string} `true` when the fan is open.
	 */
	triggerExpanded() {
		if (this.state.open) {
			return 'true';
		}
		return 'false';
	}
	render() {
		this.html`
			<div class="speed-dial" #dial
				data-position=${this.state.position}
				data-direction=${this.state.resolvedDirection}
				data-label-side=${this.state.resolvedLabelSide}
				data-layout=${this.state.layout || 'linear'}
				?data-open=${this.state.open}
				?data-rotate=${this.state.rotateTrigger}
				?data-mask=${this.showMask}
				data-trigger=${this.state.trigger}
				@pointerenter=${this.handlePointerEnter}
				@pointerleave=${this.handlePointerLeave}
				@speed-dial-action:click=${this.handleAction}>
				<ui-backdrop .state.open=${this.showMask} .state.tone=${'dim'} .state.dismissable=${true} @backdrop:dismiss=${this.closeDial}></ui-backdrop>
				<ul class="speed-dial-actions" #actions style=${this.fanStyle}>
					${this.list('items', UISpeedDialAction, this.actionKey)}
				</ul>
				<ui-button class="speed-dial-trigger" #trigger
					.state.variant=${'solid'}
					.state.tone=${this.state.tone}
					.state.size=${'lg'}
					.state.circle=${true}
					.state.leadicon=${this.state.icon}
					.state.expanded=${this.triggerExpanded()}
					.state.aria=${this.triggerAria()}
					@button:click=${this.handleTriggerClick}></ui-button>
			</div>
		`;
	}
}
customElements.define('ui-speed-dial', UISpeedDial);
