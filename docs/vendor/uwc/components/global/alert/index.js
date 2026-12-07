/**
 * <i0-component name="alert" tag="ui-alert" version="2.3.6">
 *
 * NAME: alert
 * TAG: ui-alert
 * CATEGORY: base>feedback>alerts
 * TAGS: callout, notice, banner, status, dismiss, tone
 * VERSION: 2.3.6
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A callout: the tone's glyph, a heading, the message and any actions,
 * with close as the last control. The tone sets the tint, the hairline,
 * the glyph and a tone edge along the start or the top, the bar
 * ui-ai-worker draws along its card. The glyph stands bare on the first
 * line, so the alert is only as tall as its words. The alert folds into
 * and out of the page, and a closed alert in a flex column gives its
 * gap back, so the rows below close up with it.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-alert .state.heading=${'Saved'} .state.tone=${'success'}>
 *   <p>The draft is stored.</p>
 * </ui-alert>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * alert:dismiss { tone:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-surface-edge
 * ui-ai-worker
 * ui-ai-error
 * ui-validity-note
 * ui-close-button
 * ui-alert-dialog
 * ui-notification
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-01
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/close-button/index.js';
import 'uwc/icon/index.js';
import 'uwc/surface-edge/index.js';
import { isSlotFilled, WebComponent } from 'uwc';
import { toneIcon } from 'uwc/icon/tones.js';
const DISMISS_ARIA = {
	label: 'Dismiss',
};
// A warning or a danger interrupts the reader. Any other tone waits its turn.
const URGENT_TONES = new Set([
	'warning',
	'danger',
]);
// The sides the tone edge runs along. Any other edge word is the start.
const EDGE_SIDES = new Set([
	'start',
	'top',
]);
/**
 * The gap a flex column puts between a box and the rows beside it. A slotted
 * box is laid out by its slot's parent. Any other parent, or none (the top of
 * a shadow root), puts no gap the box can give back.
 * @param {HTMLElement} host - The box in the column: a ui-alert, or a host that wraps one.
 * @returns {number} The gap in px.
 */
export function stackGap(host) {
	const layoutParent = (host.assignedSlot ?? host).parentElement;
	if (!layoutParent) {
		return 0;
	}
	const style = getComputedStyle(layoutParent);
	if (!style.display.endsWith('flex') || !style.flexDirection.startsWith('column')) {
		return 0;
	}
	return Number.parseFloat(style.rowGap) || 0;
}
/**
 * Hand a closed alert's column gap back. The box in the column carries its
 * column's gap down to the alert's frame (--alert-fold-gap, which the frame
 * puts under itself inside the fold) and takes the same off its own end with
 * an inline margin, so an open alert sits where it always did and a closed
 * one takes its gap with it. The margin is inline: the reset zeroes every
 * margin in the tree the box sits in, and that rule outranks :host. Outside a
 * gap column the box sets neither, so a component that wraps a ui-alert (as
 * ui-ai-error does) hands its own column's gap down instead.
 * @param {HTMLElement} host - The box in the column: a ui-alert, or a host that wraps one.
 * @returns {void}
 */
export function applyFoldGap(host) {
	const gap = stackGap(host);
	if (gap > 0) {
		host.style.setProperty('--alert-fold-gap', `${gap}px`);
		host.style.setProperty('margin-block-end', `${-gap}px`);
		return;
	}
	host.style.removeProperty('--alert-fold-gap');
	host.style.removeProperty('margin-block-end');
}
/*
 * A callout: the tone's glyph, a heading, the message and any actions, with
 * close as the last control. The tone sets the tint, the hairline, the glyph
 * and the tone edge, the bar ui-ai-worker draws along its card. The alert
 * folds into and out of the page on the collapse grid, and a closed alert in a
 * flex column gives its gap back, so the rows around it close up with the fold.
 */
