/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `rating`,
	tag: `ui-rating`,
	className: `UIRating`,
	dirName: `rating`,
	version: `1.1.8`,
	description: `ui-rating — a score out of a maximum, drawn as stars or as a number in a medallion, with an optional review count. It is read-only by default. interactive turns the stars into a slider that snaps to whole or half stars and sends rating:change.`,
	examples: [
		{
			title: `Score and rate`,
			html: `  <ui-rating .state.value=\${4.6} .state.count=\${352}></ui-rating>
  <ui-rating .state.value=\${5} .state.variant=\${'medallion'} .state.size=\${'sm'}></ui-rating>
  <ui-rating .state.value=\${this.state.score} .state.interactive=\${true} .state.precision=\${'full'}
    @rating:change=\${this.handleScore}></ui-rating>`,
			js: `  import { UIRating } from './index.js';
  const rating = new UIRating({ value: 3.5, interactive: true });
  rating.addEventListener('rating:change', (domEvent) => {
    console.log(domEvent.detail.data.value);
  });
  document.body.append(rating);`,
		},
	],
	attributes: [
		{
			name: `value`,
			type: `number`,
			default: `0`,
			description: `The score. It is held between 0 and max when drawn. 0 is unrated. A person and el.value both write it.`,
			sample: 4,
		},
		{
			name: `max`,
			type: `number`,
			default: `5`,
			description: `The number of stars. Below 1 or not a number is 5.`,
		},
		{
			name: `count`,
			type: `number`,
			default: `0`,
			description: `The number of reviews, shown in brackets after the score. 0 hides it.`,
			sample: 12,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `sm, md or lg. Any other value is md.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `variant`,
			type: `string`,
			default: `'stars'`,
			description: `stars draws the row of stars and the number. medallion draws the number alone in a disc, for a review byline. Any other value is stars.`,
			values: [`stars`, `medallion`],
		},
		{
			name: `showValue`,
			type: `boolean`,
			default: `true`,
			description: `The number beside the stars. false leaves it out, for a page that shows the score itself in large type. The spoken name keeps it.`,
		},
		{
			name: `interactive`,
			type: `boolean`,
			default: `false`,
			description: `True makes the stars a slider a pointer or the keyboard sets. It applies to the stars variant.`,
		},
		{
			name: `precision`,
			type: `string`,
			default: `'half'`,
			description: `half or full: the step a pointer and the arrow keys snap to. Any other word is half. A value set from code snaps the same way through el.value.`,
			values: [`half`, `full`],
		},
		{
			name: `label`,
			type: `string`,
			default: `'Rating'`,
			description: `The start of the spoken name, which reads Rating: 4.6 out of 5, 352 reviews.`,
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Form name. A named control publishes the score, and nothing while it is unrated.`,
		},
		{
			name: `required`,
			type: `boolean`,
			default: `false`,
			description: `The form rejects an unrated control. Zero is unrated.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Blocks the control. A disabled fieldset does the same through formDisabled.`,
		},
		{
			name: `formDisabled`,
			type: `boolean`,
			default: `false`,
			description: `Written when a parent fieldset is disabled. A page does not bind it.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `rating:change`,
		},
	],
	sections: [
		{
			title: `Read-only`,
			body: `The stars fill to the fraction of max that value is, so 4.6 of 5 fills most of the fifth star. The number follows the stars and the count follows the number. Assistive tech reads one image named from label, the score, max and the count. In the medallion variant the disc carries that same name.`,
		},
		{
			title: `Interactive`,
			body: `The stars take focus as a slider. A press sets the score from where it lands, mirrored in a right-to-left line. Right and Up add one step, Left and Down take one off, Home is 0 and End is max. rating:change carries { value } and is sent only when a person changes the score. The component writes value itself.`,
		},
		{
			title: `Form`,
			body: `Extends FormControl. The model is a number. Zero is unrated, so it is not filled, and required then sets valueMissing. The anchor is the track while interactive.`,
		},
		{
			title: `Notes`,
			body: `A review is a ui-card with a ui-credit in the header and a medallion rating as the header action. A score breakdown, five stars down to one, is ui-bar-list beside one ui-rating for the average.`,
		},
	],
	related: [
		`ui-bar-list`,
		`ui-credit`,
		`ui-card`,
		`ui-product-card`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `5726274103633c2d6e573f3444492c1c92d4677c9aec1cfaf6eb497f9a22ff7c`,
			'index.css': `af27da3e7cbc08541f58aa99d8413459978fe379b8b97d67985947311cffa1f5`,
			'index.js': `98e6ecfddcda0ce4806ce88c8311b3f9dfc275a2c6ed1b2709c8e592aeae5c88`,
			'manifest.js': `7a600ec7bed429472524ee161e9230be4554d7b6ae2ac9249b652884cc24de17`,
		},
	},
};
export default manifest;
