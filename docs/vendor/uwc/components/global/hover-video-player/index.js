/**
 * <i0-component name="hover-video-player" tag="ui-hover-video-player" version="1.0.2">
 *
 * NAME: hover-video-player
 * TAG: ui-hover-video-player
 * VERSION: 1.0.2
 *
 * ── DESCRIPTION ──────────────────────────────────────────────────────
 * A still that plays a clip while the pointer is over it. The clip
 * stays unloaded until the player is on screen.
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (HTML) ─────────────────────────────────────────────────────
 * ```html
 * <ui-hover-video-player
 *   .state.src=${'/clip.mp4'}
 *   .state.poster=${'/images/poster.png'}></ui-hover-video-player>
 * ```
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── USAGE (JS) ───────────────────────────────────────────────────────
 *
 * ─────────────────────────────────────────────────────────────────────
 *
 * ── META ─────────────────────────────────────────────────────────────
 * Author: Universal Web
 * Date: 2026-11-21
 * ─────────────────────────────────────────────────────────────────────
 * </i0-component>
 */
import { UIVideoPlayer } from 'uwc/video-player/index.js';
/*
 * `<ui-hover-video-player>` is ui-video-player with hoverPlay on, so a hover
 * preview has one implementation. A mouse or pen resting on the still, or
 * keyboard focus, plays the clip muted at once; a slim scrub along the foot
 * moves it, a press stops and starts it, and unmute commits it with sound and
 * the full controls. Its own sheet gives it a bigger pop than the player's
 * lift and a play mark on the still at rest. Its events are hover-video-player:*.
 */
export class UIHoverVideoPlayer extends UIVideoPlayer {
	static url = import.meta.url;
	static styles = {
		hoverVideoPlayer: './index.css',
	};
	static state = {
		hoverPlay: true,
		hoverDelay: 0,
		loop: true,
	};
	eventPrefix() {
		return 'hover-video-player';
	}
}
customElements.define('ui-hover-video-player', UIHoverVideoPlayer);
