/**
 * <i0-component name="panel" tag="ui-panel" version="1.11.6">
 *
 * NAME: panel
 * TAG: ui-panel
 * VERSION: 1.11.6
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * Titled dashboard panel. A section named by its heading, framed
 * (enclosed) or frameless (open). The header is the window's own title
 * bar in its compact size, carrying an optional lead icon, a heading
 * and an optional subheading, joined inline by a text or icon separator
 * or stacked on two lines. The body is a default slot.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-panel .state.heading=${'Wallet'} .state.subheading=${'Address'}>
 *     <p>Body content goes in the default slot.</p>
 *   </ui-panel>
 *   <ui-panel .state.heading=${'Settings'} .state.subheading=${'Profile'} .state.stacked=${true}></ui-panel>
 *   <ui-panel .state.heading=${'Activity'} .state.variant=${'open'}></ui-panel>
 *   <ui-panel .state.heading=${'Agents'} .state.icon=${'bot'}></ui-panel>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UIPanel } from './index.js';
 *   const host = new UIPanel({ heading: 'Wallet' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * panel:toggle { collapsed }
 * panel:close
 * panel:maximize { maximized }
 * panel:action { value:string, item:object, index:number }
 * panel:grab { clientX:number, clientY:number, pointerId:number, keyboard }
 * panel:move-key { key:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-surface
 * ui-surface-edge
 * ui-card
 * ui-window-title-bar
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/menu/index.js';
import 'uwc/skeleton/index.js';
import 'uwc/surface/index.js';
import 'uwc/window-title-bar/index.js';
import {
	classList, componentPartial, createPointerDrag, focusPanel, OverlayController, syncSlotPresence, WebComponent,
} from 'uwc';
import { originIsInteractive } from 'uwc/core/behaviors/grabPan.js';
import { relayBoardKey } from 'uwc/core/board/relayKey.js';
import { isEmpty } from 'uwc/core/utilities.js';
/*
	ui-panel — a titled dashboard / pulldown panel. The root is a <section> named
	by its heading. The header is the window's own bar (ui-window-title-bar), in
	its compact size: a heading and an optional subheading in its heading slot,
	joined on one line by a text or icon separator, or stacked on two lines; the
	bar draws maximize, close and the move handle. The body is a default <slot>, so direct use is just
	`<ui-panel>…content…</ui-panel>`. A subclass can still paint content ahead of
	the slot by overriding renderBody(): a bare method spot, so it returns
	`this.htmlElement\`…\`` (one root Element — a content spot does NOT mount bare
	componentHTML`` / ComponentHTMLTemplate, which would JSON-stringify). Nested lists go through
	${this.list(...)} inside that element, never ^html.
*/
/*
 * The composed ui-surface per variant. enclosed is one framed object.
 * open has no frame, so the body sits on the page.
 */
