/**
 * <i0-component name="avatar" tag="ui-avatar" version="2.3.4">
 *
 * NAME: avatar
 * TAG: ui-avatar
 * VERSION: 2.3.4
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A photo, initials, or icon face, with an optional status dot, badge,
 * and phase ring.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-avatar
 *   .state.name=${'Ada'}
 *   .state.status=${'online'}></ui-avatar>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * avatar:load-change { state:string, src:string }
 * avatar:click { name:string, href:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── RELATED ──────────────────────────────────────────────────────────
 * ui-agent-icon
 * ui-avatar-group
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-12-05
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import { composeAria, WebComponent } from 'uwc';
import { emptyPicture, PictureSwap } from 'uwc/core/media/pictureSwap.js';
import { linkHref } from 'uwc/core/net/url.js';
import { textSlot } from 'uwc/core/styles/palette.js';
import { isString } from 'uwc/core/utilities.js';
const SIZES = new Set([
	'xs',
	'sm',
	'md',
	'lg',
	'xl',
]);
const STATUS_TONES = new Map([
	['online', 'success'],
	['away', 'warning'],
	['busy', 'danger'],
	['offline', 'neutral'],
]);
/*
 * Each activity's tone and default corner mark. The tone goes on the face as
 * data-tone, and the core [data-tone] map turns it into --tone-fill. An empty
 * mark draws none. Order is the exported list's order.
 */
const ACTIVITY_LOOKS = new Map([
	[
		'idle',
		{
			tone: 'neutral',
			mark: '',
		},
	],
	[
		'busy',
		{
			tone: 'accent',
			mark: '',
		},
	],
	[
		'dead',
		{
			tone: 'danger',
			mark: 'x',
		},
	],
	[
		'thinking',
		{
			tone: 'accent',
			mark: '',
		},
	],
	[
		'coding',
		{
			tone: 'accent',
			mark: 'code',
		},
	],
	[
		'starting',
		{
			tone: 'accent',
			mark: '',
		},
	],
	[
		'destroying',
		{
			tone: 'danger',
			mark: '',
		},
	],
	[
		'done',
		{
			tone: 'success',
			mark: 'check',
		},
	],
	[
		'error',
		{
			tone: 'danger',
			mark: 'circle-x',
		},
	],
	[
		'warning',
		{
			tone: 'warning',
			mark: 'triangle-alert',
		},
	],
	[
		'closing',
		{
			tone: 'neutral',
			mark: '',
		},
	],
]);
export const AVATAR_ACTIVITIES = [...ACTIVITY_LOOKS.keys()];
// The corner radii ui-button names: circle is a disc, rounded --radius-md, square none.
const RADII = new Set([
	'circle',
	'rounded',
	'square',
]);
const BADGE_PRESETS = new Map([
	[
		'admin',
		{
			icon: 'shield-check',
			tone: 'danger',
			label: 'admin',
		},
	],
	[
		'mod',
		{
			icon: 'shield',
			tone: 'info',
			label: 'mod',
		},
	],
	[
		'user',
		{
			icon: 'user',
			tone: 'neutral',
			label: 'user',
		},
	],
]);
/* Up to two leading characters of the first two words (or the first two of one). */
function initialsFor(fullName) {
	const words = String(fullName ?? '').trim().split(/\s+/)
		.filter(Boolean);
	if (words.length === 0) {
		return '';
	}
	if (words.length === 1) {
		return words[0].slice(0, 2).toUpperCase();
	}
	return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}
