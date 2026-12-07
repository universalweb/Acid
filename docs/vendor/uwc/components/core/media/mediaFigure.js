/*
	MediaFigure — the figure copy ui-gallery-thumb and ui-media-stage share.
	Not a custom element. Each host keeps its template and its own chrome.
	This class owns the shared copy state, whether any of it is showing, and
	the wrapper that follows that. A host that also reads label observes
	label itself.
	Author: Universal Web
	Date: 2026-11-09
	── USAGE ────────────────────────────────────────────────────────────
	  export class UIGalleryThumb extends MediaFigure {
	    onConnect() {
	      super.onConnect();
	      this.observe('label', this.syncCopyPresence);
	    }
	  }
	─────────────────────────────────────────────────────────────────────
*/
import { WebComponent } from '../base.js';
import { syncSlotPresence } from '../dom/slots.js';
import {
	isCopyHidden,
	mediaCopyAlign,
	resolveMediaCopy,
} from './mediaCopy.js';
/**
 * Shared figure copy. Hosts keep their templates and their own chrome.
 */
export class MediaFigure extends WebComponent {
	static state = {
		src: '',
		alt: '',
		heading: '',
		caption: '',
		subtitle: '',
		description: '',
		captionAlign: 'center',
		showHeading: true,
		showCaption: true,
		showSubtitle: true,
		showDescription: true,
	};
	onConnect() {
		super.onConnect();
		this.observe([
			'heading',
			'caption',
			'subtitle',
			'description',
			'showHeading',
			'showCaption',
			'showSubtitle',
			'showDescription',
		], this.syncCopyPresence);
	}
	onRendered() {
		this.syncCopyPresence();
	}
	copyFilled() {
		return !this.headingHidden() ||
			!this.captionHidden() ||
			!this.subtitleHidden() ||
			!this.descriptionHidden();
	}
	/*
	 * The copy wrap takes the hidden attribute from syncSlotPresence and stays in
	 * the tree (keep:measure): a figure animates refs.copy_wrap as a new picture
	 * arrives, in a tick that can land before a part could patch.
	 */
	syncCopyPresence() {
		syncSlotPresence(this, null, this.refs.copy_wrap, null, this.copyFilled());
	}
	copyHeading() {
		return resolveMediaCopy(this.state).heading;
	}
	copyCaption() {
		return resolveMediaCopy(this.state).caption;
	}
	copySubtitle() {
		return resolveMediaCopy(this.state).subtitle;
	}
	copyDescription() {
		return resolveMediaCopy(this.state).description;
	}
	copyAlign() {
		return mediaCopyAlign(this.state.captionAlign);
	}
	headingHidden() {
		return isCopyHidden(this.state, 'heading');
	}
	captionHidden() {
		return isCopyHidden(this.state, 'caption');
	}
	subtitleHidden() {
		return isCopyHidden(this.state, 'subtitle');
	}
	descriptionHidden() {
		return isCopyHidden(this.state, 'description');
	}
}
