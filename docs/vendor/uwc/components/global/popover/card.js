/*
	DESCRIPTION: The compact card a ui-dialog shows beside its anchor: an
	optional icon and the heading on one row, the description, then the body,
	all scrolling in one ui-scroll-area under the card's own round, with no
	window bar. ui-popover is this card, and a confirm prompt at its anchor
	(ConfirmBase) shows the same one. The body is the part the host hands in,
	then its content slot. A card taller than the room on both sides of its anchor
	takes the roomier side and caps its scroll area there (capToRoom), so the
	body scrolls inside the viewport instead of running past its edge.
	The look is the sheet beside this file, card.css. Its card rules hold for a
	card at its anchor (data-placement anchor), so a host that shows another
	card elsewhere keeps that card's own look there.
	── USAGE ────────────────────────────────────────────────────────────
	  static styles = { popoverCard: '../popover/card.css' };
	  cardParts() { return popoverCard(this); }
	  anchorSide(anchorBox, side) { return capToRoom(this, anchorBox, side); }
	  arrowInset() { return CARD_ARROW_INSET; }
	─────────────────────────────────────────────────────────────────────
	Author: Thomas Marchi
	Date: 2026-11-18
*/
import 'uwc/icon/index.js';
import 'uwc/scroll-area/index.js';
import { roomOn } from 'uwc';
// The side across the anchor from a side above or below it.
const OPPOSITE_SIDES = {
	top: 'bottom',
	bottom: 'top',
};
// The least room a capped card keeps for its body, in px, so a very short viewport still shows a scrollable strip.
const MIN_ROOM = 120;
// The card grows out of its anchor and shrinks back on a tighter spring than a window's, in ms.
export const CARD_OPEN_MS = 300;
export const CARD_CLOSE_MS = 200;
// The room the compact arrow keeps from each corner of its edge, in px: the card's small round and half the arrow's diagonal.
export const CARD_ARROW_INSET = 14;
/**
 * The card's parts as one root (ui-dialog's lazy parts): the heading row, the
 * description and the body in one scroll area. The dialog's arrow stands
 * beside the card.
 * @param {object} host - The ui-dialog that shows the card.
 * @param {*} [body] - The host's own part before the content slot: a method of the host, an element or ''.
 * @returns {HTMLElement|string} The parts, or '' while a lazy card has none.
 */
export function popoverCard(host, body = '') {
	if (!host.cardBuilt()) {
		return '';
	}
	return host.htmlElement`
		<div class="modal-built" #built>
			<ui-scroll-area class="popover-scroll" #scroll .state.maxHeight=${'min(60dvh, 24rem, var(--popover-room, 100dvh))'} .state.padding=${'var(--space-3)'}>
				<div class="popover-content" data-direction="column" data-gap="2xs">
					<div class="popover-title" data-direction="row" data-align="center" data-gap="xs" data-rise="head" ?hidden=${!host.state.heading && !host.state.icon}>
						<ui-icon ?hidden=${!host.state.icon} .state.name=${host.state.icon} .state.size=${'sm'}></ui-icon>
						<div class="popover-heading" ?hidden=${!host.state.heading}>${host.state.heading}</div>
					</div>
					<p class="popover-description" id="popover-description" data-rise="head" ?hidden=${!host.state.description}>${host.state.description}</p>
					<div class="popover-body" data-rise="body">${body}<slot #content></slot></div>
				</div>
			</ui-scroll-area>
		</div>
	`;
}
/**
 * The side a card above or below its anchor opens on, sized to fit. It is
 * measured at its natural height first. One that fits its side or the
 * opposite keeps the request, and the placement flips it. One taller than the
 * room on both takes the roomier side and caps its scroll area there
 * (--popover-room). A card beside its anchor keeps its side.
 * @param {object} host - The ui-dialog that shows the card.
 * @param {DOMRect} anchorBox - The anchor's box.
 * @param {string} side - The side asked for: top, bottom, left or right.
 * @returns {string} The side to place the card on.
 */
export function capToRoom(host, anchorBox, side) {
	const panel = host.refs.panel;
	panel.style.removeProperty('--popover-room');
	const opposite = OPPOSITE_SIDES[side];
	if (!opposite) {
		return side;
	}
	const offset = host.anchorGap();
	const height = panel.offsetHeight;
	const room = roomOn(side, anchorBox, {
		offset,
	});
	const oppositeRoom = roomOn(opposite, anchorBox, {
		offset,
	});
	if (height <= room || height <= oppositeRoom) {
		return side;
	}
	// The card's own frame around the scroll area stays; only the scroll area gives way.
	const chrome = height - (host.refs.scroll?.offsetHeight ?? height);
	const cap = Math.max(MIN_ROOM, Math.max(room, oppositeRoom) - chrome);
	panel.style.setProperty('--popover-room', `${cap}px`);
	return oppositeRoom > room ? opposite : side;
}