export class UIAlert extends WebComponent {
	static url = import.meta.url;
	static styles = {
		alert: './index.css',
	};
	static state = {
		// info · success · warning · danger · neutral. Sets the colour, the glyph and how urgently it is announced.
		tone: 'info',
		// Heading text. NB: NOT `title` — `title` is a native HTMLElement property, so a
		// `.title=`/`title=` binding sets the host's native tooltip and never reaches state,
		// leaving the heading silently empty. Same footgun that killed the button tooltips.
		heading: '',
		dismissible: false,
		// A ui-icon name. Empty takes the tone's glyph; none draws no glyph.
		icon: '',
		// The alert is in the page. false folds it away. The parent owns this key and sets it false from alert:dismiss.
		open: true,
		// soft (a tint of the tone) · outline (the tone's hairline over a slight glass) · solid (the tone fill) · plain (the panel and its hairline; only the glyph and the edge wear the tone).
		variant: 'soft',
		// center: the glyph and close centre on a heading and the message's first line · start: on the first line.
		iconAlign: 'center',
		// compact (a header's block padding) · comfortable (a surface's block padding).
		density: 'compact',
		// The side the tone edge runs along: start · top · none.
		edge: 'start',
		// stack puts the actions under the message; inline puts them at the end of its row.
		layout: 'stack',
		// Whether the default slot and the actions slot hold content. Read from the slots, not host input.
		hasBody: true,
		hasActions: false,
	};
	onConnect() {
		this.observe(['open'], this.syncFoldGap, {
			immediate: true,
		});
	}
	// The column's own sheet can land after the alert connects, so its gap is read again once the alert has painted.
	onMount() {
		this.nextFrame().then(() => {
			this.syncFoldGap();
		});
	}
	onRendered() {
		this.syncSlots();
	}
	get toneIcon() {
		if (this.state.icon === 'none') {
			return '';
		}
		return this.state.icon || toneIcon(this.state.tone);
	}
	alertRole() {
		return URGENT_TONES.has(this.state.tone) ? 'alert' : 'status';
	}
	edgeSide() {
		return EDGE_SIDES.has(this.state.edge) ? this.state.edge : 'start';
	}
	// A solid fill is already the tone, so it draws no edge.
	edgeHidden() {
		return this.state.edge === 'none' || this.state.variant === 'solid';
	}
	isInline() {
		return this.state.layout === 'inline';
	}
	mainDirection() {
		return this.isInline() ? 'row' : 'column';
	}
	mainAlign() {
		return this.isInline() ? 'center' : 'stretch';
	}
	syncSlots() {
		this.state.hasBody = isSlotFilled(this.refs.body_slot);
		this.state.hasActions = isSlotFilled(this.refs.actions_slot);
	}
	// Read on connect and on every open change, so the gap is in place before a fold starts.
	syncFoldGap() {
		applyFoldGap(this);
	}
	handleDismiss() {
		this.state.open = false;
		this.emit('alert:dismiss', {
			tone: this.state.tone,
		});
	}
	/*
	 * The edge, the glyph, the title and the dismiss button are in the DOM only
	 * while they show (?detached). The body and the actions stay hidden attributes
	 * (keep:slot): each wraps the slot whose slotchange (syncSlots) writes the
	 * hasBody or hasActions flag their condition reads, so an absent wrapper
	 * could never return.
	 */
	render() {
		this.html`
			<div class="alert-fold" data-collapse data-collapse-fade ?data-open=${this.state.open} ?inert=${!this.state.open}>
				<div data-collapse-inner>
					<div class="alert" role=${this.alertRole} data-direction="row" data-align="start" data-gap="sm" data-tone=${this.state.tone} data-variant=${this.state.variant} data-edge=${this.edgeSide} data-layout=${this.state.layout} data-icon-align=${this.state.iconAlign} data-density=${this.state.density}>
						<ui-surface-edge class="alert-edge" ?detached=${this.edgeHidden} .state.tone=${this.state.tone} .state.side=${this.edgeSide}></ui-surface-edge>
						<span class="alert-glyph" data-shrink="0" ?detached=${!this.toneIcon}>
							<ui-icon class="alert-icon" .state.name=${this.toneIcon} .state.size=${'sm'}></ui-icon>
						</span>
						<div class="alert-main" data-direction=${this.mainDirection} data-wrap data-align=${this.mainAlign} data-column-gap="md" data-row-gap="sm" data-grow>
							<div class="alert-text" data-direction="column" data-gap="2xs">
								<p class="alert-title" ?detached=${!this.state.heading}>${this.state.heading}</p>
								<div class="alert-body" ?hidden=${!this.state.hasBody}><slot #body_slot @slotchange=${this.syncSlots}></slot></div>
							</div>
							<div class="alert-actions" data-direction="row" data-wrap data-align="center" data-gap="sm" ?hidden=${!this.state.hasActions}>
								<slot name="actions" #actions_slot @slotchange=${this.syncSlots}></slot>
							</div>
						</div>
						<ui-close-button class="alert-dismiss" data-shrink="0" ?detached=${!this.state.dismissible} .state.size=${'sm'} .state.aria=${DISMISS_ARIA} @close-button:click=${this.handleDismiss}></ui-close-button>
					</div>
				</div>
			</div>
		`;
	}
}
customElements.define('ui-alert', UIAlert);
