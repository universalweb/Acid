/*
	MediaViewer — the picture viewer ui-gallery and ui-media-lightbox share.
	Not a custom element. Each host keeps its template, its chrome, and the
	events that are its own. This class owns the shared picture state, the
	current item, the transform, and a step through the set.
	eventPrefix() is the first half of an event name. stepEvent() is the
	second half of a step. A step emits `<prefix>:<stepEvent>` with the
	index and the item. A download emits `<prefix>:download`.
	Author: Universal Web
	Date: 2026-11-09
	── USAGE ────────────────────────────────────────────────────────────
	  export class UIGallery extends MediaViewer {
	    eventPrefix() {
	      return 'gallery';
	    }
	    stepEvent() {
	      return 'select';
	    }
	  }
	─────────────────────────────────────────────────────────────────────
*/
import { WebComponent } from '../base.js';
import {
	mediaTransformStyle,
	runMediaDownload,
	zoomAtRest,
} from './mediaAction.js';
import { resolveMediaCopy } from './mediaCopy.js';
import { neighborSrc } from './mediaItems.js';
import {
	toolbarOrientation,
	toolbarPositionToken,
} from './toolbarPosition.js';
const RADIUS = new Set([
	'none', 'sm', 'md', 'lg',
]);
function radiusToken(value) {
	const token = String(value || 'md');
	return RADIUS.has(token) ? token : 'md';
}
/**
 * Shared picture viewer. Hosts name their events through eventPrefix() and stepEvent().
 */
export class MediaViewer extends WebComponent {
	static state = {
		items: [],
		activeIndex: 0,
		radius: 'md',
		// A picture change's motion: ui-media-stage's transition keys.
		transition: 'glide',
		transitionIn: '',
		transitionOut: '',
		showThumbs: true,
		showToolbar: true,
		showFlip: true,
		showZoom: true,
		showRotate: true,
		showDownload: true,
		showHeading: true,
		showCaption: true,
		showSubtitle: true,
		showDescription: true,
		captionAlign: 'center',
		zoom: 1,
		rotate: 0,
		flipX: false,
		flipY: false,
		/*
		 * Where the toolbar sits: its own area 'top' | 'bottom' | 'start' | 'end'
		 * of the image, never over it.
		 */
		toolbarPosition: 'top',
	};
	onConnect() {
		super.onConnect();
		this.observe('activeIndex', this.onActiveIndexChange);
	}
	onActiveIndexChange() {
		this.resetTransform();
		this.reapplyRows();
		this.showActiveThumb();
	}
	/**
	 * Merges thumb paint into mounted rows. The source items are not written.
	 * @returns {void} Nothing.
	 */
	reapplyRows() {
		this.list('items')?.reapplyRowState();
	}
	resetTransform() {
		this.assignState({
			zoom: 1,
			rotate: 0,
			flipX: false,
			flipY: false,
		});
	}
	currentItem() {
		return this.state.items[this.state.activeIndex] || null;
	}
	/**
	 * The first half of every event name this viewer emits.
	 * @returns {string} The prefix, such as gallery.
	 */
	eventPrefix() {
		return 'media-viewer';
	}
	/**
	 * The second half of the event a step emits.
	 * @returns {string} change. A gallery returns select.
	 */
	stepEvent() {
		return 'change';
	}
	/**
	 * Walks the set by delta, wrapping at the ends. Emits the step event with the index and the item.
	 * @param {number} delta - How far to walk. Negative walks backward.
	 * @returns {void} Nothing. An empty set emits nothing.
	 */
	step(delta) {
		const count = this.state.items.length;
		if (count === 0) {
			return;
		}
		const next = (this.state.activeIndex + delta + count) % count;
		this.state.activeIndex = next;
		this.emit(`${this.eventPrefix()}:${this.stepEvent()}`, {
			index: next,
			item: this.state.items[next],
		});
	}
	handlePrev() {
		this.step(-1);
	}
	handleNext() {
		this.step(1);
	}
	/**
	 * Saves the current picture and emits the download event with the result.
	 * @returns {Promise<void>} Resolves when the save has settled. Nothing is emitted when there is no picture.
	 */
	async handleDownload() {
		const result = await runMediaDownload(this.currentItem());
		if (!result) {
			return;
		}
		this.emit(`${this.eventPrefix()}:download`, result);
	}
	radiusToken() {
		return radiusToken(this.state.radius);
	}
	currentSrc() {
		return this.currentItem()?.src || '';
	}
	currentAlt() {
		const item = this.currentItem();
		return item?.alt || item?.label || '';
	}
	currentHeading() {
		return resolveMediaCopy(this.currentItem()).heading;
	}
	currentCaption() {
		return resolveMediaCopy(this.currentItem()).caption;
	}
	currentSubtitle() {
		return resolveMediaCopy(this.currentItem()).subtitle;
	}
	currentDescription() {
		return resolveMediaCopy(this.currentItem()).description;
	}
	currentAlign() {
		return resolveMediaCopy(this.currentItem()).captionAlign;
	}
	// The pictures a drag on the stage brings in. The set wraps, as the arrows do.
	previousSrc() {
		return neighborSrc(this.state.items, this.state.activeIndex, -1);
	}
	nextSrc() {
		return neighborSrc(this.state.items, this.state.activeIndex, 1);
	}
	stageDrag() {
		return zoomAtRest(this.state.zoom);
	}
	toolbarPositionToken() {
		return toolbarPositionToken(this.state.toolbarPosition);
	}
	toolbarOrientation() {
		return toolbarOrientation(this.toolbarPositionToken());
	}
	imageTransform() {
		return mediaTransformStyle(
			this.state.zoom,
			this.state.rotate,
			this.state.flipX,
			this.state.flipY
		);
	}
	itemKey(item, index) {
		return item.id ?? item.src ?? index;
	}
}
