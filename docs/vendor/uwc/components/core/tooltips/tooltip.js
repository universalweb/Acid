import { WebComponent } from '../base.js';
import { computeAnchor } from '../dom/anchor.js';
import { closeLayer, openLayer } from '../layers/layerStack.js';
import { classList } from '../template.js';
import { tipOffset } from './tipArrow.js';
import {
	hideTooltip,
	holdTooltip,
	isRichTooltip,
	releaseTooltip,
} from './tooltip-service.js';
const EDGE_MARGIN = 12;
const GAP = 10;
/*
 * The slide's length. The glide and the text swap both run on --duration-base
 * (0.3s); a timer shorter than that clock drops the class mid-glide, and the
 * shell jumps the rest of the way.
 */
const SLIDE_MS = 300;
const SIDES = new Set([
	'top',
	'bottom',
	'left',
	'right',
]);
/*
 * Default request is always top-center (tooltip centers on its target). The
 * engine flips, then searches the orthogonal axis when both vertical sides
 * overflow (`fallbackAxis`). CSS keys data-placement off the resolved SIDE only.
 *
 * An explicit `side` is a request to STAY on that side. Flip stays on — a
 * tooltip pinned off-screen is worse than a flipped one, and the flip only
 * fires when the request genuinely does not fit. The orthogonal search is what
 * gets dropped: it is the step that quietly turns a `left` request into `top`,
 * which is the drift an enforced side exists to remove.
 */