const VARIANT_SURFACES = {
	enclosed: {
		tone: 'panel',
		padding: 'none',
		radius: 'md',
		border: true,
		elevation: '0',
	},
	open: {
		tone: 'transparent',
		padding: 'none',
		radius: 'none',
		border: false,
		elevation: '0',
	},
};
// The keys a grabbed panel answers, relayed from its handle to the container that moves it.
const MOVE_KEYS = new Set([
	'ArrowUp',
	'ArrowDown',
	'ArrowLeft',
	'ArrowRight',
	'Home',
	'End',
]);
export class UIPanel extends WebComponent {
	static url = import.meta.url;
	static styles = {
		panelBase: './index.css',
	};
	/*
	 * Per-theme RULE overrides for panels live in `./themes/{id}.css` and are
	 * adopted into the shadow root by theme (core/environment/themeStyles.js) —
	 * the document-level theme sheet only carries tokens, which can't reach a
	 * shadow root. Every Panel subclass inherits this layer via the chain walk.
	 */
	static themes = [
		'midnight', 'dark', 'hypr',
	];
	static state = {
		// Reactive class set: subclasses seed it with their own identifier
		// (e.g. `new Set(['help-panel'])`) and runtime code adds/removes
		// modifier tokens via `.add(...)` / `.delete(...)`. Framework's
		// class-list spot diffs tokens onto the <section> element.
		classes: new Set(),
		// The header: a heading, an optional subheading, and what joins them.
		heading: '',
		// aria-level of the heading. The heading names the section.
		headingLevel: 2,
		// A ui-icon name drawn before the heading. Empty draws none.
		icon: '',
		subheading: '',
		// Text between the heading and the subheading on one line.
		separator: '//',
		// A lucide icon name; when set it replaces the text separator.
		separatorIcon: '',
		// Put the heading and the subheading on separate lines (no separator).
		stacked: false,
		// A sentence under the titles, on its own line in the muted body tracking.
		description: '',
		// The status spot that leads the header's end: a dot when opted in, or an
		// icon in its place. statusIcon wins over the dot.
		showDot: false,
		statusIcon: '',
		// Tone of that marker. Empty leaves the marker's own colour.
		status: '',
		// Name of the marker. Empty leaves it decorative.
		statusLabel: '',
		// 'enclosed' (framed) or 'open' (no frame). Mirrored to host data-variant.
		variant: 'enclosed',
		// Tone of the enclosed outline. Open has no border, so it does not paint.
		outlineStatus: '',
		// Tone of the bar along the top of the surface. Empty paints none.
		edge: '',
		// The flowing border on the surface: hover, always or auto, and beam. auto rings on hover when
		// the theme asks for it (hypr does). Empty draws none, and an open panel never draws it.
		flowBorder: 'auto',
		// The enclosed border takes the theme's hover colour while the pointer is over the panel or focus is inside it.
		// An open panel has no border to light.
		hoverBorder: false,
		// Show the header toggle. collapsed folds the body and footer away.
		toggleable: false,
		// Two-way: the toggle writes it; a caller may write it too. Mirrored to host data-collapsed.
		collapsed: false,
		// Lucide icon in the toggle; it turns while collapsed.
		toggleIcon: 'chevron-down',
		// Icon actions in the header: { value, label, icon, disabled? }. A narrow
		// header folds them into an overflow menu. Each emits panel:action.
		actionItems: [],
		// Accessible name of that overflow menu's trigger.
		moreActionsLabel: 'More actions',
		// Show the maximize button.
		maximizable: false,
		// Two-way: the button and Escape write it; a caller may write it too.
		// True lifts the panel into the top layer over the page.
		maximized: false,
		// Show the header close button, which emits panel:close.
		closable: false,
		// The user moves the panel by its title bar: a press anywhere on it but its controls, or the keys on its Move panel
		// button. The panel only asks: the container that moves it (ui-dashboard) answers panel:grab and panel:move-key.
		movable: false,
		// A grip before the heading, and the only handle: the title bar stays still. It moves the panel without movable too.
		dragHandle: false,
		// The name of the Move panel button and of the grip, and the grip's tooltip.
		dragHandleLabel: 'Move panel',
		// Swap the body for a skeleton.
		loading: false,
		// Child-state for the composed <ui-surface>. syncVariant writes it.
		surfaceState: {
			...VARIANT_SURFACES.enclosed,
			edge: '',
			flowBorder: 'auto',
			hoverBorder: false,
		},
	};
	onConnect() {
		this.observe('variant', this.syncVariant);
		this.observe('edge', this.syncVariant);
		this.observe('flowBorder', this.syncVariant);
		this.observe('hoverBorder', this.syncVariant);
		this.observe('collapsed', this.syncCollapsed);
		this.observe('maximized', this.syncMaximized);
		this.observe([
			'movable',
			'dragHandle',
		], this.syncMovePress, {
			immediate: true,
		});
		this.syncVariant();
		this.syncCollapsed();
	}
	// The surface ref exists from the first render, so a panel that connects maximized lifts here.
	onMount() {
		this.syncMaximized();
	}
	// A panel removed while maximized must not leave the trap, the Escape layer or the scroll lock behind.
	onDisconnect() {
		this.dropMorph(this.morphAnim);
		this.overlayCtl?.disconnect();
		this.leaveTopLayer();
		// The press was filed in gestureUnsubs, which the disconnect has torn down.
		this.movePress = null;
	}
	// A copy of the table entry, so a write through the state proxy stays on this panel.
	syncVariant() {
		const variant = this.state.variant === 'open' ? 'open' : 'enclosed';
		this.dataset.variant = variant;
		// Open has no frame to ring, and a ring would cross its floating header.
		this.state.surfaceState = {
			...VARIANT_SURFACES[variant],
			edge: this.state.edge,
			flowBorder: variant === 'open' ? '' : this.state.flowBorder,
			hoverBorder: this.state.hoverBorder === true,
		};
	}
	// The host attribute lets a slotted toggle icon or a theme follow the state.
	syncCollapsed() {
		this.toggleAttribute('data-collapsed', this.state.collapsed === true);
	}
	/**
	 * Flip collapsed and report it. A caller's own write to collapsed does not emit.
	 * @returns {void}
	 */
	toggle() {
		this.state.collapsed = !this.state.collapsed;
		this.emit('panel:toggle', {
			collapsed: this.state.collapsed,
		});
	}
	toggleLabel() {
		return this.state.collapsed ? 'Expand' : 'Collapse';
	}
	contentFolded() {
		return this.state.collapsed === true && this.state.maximized !== true;
	}
	contentOpen() {
		return !this.contentFolded();
	}
	// The bar's maximize asks; toggleMaximized writes maximized and emits panel:maximize. The bar's event stays inside.
	handleMaximizeToggle(domEvent) {
		domEvent.stopPropagation();
		this.toggleMaximized();
	}
	/**
	 * Flip maximized and report it. A caller's own write to maximized does not emit.
	 * @returns {void}
	 */
	toggleMaximized() {
		this.state.maximized = !this.state.maximized;
		this.emit('panel:maximize', {
			maximized: this.state.maximized,
		});
	}
	/**
	 * Leave the maximized view. The layer stack calls this on Escape.
	 * @returns {void}
	 */
	restore() {
		if (this.state.maximized !== true) {
			return;
		}
		this.toggleMaximized();
	}
	/*
	 * maximized is the asked-for state; host data-maximized marks a surface
	 * that is up in the top layer. The core box morph moves the surface between
	 * its place in the page and the viewport, on the one morph handle, so a
	 * newer toggle cancels the morph in flight. A document view transition
	 * cannot: it ignores a view-transition-name inside a shadow root. The lift
	 * goes up first and grows; the restore shrinks into the panel's place while
	 * still in the top layer, and leaves it once that lands. A maximize during
	 * that shrink turns it around from where it is.
	 */
	syncMaximized() {
		const surface = this.refs.surface;
		const lifting = this.state.maximized === true;
		if (!surface || (lifting === this.hasAttribute('data-maximized') && !this.morphAnim)) {
			return;
		}
		if (lifting) {
			this.morphBetweenBoxes(surface, 'applyMaximized');
			return;
		}
		this.morphBetweenBoxes(surface, 'applyMaximized', this.getBoundingClientRect());
	}
	// Reads maximized again when it runs: a restore lands after its morph, and a toggle in between must win.
	applyMaximized() {
		const surface = this.refs.surface;
		const lifting = this.state.maximized === true;
		if (!surface || lifting === this.hasAttribute('data-maximized')) {
			return;
		}
		if (!lifting) {
			this.ensureOverlay().hide(true);
			this.leaveTopLayer();
			return;
		}
		// The host keeps its block size in the page while the surface is out of it.
		this.style.setProperty('--panel-flow-size', `${this.getBoundingClientRect().height}px`);
		// A [popover] that is not showing is display:none, so the attribute arrives with the show.
		surface.setAttribute('popover', 'manual');
		this.toggleAttribute('data-maximized', true);
		this.showSurfacePopover(surface);
		this.ensureOverlay().show();
	}
	// Back in the page: out of the top layer, popover attribute gone, pin released.
	leaveTopLayer() {
		const surface = this.refs.surface;
		this.hideSurfacePopover(surface);
		surface?.removeAttribute('popover');
		this.toggleAttribute('data-maximized', false);
		this.style.removeProperty('--panel-flow-size');
	}
	// Focus trap, Escape through the layer stack, and the scroll lock, shared with ui-drawer.
	ensureOverlay() {
		this.overlayCtl ??= new OverlayController(this, {
			panel: this.overlayPanel,
			closeMethod: 'restore',
			trap: true,
			escape: true,
			scrollLock: true,
			isOpen: 'overlayIsOpen',
		});
		return this.overlayCtl;
	}
	overlayPanel() {
		return this.refs.surface;
	}
	overlayIsOpen() {
		return this.state.maximized === true;
	}
	// The bar's close: panel:close is the one event, and the host decides what closing means.
	handleCloseClick(domEvent) {
		domEvent.stopPropagation();
		this.emit('panel:close', {});
	}
	hideActionItems() {
		return isEmpty(this.state.actionItems);
	}
	actionKey(item) {
		return item.value;
	}
	// One ui-icon-button per item, the header's xs face with an sm glyph, as the maximize button; its tooltip names it.
	actionRow(item) {
		return componentPartial`<ui-icon-button class="panel-action" .state.icon=${item.icon} .state.size=${'xs'} .state.iconSize=${'sm'} .state.tooltip=${item.label} .state.disabled=${item.disabled === true} @icon-button:click=${this.handleActionClick}></ui-icon-button>`;
	}
	// A partial row's handler receives that row's item.
	handleActionClick(domEvent, item) {
		this.emitAction(String(item.value));
	}
	// menu:select stops here: panel:action is the one event for both faces.
	handleActionSelect(domEvent) {
		domEvent.stopPropagation();
		this.emitAction(String(domEvent.detail?.data?.value ?? ''));
	}
	emitAction(value) {
		const items = this.state.actionItems;
		const count = items.length;
		for (let index = 0; index < count; index += 1) {
			const item = items[index];
			if (String(item.value) === value) {
				this.emit('panel:action', {
					value: item.value,
					item,
					index,
				});
				return;
			}
		}
	}
	renderBody() {
		return '';
	}
	renderLoading() {
		return this.state.loading ? this.htmlElement`<div class="panel-loading"><ui-skeleton .state.lines=${3}></ui-skeleton></div>` : '';
	}
	onRendered() {
		this.syncSlots();
	}
	/*
	 * Each slot wrapper shows only when light DOM is slotted, so a subclass
	 * painting through renderBody() never gains an empty padded band, and an
	 * empty actions or footer slot adds no chrome.
	 */
	syncSlots() {
		syncSlotPresence(this, this.refs.body, this.refs.body_wrap, 'data-has-body');
		syncSlotPresence(this, this.refs.actions, this.refs.actions_wrap, 'data-has-actions');
		syncSlotPresence(this, this.refs.footer, this.refs.footer_wrap, 'data-has-footer');
	}
	// Colour does not name the marker. statusLabel does, and an empty label leaves it decorative.
	statusRole() {
		return this.state.statusLabel === '' ? null : 'img';
	}
	/*
	 * The dot, or the dot as an icon. data-tone is the status tone; an empty
	 * status drops it, so the marker keeps its own colour.
	 */
	renderStatus() {
		if (this.state.statusIcon) {
			return this.htmlElement`<ui-icon class="panel-header-status-icon" data-tone=${this.state.status} role=${this.statusRole} aria-label=${this.state.statusLabel} tooltip=${this.state.statusLabel} .state.name=${this.state.statusIcon} .state.size=${'sm'}></ui-icon>`;
		}
		return this.state.showDot ? this.htmlElement`<div class="panel-header-dot" data-tone=${this.state.status} role=${this.statusRole} aria-label=${this.state.statusLabel} tooltip=${this.state.statusLabel}></div>` : '';
	}
	/*
	 * The optional controls are created the first time their setting turns on,
	 * so a plain panel builds none of them; the framework keeps each one, out of
	 * the DOM, if the setting turns off again. Each needs its own literal,
	 * because htmlElement caches one element per call site. Maximized takes the
	 * toggle and the grip out the same way. The bar builds maximize, close and
	 * the move handle the same way.
	 */
	// Decorative, like the status icon: the heading names the section.
	renderIcon() {
		return this.state.icon ? this.htmlElement`<ui-icon class="panel-header-icon" part="icon" .state.name=${this.state.icon} .state.size=${'sm'}></ui-icon>` : '';
	}
	renderSeparatorIcon() {
		return this.state.separatorIcon ? this.htmlElement`<ui-icon .state.name=${this.state.separatorIcon} .state.size=${'xs'}></ui-icon>` : '';
	}
	/*
	 * The title parts are in the DOM only while they have words. The heading's id
	 * is named by the section's aria-labelledby, which regionAria drops with the
	 * heading; a stacked or one-part title has no separator to join.
	 */
	renderHeading() {
		if (!this.state.heading) {
			return '';
		}
		return this.htmlElement`<span
			class="panel-header-heading"
			part="title"
			id="panel-heading"
			role="heading"
			aria-level=${this.state.headingLevel}>${this.state.heading}</span>`;
	}
	renderSeparator() {
		if (this.hideSeparator()) {
			return '';
		}
		return this.htmlElement`<span class="panel-header-separator" aria-hidden="true">
			${this.renderSeparatorText}
			${this.renderSeparatorIcon}
		</span>`;
	}
	// The separator's character stands down for an icon.
	renderSeparatorText() {
		if (this.state.separatorIcon) {
			return '';
		}
		return this.htmlElement`<span>${this.state.separator}</span>`;
	}
	renderSubheading() {
		if (!this.state.subheading) {
			return '';
		}
		return this.htmlElement`<span class="panel-header-subheading" part="subheading">${this.state.subheading}</span>`;
	}
	renderDescription() {
		if (!this.state.description) {
			return '';
		}
		return this.htmlElement`<span class="panel-header-description" part="description">${this.state.description}</span>`;
	}
	// The inline icon actions; the narrow query swaps the overflow menu in for them.
	renderActionList() {
		if (this.hideActionItems()) {
			return '';
		}
		return this.htmlElement`<span class="panel-action-list">${this.list('actionItems', this.actionRow, this.actionKey)}</span>`;
	}
	// The narrow query swaps this menu in for the inline icons.
	renderActionMenu() {
		if (this.hideActionItems()) {
			return '';
		}
		return this.htmlElement`
			<ui-menu
				class="panel-action-menu"
				.state.icon=${'ellipsis'}
				.state.text=${this.state.moreActionsLabel}
				.state.size=${'xs'}
				.state.align=${'end'}
				.state.items=${this.state.actionItems}
				@menu:select=${this.handleActionSelect}></ui-menu>`;
	}
	// The maximized view always shows the content, so the toggle is out of the DOM. A press writes collapsed, never maximized. It rides the bar's default slot, inside maximize and close.
	renderToggle() {
		if (this.state.toggleable !== true || this.state.maximized === true) {
			return '';
		}
		return this.htmlElement`
			<button
				class="panel-toggle is-icon-only"
				type="button"
				part="toggle"
				data-variant="icon"
				data-tone="neutral"
				data-size="xs"
				aria-controls="panel-content"
				aria-expanded=${this.state.collapsed ? 'false' : 'true'}
				aria-label=${this.toggleLabel}
				tooltip=${this.toggleLabel}
				@click=${this.toggle}>
				<slot name="toggle"><ui-icon class="panel-toggle-icon" .state.name=${this.state.toggleIcon} .state.size=${'sm'}></ui-icon></slot>
			</button>`;
	}
	/*
	 * The grip leads the heading, outside the header slot, so a panel that
	 * brings its own header keeps it. Maximized, the panel is over the page and
	 * has nowhere to move, so the grip is out of the DOM. A press asks the
	 * container to grab the panel and never writes dragHandle or maximized.
	 */
	hideGrip() {
		return this.state.dragHandle !== true || this.state.maximized === true;
	}
	renderGrip() {
		if (this.hideGrip()) {
			return '';
		}
		return this.htmlElement`
			<button
				class="panel-grip is-icon-only"
				type="button"
				part="grip"
				#grip
				data-variant="icon"
				data-tone="neutral"
				data-size="xs"
				data-drag-handle
				aria-label=${this.state.dragHandleLabel}
				tooltip=${this.state.dragHandleLabel}
				@click=${this.handleMoveClick}
				@keydown=${this.handleMoveKey}>
				<ui-icon .state.name=${'grip-vertical'} .state.size=${'sm'}></ui-icon>
			</button>`;
	}
	// The grip, or null while it is out of the DOM.
	gripBox() {
		return this.hideGrip() ? null : this.refs.grip ?? null;
	}
	// The whole title bar moves the panel: movable, and no grip.
	barMoves() {
		return this.state.movable === true && this.state.dragHandle !== true;
	}
	/*
	 * The bar is the handle while it moves the panel and the panel is in the
	 * page: it draws the move cursor and a visually hidden Move panel handle
	 * after its controls, and rings itself while that handle has the keys.
	 */
	barMovable() {
		return this.barMoves() && this.state.maximized !== true;
	}
	// The press that moves the panel, built the first time a handle turns on.
	syncMovePress() {
		if ((this.state.movable !== true && this.state.dragHandle !== true) || this.movePress) {
			return;
		}
		// pointerCapture false: the container that moves the panel captures the pointer once the press is a drag.
		this.movePress = createPointerDrag(this, {
			receiver: this,
			pointerCapture: false,
			enabled: this.acceptMovePress,
			onPress: this.claimMovePress,
			onStart: this.emitMoveGrab,
		});
		(this.gestureUnsubs ??= new Set()).add(this.movePress);
	}
	/**
	 * Whether a press may move the panel: on the grip when there is one,
	 * otherwise anywhere on the title bar but its controls, which keep their
	 * own presses. A maximized panel is over the page and stays put.
	 * @param {PointerEvent} domEvent - The pointerdown on the host.
	 * @returns {boolean} Whether the press is the panel's.
	 */
	acceptMovePress(domEvent) {
		if (this.state.maximized === true) {
			return false;
		}
		const path = domEvent.composedPath();
		if (this.state.dragHandle === true) {
			return path.includes(this.gripBox());
		}
		return this.barMoves() && path.includes(this.refs.header) && !originIsInteractive(domEvent);
	}
	/*
	 * The press is the panel's: no text selection and no press on what is
	 * under it. Claimed, it no longer focuses anything, so the control the
	 * keys use takes focus here and the keys work straight after a click.
	 * That focus is never shown, so a click does not outline the bar. Tab does.
	 */
	claimMovePress(session, domEvent) {
		domEvent.preventDefault();
		domEvent.stopPropagation();
		if (this.state.dragHandle === true) {
			focusPanel(this.gripBox());
			return;
		}
		this.refs.header.focusMoveHandle();
	}
	// Past the threshold the press is a drag, and a click never lifts the panel. The container lifts it from where the press began.
	emitMoveGrab(session) {
		this.emit('panel:grab', {
			clientX: session.originX,
			clientY: session.originY,
			pointerId: session.pointerId,
		});
	}
	// Space, Enter or an assistive press on a handle: the container grabs or drops the panel.
	emitKeyboardGrab() {
		if (this.state.maximized === true) {
			return;
		}
		this.emit('panel:grab', {
			keyboard: true,
		});
	}
	// The grip's own press. One with a pointer count is the pointer's, which the press above already answered.
	handleMoveClick(domEvent) {
		if (domEvent.detail !== 0) {
			return;
		}
		this.emitKeyboardGrab();
	}
	// The bar's move handle, pressed with no pointer count.
	handleBarGrab(domEvent) {
		domEvent.stopPropagation();
		this.emitKeyboardGrab();
	}
	// The arrows, Home and End aim a grabbed panel. A key the container does not claim keeps its default.
	relayMoveKey(domEvent, key) {
		if (!MOVE_KEYS.has(key) || this.state.maximized === true) {
			return;
		}
		relayBoardKey(this, domEvent, 'panel:move-key', {
			key,
		});
	}
	// The grip's own keys.
	handleMoveKey(domEvent) {
		this.relayMoveKey(domEvent, domEvent.key);
	}
	// The bar's handle reports its keys: a claim on panel:move-key claims the bar's relay, and with it the keydown.
	handleBarMoveKey(domEvent) {
		domEvent.stopPropagation();
		this.relayMoveKey(domEvent, domEvent.detail?.data?.key);
	}
	// A separator only joins two parts on one line.
	hideSeparator() {
		return this.state.stacked === true || !this.state.heading || !this.state.subheading;
	}
	/*
	 * The heading and the section share this shadow root, so the IDREF
	 * resolves. No heading leaves the section unnamed, which is not a
	 * landmark.
	 */
	regionAria() {
		return {
			labelledby: this.state.heading ? 'panel-heading' : null,
		};
	}
	/*
	 * The body stays a hidden attribute while loading (keep:slot): it wraps #body,
	 * whose slotchange sets data-has-body through syncSlots, and holds renderBody,
	 * which a subclass paints through, so loading covers content that keeps its place.
	 */
	render() {
		this.html`
			<ui-surface class="panel-surface" #surface .state=${this.state.surfaceState} data-tone=${this.state.outlineStatus}>
				<section class=${classList('panel-root', this.state.classes)} data-direction="column" aria=${this.regionAria}>
					<header class="panel-header-dock">
						<ui-window-title-bar
							class="panel-header"
							part="header"
							#header
							.state.style=${'clear'}
							.state.cap=${'none'}
							.state.size=${'sm'}
							.state.showMaximize=${this.state.maximizable === true}
							.state.maximized=${this.state.maximized === true}
							.state.showClose=${this.state.closable === true}
							.state.movable=${this.barMovable}
							.state.moveLabel=${this.state.dragHandleLabel}
							@window-title-bar:maximize=${this.handleMaximizeToggle}
							@window-title-bar:close=${this.handleCloseClick}
							@window-title-bar:move-key=${this.handleBarMoveKey}
							@window-title-bar:grab=${this.handleBarGrab}>
							<span slot="heading" class="panel-header-start" data-direction="row" data-align="center">${this.renderGrip}<slot name="header">
								<span class="panel-header-lead" data-direction="row" data-align="center" data-gap="sm">
									${this.renderIcon}
									<span class="panel-header-titles" ?data-stacked=${this.state.stacked === true} ?data-described=${Boolean(this.state.description)}>
										${this.renderHeading}
										${this.renderSeparator}
										${this.renderSubheading}
										${this.renderDescription}
									</span>
								</span>
							</slot></span>
							<span slot="end" class="panel-header-end" data-direction="row" data-align="center" data-gap="sm">
								${this.renderStatus}
								<span class="panel-header-actions" part="actions" data-direction="row" data-align="center" data-gap="xs" hidden #actions_wrap><slot name="actions" #actions @slotchange=${this.syncSlots}></slot></span>
								${this.renderActionList}
								${this.renderActionMenu}
							</span>
							${this.renderToggle}
						</ui-window-title-bar>
					</header>
					<div class="panel-content" id="panel-content" data-collapse ?data-open=${this.contentOpen} ?inert=${this.contentFolded}>
						<div class="panel-content-inner" data-collapse-inner>
							<div class="panel-body" part="body" data-direction="column" ?hidden=${this.state.loading}>${this.renderBody}<div class="panel-body-slot" hidden #body_wrap><slot #body @slotchange=${this.syncSlots}></slot></div></div>
							${this.renderLoading}
							<footer class="panel-footer" part="footer" hidden #footer_wrap><slot name="footer" #footer @slotchange=${this.syncSlots}></slot></footer>
						</div>
					</div>
				</section>
			</ui-surface>
		`;
	}
}
customElements.define('ui-panel', UIPanel);
