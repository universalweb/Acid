/**
 * <i0-component name="nav-trigger" tag="ui-nav-trigger" version="1.4.5">
 *
 * NAME: nav-trigger
 * TAG: ui-nav-trigger
 * VERSION: 1.4.5
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One top-level control in ui-nav-section. Real child CE so list()
 * routes state, ui-icon works via .state, and the row emits by name (no
 * closest() across the bar).
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 *   <ui-nav-trigger .state.label=${'File'}></ui-nav-trigger>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 *   import { UINavTrigger } from './index.js';
 *   const host = new UINavTrigger({ label: 'File' });
 *   document.body.append(host);
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * nav-trigger:select { id:string, index:number, href:string, hasPanel }
 * nav-trigger:hover { id:string, index:number, hasPanel }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import 'uwc/invert-arrow/index.js';
import { composeAria, pointerHovers, WebComponent } from 'uwc';
import { faceDisplay } from 'uwc/button/index.js';
import { FOCUS_IN_PLACE } from 'uwc/core/dom/focus.js';
import { tooltipName } from 'uwc/core/tooltips/tooltip-service.js';
import { itemHasPanel } from 'uwc/nav-section/nav-panel.js';
// An icon with no label, or display icon: the tooltip names it.
function itemIsIconTrigger(item) {
	return faceDisplay(item?.display, item?.icon, item?.label) === 'icon';
}
function itemShowsChevron(item) {
	if (item?.chevron === false || itemIsIconTrigger(item)) {
		return false;
	}
	return itemHasPanel(item);
}
export class UINavTrigger extends WebComponent {
	static url = import.meta.url;
	static styles = {
		'nav-trigger': './index.css',
	};
	static state = {
		// itemId — not `id` (forbidden Element prototype state key).
		itemId: '',
		get id() {
			return this.state.itemId;
		},
		set id(value) {
			this.state.itemId = value;
		},
		label: '',
		href: '',
		icon: '',
		// '' infers from icon and label. icon keeps a labelled item icon-only.
		display: '',
		tooltip: '',
		disabled: false,
		panel: undefined,
		chevron: undefined,
		links: [],
		// Columns of links. Presence (length > 0) is another itemHasPanel true path.
		groups: [],
		itemIndex: 0,
		expanded: false,
		tabStop: false,
		// The owner's glide pill draws the hover and the open fill, so the trigger paints neither.
		glideHover: false,
		// Optional stamp; hasPanel() recomputes from the shared policy.
		hasPanel: false,
		// The owner's panel element. It is outside this shadow root, so the control takes the element, not an id.
		panelTarget: null,
		aria: {},
	};
	onConnect() {
		super.onConnect?.();
		this.observe('panelTarget', this.syncPanelTarget);
	}
	onRendered() {
		this.syncPanelTarget();
	}
	/*
	 * The control names the owner's panel as its popover target, so a press on
	 * it is not a press outside that panel and the panel is not dismissed
	 * under its own trigger. A plain link opens no panel and names none.
	 */
	syncPanelTarget() {
		const control = this.refs.control;
		if (control?.localName !== 'button' || !('popoverTargetElement' in control)) {
			return;
		}
		const panel = this.hasPanel() ? this.state.panelTarget ?? null : null;
		if (control.popoverTargetElement !== panel) {
			control.popoverTargetElement = panel;
		}
	}
	focus() {
		this.refs.control?.focus(FOCUS_IN_PLACE);
	}
	hasPanel() {
		return itemHasPanel(this.state);
	}
	isPlainLink() {
		return Boolean(this.state.href) && !this.hasPanel();
	}
	handleActivate(domEvent) {
		if (this.state.disabled) {
			domEvent.preventDefault();
			return;
		}
		if (!this.isPlainLink()) {
			domEvent.preventDefault();
		}
		domEvent.stopPropagation();
		this.emit('nav-trigger:select', {
			id: this.state.itemId,
			index: this.state.itemIndex,
			href: this.state.href || undefined,
			hasPanel: this.hasPanel(),
		});
	}
	handleHover(domEvent) {
		// A finger enters where it lands. That is a press, and the click answers it.
		if (this.state.disabled || !pointerHovers(domEvent)) {
			return;
		}
		this.emit('nav-trigger:hover', {
			id: this.state.itemId,
			index: this.state.itemIndex,
			hasPanel: this.hasPanel(),
		});
	}
	renderLead() {
		if (!this.state.icon) {
			return '';
		}
		return this.htmlElement`<ui-icon class="nav-icon" .state.name=${this.state.icon} .state.size=${'sm'}></ui-icon>`;
	}
	// One part serves the link and the button face; only one of them is drawn.
	renderLabel() {
		if (this.hideTriggerLabel()) {
			return '';
		}
		return this.htmlElement`<span class="nav-label">${this.state.label}</span>`;
	}
	renderChevron() {
		if (!itemShowsChevron(this.state)) {
			return '';
		}
		return this.htmlElement`<ui-invert-arrow class="nav-chevron" .state.size=${'sm'}></ui-invert-arrow>`;
	}
	/*
	 * A label that shows in full never repeats as a tooltip: a tooltip shows
	 * only when it says more. An icon-only trigger shows its tooltip, else its label.
	 */
	triggerTip() {
		const label = this.state.label || '';
		const tooltip = this.state.tooltip || '';
		if (this.hideTriggerLabel()) {
			return tooltip || label;
		}
		return tooltip === label ? '' : tooltip;
	}
	triggerTabIndex() {
		return this.state.tabStop ? 0 : -1;
	}
	hideTriggerLabel() {
		return !this.state.label || itemIsIconTrigger(this.state);
	}
	triggerVariant() {
		return itemIsIconTrigger(this.state) ? 'icon' : 'text';
	}
	triggerHasPopup() {
		return this.hasPanel() ? 'dialog' : 'false';
	}
	triggerExpanded() {
		if (this.hasPanel() && this.state.expanded) {
			return 'true';
		}
		return 'false';
	}
	/**
	 * Name used when the painted label is hidden. A text tooltip, else the label.
	 * @returns {string|undefined} Accessible name, or undefined when the label is showing.
	 */
	triggerName() {
		if (!this.hideTriggerLabel()) {
			return undefined;
		}
		const fromTooltip = tooltipName(this.state.tooltip, '');
		if (fromTooltip) {
			return fromTooltip;
		}
		const painted = String(this.state.label ?? '').trim();
		if (painted) {
			return painted;
		}
		return undefined;
	}
	/**
	 * Screen-reader attributes for the control. A visible label names it.
	 * An icon-only control is named by aria.label, else a text tooltip, else its label.
	 * @returns {object} Normalized aria suffix map.
	 */
	triggerAria() {
		return composeAria({
			label: this.triggerName(),
		}, this.state.aria, [
			'expanded', 'haspopup', 'disabled',
		]);
	}
	render() {
		if (this.isPlainLink()) {
			this.html`
				<a #control class="nav-trigger" data-variant="link" data-direction="row" data-inline data-align="center" data-justify="center" data-gap="xs"
					data-nav=${this.state.itemIndex}
					?data-glide-hover=${this.state.glideHover}
					href=${this.state.href}
					tabindex=${this.triggerTabIndex}
					aria-disabled=${this.state.disabled ? 'true' : 'false'}
					aria=${this.triggerAria()}
					tooltip=${this.triggerTip}
					@click=${this.handleActivate}
					@pointerenter=${this.handleHover}>
					${this.renderLead}
					${this.renderLabel}
				</a>
			`;
			return;
		}
		this.html`
			<button #control type="button" class="nav-trigger" data-direction="row" data-inline data-align="center" data-justify="center" data-gap="xs"
				data-variant=${this.triggerVariant}
				data-nav=${this.state.itemIndex}
				?data-glide-hover=${this.state.glideHover}
				tabindex=${this.triggerTabIndex}
				?disabled=${this.state.disabled}
				aria-haspopup=${this.triggerHasPopup}
				aria-expanded=${this.triggerExpanded}
				aria=${this.triggerAria()}
				popovertargetaction="show"
				?data-open=${this.state.expanded}
				tooltip=${this.triggerTip}
				@click=${this.handleActivate}
				@pointerenter=${this.handleHover}>
				${this.renderLead}
				${this.renderLabel}
				${this.renderChevron}
			</button>
		`;
	}
}
customElements.define('ui-nav-trigger', UINavTrigger);