export function placeTooltip(targetRect, floating, viewSize, side) {
	const forced = SIDES.has(side);
	const placed = computeAnchor(targetRect, floating, {
		placement: `${forced ? side : 'top'}-center`,
		offset: GAP,
		padding: EDGE_MARGIN,
		fallbackAxis: !forced,
		viewportWidth: viewSize?.width,
		viewportHeight: viewSize?.height,
	});
	return {
		placement: placed.placement.split('-')[0],
		x: placed.left,
		y: placed.top,
	};
}
export class UITooltip extends WebComponent {
	static url = import.meta.url;
	static styles = {
		popoverMotion: '../dom/popover-motion.css',
		tipArrow: './tip-arrow.css',
		tooltip: './tooltip.css',
	};
	static state = {
		placement: 'top',
		sliding: false,
		text: '',
		/*
		 * Rich mode: the content was a template or an element. The shell
		 * becomes an interactive card and richContent holds the one row the
		 * body list mounts.
		 */
		rich: false,
		richContent: [],
		x: 0,
		y: 0,
		// The follow arrow (tooltipArrow=) and its centre along the edge facing the anchor, in px.
		arrow: false,
		arrowOffset: 0,
	};
	shellW = 0;
	shellH = 0;
	// The pointer the arrow points at; null points it at the anchor's centre.
	arrowX = null;
	arrowY = 0;
	isOpen = false;
	slideToken = 0;
	// Bumped by every show and hide, so a rich show waiting on its frame drops out.
	richToken = 0;
	/*
	 * Escape dismisses a showing tooltip without moving the pointer (APG
	 * tooltip pattern, WCAG 1.4.13). Text and a rich card share this one
	 * check. The field isOpen is the popover bookkeeping; a method of that
	 * name would be shadowed by it.
	 */
	/**
	 * Whether the tooltip is the open layer. Text and rich answer the same way.
	 * @returns {boolean} Whether the popover is showing.
	 */
	layerOpen() {
		return this.isOpen === true;
	}
	/**
	 * Escape, and any other dismiss that goes through the stack. The stack
	 * passes the reason. Hiding clears the pending show and the rich grace.
	 * @returns {void}
	 */
	dismissLayer() {
		hideTooltip();
	}
	syncTooltipLayer() {
		if (this.layerOpen()) {
			openLayer(this, {
				close: 'dismissLayer',
				isOpen: 'layerOpen',
			});
			return;
		}
		closeLayer(this);
	}
	handleBeforeToggle(toggleEvent) {
		this.isOpen = toggleEvent.newState === 'open';
		this.syncTooltipLayer();
	}
	handleToggle(toggleEvent) {
		this.emit(toggleEvent.newState === 'open' ? 'tooltip:show' : 'tooltip:hide', {
			text: this.state.text,
			rich: this.state.rich === true,
		});
	}
	handleShellEnter() {
		if (this.state.rich === true) {
			holdTooltip();
		}
	}
	handleShellLeave() {
		if (this.state.rich === true) {
			releaseTooltip();
		}
	}
	onDisconnect() {
		this.isOpen = false;
		closeLayer(this);
	}
	/**
	 * The rich body's one row: the content itself. The list turns a
	 * this.partial template, an html template or an element into the row.
	 * @param {object} content - Rich tooltip content.
	 * @returns {object} The same content.
	 */
	richRow(content) {
		return content;
	}
	/**
	 * A template keys by where it was written, so a host's patch pass that
	 * mints a new template object updates the open card in place. An element
	 * keys by identity.
	 * @param {object} content - Rich tooltip content.
	 * @returns {*} Row key.
	 */
	richKey(content) {
		return content?.strings ?? content;
	}
	/*
	 * The layout box, not getBoundingClientRect: the shell opens from a scaled,
	 * turned start (0.86), and that smaller transformed rect let a wide tooltip
	 * be placed past the viewport edge by the difference.
	 */
	measure() {
		const shell = this.refs.shell;
		this.shellW = shell.offsetWidth;
		this.shellH = shell.offsetHeight;
	}
	/**
	 * Shows content beside a target rect. Text paints and places at once. A
	 * rich value mounts through the body list, so it is placed a frame later,
	 * hidden until then.
	 * @param {object} [request] - Show request.
	 * @param {string|object} request.content - Text, or rich content.
	 * @param {string} [request.side] - Forced side, or '' for automatic.
	 * @param {object} request.targetRect - Anchor rect.
	 * @param {boolean} [request.arrow] - Draw the pyramid toward the anchor.
	 * @param {object} [request.pointer] - Pointer the pyramid follows.
	 * @param {boolean} [request.verbatim] - Show text as written.
	 * @returns {Promise<void>} Settles once the tooltip is placed.
	 */
	async show({
		content,
		side,
		targetRect,
		arrow,
		pointer,
		verbatim,
	} = {}) {
		if (!content || !targetRect || !this.refs.shell) {
			return;
		}
		/*
		 * Verbatim type changes the label's size. It has to be on the shell
		 * before measure(), or the first show centres the uppercase box and
		 * the real text lands off that point. A rich card has its own type
		 * and clears the flag. A state spot would paint after this measure.
		 */
		this.refs.shell.toggleAttribute('data-verbatim', verbatim === true && !isRichTooltip(content));
		this.armArrow(arrow === true, pointer);
		if (isRichTooltip(content)) {
			await this.showRich(content, side, targetRect);
			return;
		}
		this.showText(String(content), side, targetRect);
	}
	async showRich(content, side, targetRect) {
		const shell = this.refs.shell;
		const token = ++this.richToken;
		if (this.state.sliding !== false) {
			this.state.sliding = false;
		}
		if (this.state.text !== '') {
			this.state.text = '';
		}
		this.refs.tip_text.textContent = '';
		this.state.rich = true;
		this.state.richContent = [content];
		shell.toggleAttribute('data-placing', true);
		if (this.isOpen) {
			this.syncTooltipLayer();
		} else {
			this.showSurfacePopover(shell);
		}
		// The row mounts in the state flush; one frame later it has a size.
		await this.nextFrame();
		if (token !== this.richToken) {
			return;
		}
		this.measure();
		this.place(targetRect, side);
		shell.toggleAttribute('data-placing', false);
	}
	leaveRich() {
		this.richToken += 1;
		this.refs.shell?.toggleAttribute('data-placing', false);
		if (this.state.rich !== false) {
			this.state.rich = false;
		}
		if (this.state.richContent.length > 0) {
			this.state.richContent = [];
		}
	}
	place(targetRect, side) {
		const {
			placement, x, y,
		} = placeTooltip(targetRect, {
			width: this.shellW,
			height: this.shellH,
		}, undefined, side);
		if (this.state.placement !== placement) {
			this.state.placement = placement;
		}
		if (this.state.x !== x) {
			this.state.x = x;
		}
		if (this.state.y !== y) {
			this.state.y = y;
		}
		this.placeArrow(targetRect);
	}
	// Placed: the tip points at the last pointer point, else at the anchor's centre.
	placeArrow(targetRect) {
		if (this.arrowX === null) {
			this.pointArrow(targetRect.left + (targetRect.width / 2), targetRect.top + (targetRect.height / 2));
			return;
		}
		this.pointArrow(this.arrowX, this.arrowY);
	}
	/*
	 * The follow arrow. A show request turns it on or off and hands over the
	 * last pointer point over the anchor; without one the tip points at the
	 * anchor's centre.
	 */
	armArrow(arrow, pointer) {
		if (this.state.arrow !== arrow) {
			this.state.arrow = arrow;
		}
		this.arrowX = pointer ? pointer.clientX : null;
		this.arrowY = pointer ? pointer.clientY : 0;
	}
	// Text tooltips only: a rich card scrolls inside its own box, which would clip the tip.
	arrowShown() {
		return this.state.arrow === true && this.state.rich !== true;
	}
	// The tip's centre along the edge that faces the anchor, kept off the corners.
	arrowOffsetFor(clientX, clientY) {
		return tipOffset(this.state.placement, {
			x: this.state.x,
			y: this.state.y,
			width: this.shellW,
			height: this.shellH,
		}, clientX, clientY);
	}
	pointArrow(clientX, clientY) {
		if (!this.arrowShown()) {
			return;
		}
		const offset = Math.round(this.arrowOffsetFor(clientX, clientY));
		if (this.state.arrowOffset !== offset) {
			this.state.arrowOffset = offset;
		}
	}
	/**
	 * The pointer moved over the anchor: the tip follows it along the edge. The
	 * service calls this for the active target only.
	 * @param {number} clientX - Pointer x in the viewport.
	 * @param {number} clientY - Pointer y in the viewport.
	 * @returns {void}
	 */
	followPointer(clientX, clientY) {
		this.arrowX = clientX;
		this.arrowY = clientY;
		if (this.isOpen) {
			this.pointArrow(clientX, clientY);
		}
	}
	showText(text, side, targetRect) {
		const shell = this.refs.shell;
		const wasOpen = this.isOpen;
		const wasRich = this.state.rich === true;
		// A slide carries one text tooltip to the next; a card turning into text is placed afresh.
		const textChanged = wasOpen && !wasRich && this.state.text !== text;
		this.leaveRich();
		if (this.state.sliding !== textChanged) {
			this.state.sliding = textChanged;
		}
		if (this.state.text !== text) {
			this.state.text = text;
		}
		if (!wasOpen) {
			this.showSurfacePopover(shell);
		}
		/*
		 * Write the text imperatively rather than relying on the `state.text`
		 * spot, which paints on an async patch pass. `measure()` must read the
		 * shell with the real text on the very FIRST show — otherwise it measures
		 * an empty shell and mis-centres (the first-hover-off / second-hover-right
		 * bug). `state.text` is still set above for change detection + the emit.
		 */
		this.refs.tip_text.textContent = text;
		if (wasRich) {
			this.placeAfterRich(targetRect, side);
			return;
		}
		this.measure();
		this.place(targetRect, side);
		if (textChanged) {
			const token = ++this.slideToken;
			this.setTimeout(() => {
				this.onSlideEnd(token);
			}, SLIDE_MS);
		}
	}
	/*
	 * The card's body and data-rich leave on the state flush. Measured before
	 * it, the shell still has the card's size, so the text was placed where the
	 * card's top edge had been. Hidden through data-placing, the shell is
	 * measured and placed a frame later, as showRich does. Any later show or
	 * hide bumps richToken and drops this placement.
	 */
	async placeAfterRich(targetRect, side) {
		const shell = this.refs.shell;
		const token = this.richToken;
		shell.toggleAttribute('data-placing', true);
		await this.nextFrame();
		if (token !== this.richToken) {
			return;
		}
		this.measure();
		this.place(targetRect, side);
		shell.toggleAttribute('data-placing', false);
	}
	/*
	 * Slide settle — token-guarded so a newer show() supersedes a stale timer.
	 * Named method with a thin timer forward (deferred host callbacks lose
	 * `this`; the logic lives here, not in the arrow).
	 */
	onSlideEnd(token) {
		if (this.slideToken === token && this.state.sliding !== false) {
			this.state.sliding = false;
		}
	}
	hide() {
		const shell = this.refs.shell;
		this.richToken += 1;
		if (!this.isOpen || !shell) {
			return;
		}
		this.slideToken++;
		if (this.state.sliding !== false) {
			this.state.sliding = false;
		}
		this.isOpen = false;
		this.syncTooltipLayer();
		this.hideSurfacePopover(shell);
	}
	render() {
		this.html`
			<div #shell
				class=${classList('tooltip-shell', 'popover-motion', () => {
					return this.state.sliding && 'is-sliding';
				})}
				popover="manual"
				data-placement=${this.state.placement}
				?data-rich=${this.state.rich}
				?data-arrow=${this.arrowShown}
				style=${() => {
					return `translate:${this.state.x}px ${this.state.y}px;--tip-arrow-offset:${this.state.arrowOffset}px;`;
				}}
				@beforetoggle=${this.handleBeforeToggle}
				@toggle=${this.handleToggle}
				@pointerenter=${this.handleShellEnter}
				@pointerleave=${this.handleShellLeave}>
				<span class="tooltip-text" #tip_text></span>
				<div class="tooltip-body" ?hidden=${!this.state.rich}>
					${this.list('richContent', this.richRow, this.richKey)}
				</div>
				<span class="tip-arrow" aria-hidden="true"></span>
			</div>
		`;
	}
}
customElements.define('ui-tooltip', UITooltip);
