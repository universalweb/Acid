/**
 * <i0-component name="tab-button" tag="ui-tab-button" version="1.7.0">
 *
 * NAME: tab-button
 * TAG: ui-tab-button
 * VERSION: 1.7.0
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One tab. A press emits tab-button:select and does not flip active.
 * The parent writes active.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-tab-button
 *   .state.id=${'overview'}
 *   .state.label=${'Overview'}
 *   .state.icon=${'layout'}
 *   .state.active=${this.state.current === 'overview'}
 *   @tab-button:select=${this.handleTab}></ui-tab-button>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 * ```js
 * // tab-button:select detail.data is id.
 * static state = {
 *   current: '',
 * };
 * handleTab(domEvent) {
 *   this.state.current = domEvent.detail.data.id;
 * }
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * tab-button:select
 * tab-button:hover
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-24
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/badge/index.js';
import { classList, isTrue, pointerHovers } from 'uwc';
import { faceDisplay, UIButton } from 'uwc/button/index.js';
import { formatCount } from 'uwc/core/format/number.js';
import { blank } from 'uwc/core/format/text.js';
import { isString } from 'uwc/core/utilities.js';
/*
 * One tab in a <ui-tabs> strip. Extends UIButton so variant/tone/size,
 * uppercase, and MD3 press come from the button system. The parent passes
 * the raw tab item as-is (`list('items', UITabButton)`) and writes the
 * shared `active` flag onto the bound item at event-time.
 * `display`: '' (infer) | 'icon' | 'label' | 'icon-label'.
 * `empty`: unfilled/null — not selectable.
 */