/* Empty fill keeps the hue hashed from the name, 0 to 359 degrees. A set fill is the consumer's own colour, used as given. */
function initialsBackground(fill, person, initials) {
	if (isString(fill) && fill.trim() !== '') {
		return fill.trim();
	}
	return `oklch(0.62 0.13 ${textSlot(person || initials, 360)})`;
}
function resolveBadge(badge, toneOverride) {
	const key = String(badge ?? '').trim();
	if (key === '') {
		return null;
	}
	const preset = BADGE_PRESETS.get(key);
	const tone = String(toneOverride ?? '').trim();
	if (preset) {
		return {
			icon: preset.icon,
			tone: tone || preset.tone,
			label: preset.label,
		};
	}
	return {
		icon: key,
		tone: tone || 'accent',
		label: key,
	};
}
export class UIAvatar extends WebComponent {
	static url = import.meta.url;
	static styles = {
		avatar: './index.css',
	};
	static state = {
		aria: {},
		src: '',
		name: '',
		initials: '',
		/* Empty keeps the hashed hue. A string paints the initials disc that colour. */
		fill: '',
		size: 'md',
		// circle, rounded or square, as on ui-button. Any other value is circle.
		radius: 'circle',
		// A ring in the panel colour around the face, following its radius: lifts
		// the face off a banner or a neighbour it overlaps.
		ring: false,
		status: '',
		badge: '',
		badgeTone: '',
		/*
		 * Hover content for the face: text, or rich tooltip content (a
		 * this.partial template, an html template or an element) for a hover
		 * card. Empty shows none. ui-avatar-group fills it with each name.
		 */
		tooltip: '',
		/*
		 * Where the face goes when pressed: a path in the site, or an http,
		 * https or mailto address. The link covers the whole face. Empty, or an
		 * address that could run script, keeps the face plain.
		 */
		href: '',
		// Where that link opens: empty is this page, _blank a new tab.
		target: '',
		/*
		 * A face with no href that still takes a press: a button covers it.
		 * Every press of the face, link or button, emits avatar:click.
		 */
		interactive: false,
		/*
		 * A ui-icon name. When set, that glyph is the face instead of
		 * the photo and the initials.
		 */
		icon: '',
		/*
		 * Ring and corner mark. Empty draws neither. Presence status
		 * (online, away, busy, offline) stays on status and is a dot.
		 * The field is phase so it does not share a name with status.
		 */
		phase: '',
		/* Corner glyph override. Empty uses the phase default. */
		activityIcon: '',
		/*
		 * Off, the phase ring, the corner mark and an icon face are ink. tintIcon
		 * paints the icon face and the corner mark in the phase's tone;
		 * tintBorder paints the ring.
		 */
		tintIcon: false,
		tintBorder: false,
		/*
		 * The src that FAILED to load, or '' while none has. Reactive because the
		 * face is chosen from it; a plain field would change without repainting.
		 *
		 * Storing the failed URL rather than a status enum is what makes a swapped
		 * photo recover by itself: the comparison in showImage() stops matching the
		 * moment `src` changes, so a new image gets a fresh attempt with no reset
		 * step to run and no render-ordering to get right. An 'error' FLAG needs
		 * clearing at exactly the right point in the pass, which is the bug this
		 * shape removes rather than solves.
		 */
		failedSrc: '',
		/*
		 * The motion of a photo change, a panelSwitch transition name.
		 * transitionIn and transitionOut each take one half from another.
		 */
		transition: 'glide',
		transitionIn: '',
		transitionOut: '',
		// Internal render buffers, not public API: the photo on each layer and the layer in front.
		layerA: emptyPicture(),
		layerB: emptyPicture(),
		frontLayer: 'a',
		swapping: false,
	};
	pictureSwap = null;
	onConnect() {
		super.onConnect();
		this.pictureSwap ??= PictureSwap.create(this);
		this.observe([
			'src',
			'name',
			'icon',
		], this.syncPicture, {
			immediate: true,
		});
	}
	// A new photo plays the transition; an icon face or no photo empties the layers.
	syncPicture() {
		this.pictureSwap.show({
			src: this.showIcon() ? '' : String(this.state.src ?? '').trim(),
			alt: this.state.name || 'avatar',
		});
	}
	pictureSwapOptions() {
		return {
			mode: this.state.transition,
			leave: this.state.transitionOut,
			enter: this.state.transitionIn,
			direction: 1,
		};
	}
	handleImageLoad() {
		this.emit('avatar:load-change', {
			state: 'ready',
			src: this.state.src,
		});
	}
	/*
	 * A broken src falls back to the initials face this component already knows
	 * how to draw, rather than painting the browser's broken-image glyph. The
	 * event lets a consumer swap in its own placeholder or log the bad URL.
	 */
	handleImageError(domEvent) {
		const src = String(domEvent?.currentTarget?.getAttribute('src') ?? this.state.src ?? '').trim();
		if (src === '' || this.state.failedSrc === src) {
			return;
		}
		this.state.failedSrc = src;
		this.emit('avatar:load-change', {
			state: 'error',
			src,
		});
	}
	/*
	 * The image is the face UNLESS this exact src has failed — not "once it has
	 * loaded". Gating on a load event would leave a cached photo (no event on
	 * some paths) hidden behind initials forever, with an <img> no screen reader
	 * can see. Failure is the exceptional case, so failure is what is tested for.
	 */
	iconName() {
		const glyph = this.state.icon;
		if (isString(glyph) && glyph !== '') {
			return glyph;
		}
		return '';
	}
	showIcon() {
		return this.iconName() !== '';
	}
	imageFailed() {
		if (this.showIcon() || this.showImage()) {
			return false;
		}
		return String(this.state.src ?? '').trim() !== '';
	}
	showImage() {
		if (this.showIcon()) {
			return false;
		}
		const src = String(this.state.src ?? '').trim();
		return src !== '' && this.state.failedSrc !== src;
	}
	activityValue() {
		const phase = this.state.phase;
		if (ACTIVITY_LOOKS.has(phase)) {
			return phase;
		}
		return '';
	}
	// The face's tone for data-tone. No activity removes the attribute.
	activityTone() {
		return ACTIVITY_LOOKS.get(this.activityValue())?.tone;
	}
	radiusValue() {
		const radius = this.state.radius;
		if (RADII.has(radius)) {
			return radius;
		}
		return 'circle';
	}
	activityAttr() {
		const activity = this.activityValue();
		if (activity === '') {
			return undefined;
		}
		return activity;
	}
	activityMarkName() {
		const custom = String(this.state.activityIcon ?? '').trim();
		if (custom !== '') {
			return custom;
		}
		return ACTIVITY_LOOKS.get(this.activityValue())?.mark ?? '';
	}
	/*
	 * The icon and initials faces are SEPARATE spots, not one method returning
	 * both. A content spot mounts a single element, so returning two siblings
	 * from one htmlElement silently drops them.
	 *
	 * The photo layers stay MOUNTED in the template (hidden, not removed), so a
	 * photo can load and a failure can be observed; removing them would mean the
	 * error that triggers the fallback could never fire. An empty layer's error
	 * carries no src and is ignored.
	 */
	iconView() {
		if (!this.showIcon()) {
			return '';
		}
		const size = SIZES.has(this.state.size) ? this.state.size : 'md';
		return this.htmlElement`<ui-icon class="avatar-icon" .state.name=${this.iconName()} .state.size=${size}></ui-icon>`;
	}
	initialsView() {
		if (this.showImage() || this.showIcon()) {
			return '';
		}
		const initials = this.state.initials || initialsFor(this.state.name);
		const background = initialsBackground(this.state.fill, this.state.name, this.state.initials);
		return this.htmlElement`<span class="avatar-initials" style=${`background:${background}`} aria-hidden="true">${initials}</span>`;
	}
	/**
	 * The status dot is named by the status value. The badge keeps its own label.
	 * @returns {object} Normalized aria suffix map.
	 */
	statusAria() {
		return composeAria({
			label: this.state.status || undefined,
		}, this.state.aria, null);
	}
	statusView() {
		const tone = STATUS_TONES.get(String(this.state.status));
		if (!tone) {
			return '';
		}
		return this.htmlElement`<span class="avatar-status" data-tone=${tone} tooltip=${this.state.status} role="img" aria=${this.statusAria}></span>`;
	}
	activityMarkView() {
		const iconName = this.activityMarkName();
		if (!iconName) {
			return '';
		}
		return this.htmlElement`<ui-icon class="avatar-activity-mark" .state.name=${iconName} .state.size=${'xs'}></ui-icon>`;
	}
	/*
	 * The press over the face (the core .stretched-link rule): a press anywhere
	 * on the face takes it. With an href it is a link, so a modified or a
	 * middle click opens a new tab and a path in the site goes through the
	 * app's router. Without one, an interactive face takes a button. It comes
	 * last, so it lies over the corner marks too. It has no words of its own,
	 * so the person's name names it.
	 */
	pressView() {
		const href = linkHref(this.state.href);
		if (href !== '') {
			return this.htmlElement`<a class="avatar-link stretched-link" href=${href} target=${this.state.target || undefined} rel=${this.state.target === '_blank' ? 'noopener noreferrer' : undefined} aria-label=${this.state.name || href} @click=${this.handleFaceClick}></a>`;
		}
		if (this.state.interactive !== true) {
			return '';
		}
		return this.htmlElement`<button class="avatar-link stretched-link" type="button" aria-label=${this.state.name || this.state.initials || 'Avatar'} @click=${this.handleFaceClick}></button>`;
	}
	/*
	 * A press tells the host who was pressed. It is a notice, never a veto: the
	 * app's router takes a link in the capture phase, before this runs, so a
	 * face that must not navigate takes interactive and no href.
	 */
	handleFaceClick() {
		this.emit('avatar:click', {
			name: this.state.name,
			href: linkHref(this.state.href),
		});
	}
	badgeView() {
		const resolved = resolveBadge(this.state.badge, this.state.badgeTone);
		if (!resolved) {
			return '';
		}
		return this.htmlElement`
			<span class="avatar-badge" data-tone=${resolved.tone} tooltip=${resolved.label} role="img" aria-label=${resolved.label}>
				<ui-icon .state.name=${resolved.icon} .state.size=${'xs'}></ui-icon>
			</span>`;
	}
	render() {
		this.html`
			<div class="avatar" data-size=${SIZES.has(this.state.size) ? this.state.size : 'md'} data-radius=${this.radiusValue()} data-face=${this.activityAttr()} data-tone=${this.activityTone()}
				?data-tint-icon=${this.state.tintIcon === true} ?data-tint-border=${this.state.tintBorder === true} ?data-ring=${this.state.ring === true} ?data-image-failed=${this.imageFailed()}
				tooltip=${this.state.tooltip}>
				${this.iconView}
				<span class="avatar-layers" ?hidden=${!this.showImage()}>
					<span class="avatar-layer" #layer_a ?hidden=${this.state.frontLayer !== 'a' && !this.state.swapping}>
						<img class="avatar-image" #image_a src=${this.state.layerA.src} alt=${this.state.frontLayer === 'a' ? this.state.layerA.alt : ''} loading=${this.state.frontLayer === 'a' ? 'lazy' : 'eager'}
							@load=${this.handleImageLoad}
							@error=${this.handleImageError}>
					</span>
					<span class="avatar-layer" #layer_b ?hidden=${this.state.frontLayer !== 'b' && !this.state.swapping}>
						<img class="avatar-image" #image_b src=${this.state.layerB.src} alt=${this.state.frontLayer === 'b' ? this.state.layerB.alt : ''} loading=${this.state.frontLayer === 'b' ? 'lazy' : 'eager'}
							@load=${this.handleImageLoad}
							@error=${this.handleImageError}>
					</span>
				</span>
				${this.initialsView}
				${this.badgeView}
				${this.activityMarkView}
				${this.statusView}
				${this.pressView}
			</div>
		`;
	}
}
customElements.define('ui-avatar', UIAvatar);
