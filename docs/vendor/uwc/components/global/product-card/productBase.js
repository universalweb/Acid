/*
	ProductBase — the buy box a product card and a product page share: price,
	quantity and option rows, the media stage, the favourite heart and the corner
	action. Not a custom element. ui-product-card and ui-product-detail extend it,
	keep their own templates, and name their events through eventPrefix() (an
	add is `<prefix>:add`). The card leaves out the rows its variant has no use for and commits
	one unit where it shows no stepper, through addQuantity().
*/
import 'uwc/badge/index.js';
import 'uwc/button/index.js';
import 'uwc/heart-button/index.js';
import 'uwc/icon-button/index.js';
import 'uwc/number-stepper/index.js';
import 'uwc/price/index.js';
import 'uwc/product-gallery/index.js';
import 'uwc/rating/index.js';
import 'uwc/swatch-group/index.js';
import 'uwc/toggle-group/index.js';
import { WebComponent } from 'uwc';
import { stableAria } from 'uwc/core/dom/aria.js';
export class ProductBase extends WebComponent {
	static state = {
		id: '',
		heading: '',
		subheading: '',
		amount: 0,
		// Compare price. Null hides the strike/percent on ui-price.
		original: null,
		currency: 'USD',
		quantity: 1,
		maximumQuantity: 99,
		addLabel: 'Add to cart',
		// Corner flag — 'New', '-20%', 'Pre-order'. Empty leaves it out.
		badge: '',
		badgeTone: 'accent',
		// A short meta line (studio · year · players).
		meta: '',
		rating: '',
		ratingCount: 0,
		// Size chips — ui-toggle-group items { value, label }. Empty leaves the row out.
		sizes: [],
		sizeValue: '',
		// Colour swatches — ui-swatch-group items { value, label, color }.
		swatches: [],
		swatchValue: '',
		// Carousel. Empty keeps the slotted single image. Host of stage+thumbs.
		media: [],
		mediaIndex: 0,
		showFavourite: false,
		favourite: false,
		actionIcon: '',
		actionTooltip: '',
	};
	quantityAriaCache = null;
	badgeHidden() {
		return !this.state.badge;
	}
	subheadingHidden() {
		return !this.state.subheading;
	}
	metaHidden() {
		return !this.state.meta;
	}
	ratingHidden() {
		return !this.state.rating;
	}
	sizesHidden() {
		return !this.state.sizes?.length;
	}
	swatchesHidden() {
		return !this.state.swatches?.length;
	}
	optionsHidden() {
		return this.sizesHidden() && this.swatchesHidden();
	}
	mediaCount() {
		return this.state.media?.length || 0;
	}
	stageHidden() {
		return this.mediaCount() === 0;
	}
	slotMediaHidden() {
		return this.mediaCount() > 0;
	}
	mediaNavShown() {
		return this.mediaCount() >= 2;
	}
	favouriteHidden() {
		return !this.state.showFavourite;
	}
	actionHidden() {
		return !this.state.actionIcon;
	}
	// What one press of Add commits.
	addQuantity() {
		return this.state.quantity;
	}
	handleQuantity(domEvent) {
		const value = Number(domEvent.detail?.data?.value);
		if (Number.isFinite(value)) {
			this.state.quantity = value;
		}
	}
	handleAdd() {
		this.emit(`${this.eventPrefix()}:add`, {
			id: this.state.id,
			quantity: this.addQuantity(),
		});
	}
	handleSize(domEvent) {
		this.pickOption(domEvent, 'sizeValue', 'size');
	}
	handleColor(domEvent) {
		this.pickOption(domEvent, 'swatchValue', 'color');
	}
	// A size or colour pick writes its key and reports `<prefix>:option { name, value }`.
	pickOption(domEvent, stateKey, optionName) {
		const value = domEvent.detail?.data?.value;
		if (value === undefined || value === null) {
			return;
		}
		this.state[stateKey] = value;
		this.emit(`${this.eventPrefix()}:option`, {
			name: optionName,
			value,
		});
	}
	handleGallerySelect(domEvent) {
		const data = domEvent.detail?.data;
		if (!data) {
			return;
		}
		const index = data.index;
		if (!Number.isFinite(index) || !this.state.media[index]) {
			return;
		}
		this.state.mediaIndex = index;
		this.emit(`${this.eventPrefix()}:media`, {
			index,
			item: data.item,
		});
	}
	// The heart asks; the host writes favourite and reports under its own name.
	handleFavourite(domEvent) {
		domEvent?.stopPropagation();
		const next = this.state.favourite !== true;
		this.state.favourite = next;
		this.emit(`${this.eventPrefix()}:favourite`, {
			id: this.state.id,
			favourite: next,
		});
	}
	handleAction() {
		this.emit(`${this.eventPrefix()}:action`, {
			id: this.state.id,
			icon: this.state.actionIcon,
		});
	}
	/**
	 * Names the quantity stepper. The same object comes back while the name holds,
	 * so the stepper's aria does not change on every patch.
	 * @returns {{label: string}} Screen-reader name.
	 */
	quantityAria() {
		this.quantityAriaCache = stableAria(this.quantityAriaCache, 'Quantity');
		return this.quantityAriaCache;
	}
}