export class UITabButton extends UIButton {
	static url = import.meta.url;
	static styles = {
		tabButton: './index.css',
	};
	/*
	 * Strip paint lives on this host. state.variant stays the inner button's
	 * chrome and is a different value, so the strip flags use their own keys.
	 */
	static attrs = {
		'data-variant': '',
		'data-orientation': '',
		'data-join': '',
		'data-time-guide': false,
		'data-sized': false,
		'data-folded': false,
	};
	static state = {
		id: '',
		icon: '',
		active: false,
		display: '',
		empty: false,
		tabStop: false,
		color: '',
		weight: 0,
		variant: 'ghost',
		size: 'sm',
		stripSized: false,
		tone: 'neutral',
		tickStart: '',
		tickEnd: '',
		labelPlace: 'in',
		/*
		 * The strip's own variant, orientation and join. Empty removes the
		 * host attribute, so a button outside a strip matches none of them.
		 */
		stripVariant: '',
		stripOrientation: '',
		stripJoin: '',
		timeGuide: false,
		/*
		 * A blocks strip writes it: this block has the open size. It is the open
		 * block, or while a pointer rests on the strip the one that had that size
		 * when the pointer came in.
		 */
		sized: false,
		// A strip in menu mode writes it: this tab is in the More menu, so the strip keeps it hidden.
		folded: false,
		/*
		 * Tab name. Display modes are icon, label, and icon-label.
		 * This is not UIButton.text.
		 */
		label: '',
		/*
		 * A badge after the label: a count above zero (99+ past 99), a word
		 * that is not a number ('Beta'), or true for a dot. 0, false and empty
		 * show none. badgeTone is its ui-badge tone. badgeLabel is what the tab's
		 * name says for it ('3 unread'); empty says the badge's own words, and a
		 * dot says nothing without one.
		 */
		badge: 0,
		badgeTone: 'accent',
		badgeLabel: '',
	};
	onConnect() {
		this.observe('active', this.syncActiveHost);
		this.observe('stripSized', this.syncStripSizedHost);
		this.observe('color', this.syncHostVars);
		this.observe('weight', this.syncHostVars);
		this.observe('labelPlace', this.syncHostVars);
		this.observe([
			'stripVariant',
			'stripOrientation',
			'stripJoin',
			'timeGuide',
			'sized',
			'folded',
		], this.syncStripHost);
		this.observe([
			'display',
			'icon',
			'label',
		], this.syncDisplayHost);
		this.syncActiveHost();
		this.syncStripSizedHost();
		this.syncHostVars();
		this.syncStripHost();
		this.syncDisplayHost();
	}
	syncHostVars() {
		if (this.state.color) {
			this.style.setProperty('--tab-label-color', this.state.color);
		} else {
			this.style.removeProperty('--tab-label-color');
		}
		const weight = Number(this.state.weight);
		if (Number.isFinite(weight) && weight > 0) {
			this.style.setProperty('--track-flex', String(weight));
		} else {
			this.style.removeProperty('--track-flex');
		}
		this.dataset.labelPlace = this.state.labelPlace === 'over' ? 'over' : 'in';
	}
	showIcon() {
		if (this.state.display === 'label') {
			return false;
		}
		return Boolean(this.state.icon);
	}
	/*
	 * Icon-only tabs have no face words. The tab name is still the
	 * accessible name. UIButton.text does not carry it. A shown badge says its
	 * words after the name, so the count is heard with the tab.
	 */
	accessibleLabel() {
		const tabName = super.accessibleLabel() || this.state.label;
		if (!tabName) {
			return undefined;
		}
		const words = this.badgeWords();
		return words ? `${tabName}, ${words}` : tabName;
	}
	badgeDot() {
		return this.state.badge === true;
	}
	// The badge's words: a word that is not a number, else the count's. '' for a dot and for none.
	badgeText() {
		const badge = this.state.badge;
		if (isString(badge) && !blank(badge) && !Number.isFinite(Number(badge))) {
			return badge.trim();
		}
		if (this.badgeDot()) {
			return '';
		}
		return formatCount(badge);
	}
	hideBadge() {
		return !this.badgeDot() && this.badgeText() === '';
	}
	// What the name says for a shown badge: badgeLabel, else the badge's own words.
	badgeWords() {
		if (this.hideBadge()) {
			return '';
		}
		return this.state.badgeLabel || this.badgeText();
	}
	badgeToneValue() {
		return this.state.badgeTone || 'accent';
	}
	/*
	 * The tab name is state.label. UIButton.text is unused, so the base
	 * check would mark every labelled tab icon-only.
	 */
	hasVisibleText() {
		return Boolean(this.state.label);
	}
	showLabel() {
		if (this.state.display === 'icon') {
			return false;
		}
		return Boolean(this.state.label);
	}
	displayMode() {
		return faceDisplay(this.state.display, this.state.icon, this.state.label);
	}
	/*
	 * The hover tooltip names a tab only where its face does not: an
	 * icon-only tab carries its label there. A tab that shows its label has
	 * no hover copy of it. A tooltip the item sets wins.
	 */
	tooltipText() {
		if (this.state.tooltip) {
			return this.state.tooltip;
		}
		return this.showLabel() ? '' : this.state.label;
	}
	controlClass() {
		return classList('tab-button', super.controlClass());
	}
	renderLead() {
		if (this.state.loading) {
			return super.renderLead();
		}
		if (!this.showIcon()) {
			return '';
		}
		return this.htmlElement`<ui-icon class="tab-button-icon button-icon" .state.name=${this.state.icon} .state.size=${'sm'}></ui-icon>`;
	}
	labelIsOver() {
		return this.state.labelPlace === 'over';
	}
	hideOverLabel() {
		return !this.labelIsOver() || !this.showLabel();
	}
	renderLabel() {
		if (!this.showLabel() || this.labelIsOver()) {
			return '';
		}
		return this.htmlElement`<span class="tab-button-label button-label">^text${this.state.label}</span>`;
	}
	hideTicks() {
		return !this.state.tickStart && !this.state.tickEnd;
	}
	hideTickEnd() {
		return !this.state.tickEnd;
	}
	overLabelPart() {
		if (this.hideOverLabel()) {
			return '';
		}
		return this.htmlElement`<span class="tab-caption tab-button-label button-label">^text${this.state.label}</span>`;
	}
	badgePart() {
		if (this.hideBadge()) {
			return '';
		}
		return this.htmlElement`
			<ui-badge class="tab-button-badge" aria-hidden="true"
				.state.label=${this.badgeText}
				.state.dot=${this.badgeDot}
				.state.tone=${this.badgeToneValue}
				.state.size=${'sm'}
				.state.pulseOnChange=${true}></ui-badge>
		`;
	}
	tickEndPart() {
		if (this.hideTickEnd()) {
			return '';
		}
		return this.htmlElement`<span class="tab-tick" data-edge="end" data-direction="column" data-align="end">${this.state.tickEnd}</span>`;
	}
	ticksPart() {
		if (this.hideTicks()) {
			return '';
		}
		return this.htmlElement`
			<span class="tab-block-ticks" data-direction="row" data-justify="between" data-align="start" aria-hidden="true">
				<span class="tab-tick" data-edge="start" data-direction="column" data-align="start">${this.state.tickStart}</span>
				${this.tickEndPart}
			</span>
		`;
	}
	handleClick(domEvent) {
		if (isTrue(this.state.empty) || this.state.disabled || this.state.loading) {
			domEvent.preventDefault();
			return;
		}
		this.emit('tab-button:select', {
			id: this.state.id,
		});
	}
	// A touch has no hover: its enter is the start of the tap.
	handlePointerEnter(domEvent) {
		if (isTrue(this.state.empty) || pointerHovers(domEvent) !== true) {
			return;
		}
		this.emit('tab-button:hover', {
			id: this.state.id,
		});
	}
	syncActiveHost() {
		this.toggleAttribute('data-active', isTrue(this.state.active));
	}
	/**
	 * Reflects a strip-owned size. The button default is already sm.
	 * @returns {void} Nothing.
	 */
	syncStripSizedHost() {
		this.toggleAttribute('data-strip-sized', isTrue(this.state.stripSized));
	}
	/**
	 * Reflects the strip flags onto this host through the attrs channel.
	 * @returns {void} Nothing.
	 */
	syncDisplayHost() {
		this.dataset.display = this.displayMode();
	}
	syncStripHost() {
		this.attrs['data-variant'] = this.state.stripVariant || null;
		this.attrs['data-orientation'] = this.state.stripOrientation || null;
		this.attrs['data-join'] = this.state.stripJoin || null;
		this.attrs['data-time-guide'] = this.state.timeGuide === true;
		this.attrs['data-sized'] = this.state.sized === true;
		this.attrs['data-folded'] = this.state.folded === true;
	}
	tabIndexValue() {
		if (isTrue(this.state.active) || isTrue(this.state.tabStop)) {
			return '0';
		}
		return '-1';
	}
	focus(options) {
		this.refs.button?.focus(options);
	}
	render() {
		this.html`
			${this.overLabelPart}
			<button #button
				data-variant=${this.state.variant || 'ghost'}
				data-tone=${this.state.tone || 'neutral'}
				data-size=${this.state.size || 'sm'}
				class=${this.controlClass}
				type="button"
				role="tab"
				data-hover=${'ink'}
				data-display=${this.displayMode}
				?data-empty=${this.state.empty}
				aria-selected=${this.state.active ? 'true' : 'false'}
				aria-disabled=${this.state.empty ? 'true' : 'false'}
				tabindex=${this.tabIndexValue}
				data-tab-id=${this.state.id}
				aria-label=${this.accessibleLabel}
				tooltip=${this.tooltipText}
				?disabled=${this.state.disabled || this.state.loading}
				@click=${this.handleClick}
				@pointerenter=${this.handlePointerEnter}>
				${this.renderLead}
				<slot name="lead"></slot>
				${this.renderLabel}
				<slot></slot>
				${this.badgePart}
				${this.renderTrail}
				<slot name="trail"></slot>
			</button>
			${this.ticksPart}
		`;
	}
}
customElements.define('ui-tab-button', UITabButton);
