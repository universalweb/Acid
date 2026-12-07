/**
 * <i0-component name="image" tag="ui-image" version="1.2.2">
 *
 * NAME: image
 * TAG: ui-image
 * VERSION: 1.2.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * One image, with an optional caption. With preview on, a press opens
 * it larger.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-image
 *   .state.src=${'/images/uwc-cats.jpg'}
 *   .state.alt=${'The UWC mascots poster: kittens in UWC bandanas'}
 *   .state.caption=${'Meet the UWC mascots: kittens in UWC bandanas.'}
 *   .state.radius=${'lg'}></ui-image>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── EVENTS ───────────────────────────────────────────────────────────
 * image:click { src:string, alt:string }
 * image:open { src:string }
 * image:close { src:string }
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import 'uwc/icon/index.js';
import 'uwc/whitebox-modal/index.js';
import {
	armLazy,
	isTrue,
	onLazyVisible,
	syncLazy,
	WebComponent,
} from 'uwc';
const RADIUS = new Set([
	'none', 'sm', 'md', 'lg', 'full',
]);
const SHADOW = new Set([
	'none', 'sm', 'md', 'lg',
]);
// A width and an optional height: '3/1', '16 / 9', '1.5'.
const ASPECT_PATTERN = /^\s*(\d+(?:\.\d+)?)\s*(?:\/\s*(\d+(?:\.\d+)?)\s*)?$/;
function tokenIn(value, allowed, fallback) {
	const token = String(value || fallback);
	return allowed.has(token) ? token : fallback;
}
/*
 * The ratio lands in a style attribute, so only numbers and one slash pass.
 * Anything else is '' and the image keeps its natural shape.
 */
function aspectRatio(value) {
	const match = ASPECT_PATTERN.exec(String(value ?? ''));
	if (!match) {
		return '';
	}
	return match[2] ? `${match[1]} / ${match[2]}` : match[1];
}
export class UIImage extends WebComponent {
	static url = import.meta.url;
	static styles = {
		image: './index.css',
	};
	static state = {
		src: '',
		alt: '',
		caption: '',
		radius: 'md',
		shadow: 'none',
		preview: false,
		fit: 'cover',
		// Width / height, such as '3/1' for a banner. '' keeps the natural shape.
		aspect: '',
		lazy: true,
		loaded: false,
	};
	onConnect() {
		this.observe('lazy', this.onLazyFlag);
		armLazy(this);
	}
	onVisible() {
		onLazyVisible(this);
	}
	onLazyFlag() {
		syncLazy(this);
	}
	radiusToken() {
		return tokenIn(this.state.radius, RADIUS, 'md');
	}
	shadowToken() {
		return tokenIn(this.state.shadow, SHADOW, 'none');
	}
	captionHidden() {
		return !this.state.caption;
	}
	aspectStyle() {
		const ratio = aspectRatio(this.state.aspect);
		return ratio ? `--image-aspect: ${ratio}` : '';
	}
	hasAspect() {
		return aspectRatio(this.state.aspect) !== '';
	}
	handleActivate() {
		this.emit('image:click', {
			src: this.state.src,
			alt: this.state.alt,
		});
		if (this.state.preview !== true) {
			return;
		}
		this.refs.box?.open();
		this.emit('image:open', {
			src: this.state.src,
		});
	}
	handleLightboxClose() {
		this.emit('image:close', {
			src: this.state.src,
		});
	}
	mediaNode() {
		if (!isTrue(this.state.loaded)) {
			return this.htmlElement`<div class="image-ph" aria-hidden="true"></div>`;
		}
		if (this.state.preview === true) {
			return this.htmlElement`
				<button type="button" class="image-hit" aria-haspopup="dialog" @click=${this.handleActivate}>
					<img class="image-image" src=${this.state.src} alt=${this.state.alt} loading="lazy">
					<span class="image-zoom" data-direction="row" data-align="center" data-justify="center" aria-hidden="true">
						<ui-icon .state.name=${'zoom-in'}></ui-icon>
					</span>
				</button>
			`;
		}
		return this.htmlElement`<img class="image-image" src=${this.state.src} alt=${this.state.alt} loading="lazy">`;
	}
	// The larger view exists only while preview is on.
	lightboxNode() {
		if (this.state.preview !== true) {
			return '';
		}
		return this.htmlElement`<ui-whitebox-modal #box
			.state.src=${this.state.src}
			.state.alt=${this.state.alt}
			.state.caption=${this.state.caption}
			@whitebox-modal:close=${this.handleLightboxClose}></ui-whitebox-modal>`;
	}
	render() {
		this.html`
			<figure class="image" data-direction="column" data-gap="sm" data-radius=${this.radiusToken} data-shadow=${this.shadowToken} data-object-fit=${this.state.fit} ?data-aspect=${this.hasAspect} style=${this.aspectStyle}>
				${this.mediaNode}
				<figcaption class="image-cap" ?hidden=${this.captionHidden}>${this.state.caption}</figcaption>
			</figure>
			${this.lightboxNode}
		`;
	}
}
customElements.define('ui-image', UIImage);
