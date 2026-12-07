/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `scroll-to`,
	tag: `ui-scroll-to`,
	className: `UIScrollTo`,
	dirName: `scroll-to`,
	version: `1.5.1`,
	description: `ui-scroll-to — a floating scroll control for a container edge: top, bottom, start or end, one adaptive button that offers the far edge, or a pad of arrows per axis. Each arrow hides while its edge is already reached. This module also defines the corner presets ui-scroll-to-top, -bottom, -adaptive, -left, -right and -padding.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-scroll-to></ui-scroll-to>
  <ui-scroll-to .state.direction=\${'bottom'}></ui-scroll-to>
  <ui-scroll-to .state.adaptive=\${true}></ui-scroll-to>
  <ui-scroll-to .state.axes=\${'block'}></ui-scroll-to>
  <ui-scroll-to .state.axes=\${'all'} .state.cluster=\${false}></ui-scroll-to>
  <ui-scroll-to .state.position=\${'center-end'} .state.shape=\${'tab'}></ui-scroll-to>
  <ui-scroll-to-padding></ui-scroll-to-padding>
  <ui-scroll-to-top></ui-scroll-to-top>`,
			js: `  import { UIScrollTo } from './index.js';
  const host = new UIScrollTo({ direction: 'bottom' });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `direction`,
			type: `string`,
			default: `'top'`,
			description: `The edge one button scrolls to. Any other word is top.`,
			values: [
				`top`,
				`bottom`,
				`start`,
				`end`,
				`left`,
				`right`,
			],
		},
		{
			name: `adaptive`,
			type: `boolean`,
			default: `false`,
			description: `One button offers the far edge from the scroll position: near the bottom it offers top, near the top it offers bottom.`,
		},
		{
			name: `axes`,
			type: `string`,
			default: `''`,
			description: `Empty is one button. block is top and bottom, inline is start and end, all is four. pad and both are all. Any other word is one button.`,
			values: [
				``,
				`block`,
				`inline`,
				`all`,
			],
		},
		{
			name: `cluster`,
			type: `string`,
			default: `'auto'`,
			description: `auto packs the arrows into one corner while this is the only viewport-fixed scroll-to. cluster always packs. split puts each arrow on its own edge. true and always are cluster. false and edges are split. Any other word is auto.`,
			values: [
				`auto`,
				`cluster`,
				`split`,
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `The button's size. A pad's tracks step with it, so a smaller pad packs tighter. Empty is md. Any other word is set on the face.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `'neutral'`,
			description: `Passed to the ui-button. neutral is the glass face, themed by the --scroll-to-* tokens. primary is the solid ink disc. Empty is neutral. Any other word is set on the face.`,
			values: [
				`neutral`,
				`primary`,
				`success`,
				`danger`,
				`warning`,
				`subtle`,
				`muted`,
				`info`,
				`inherit`,
			],
		},
		{
			name: `shape`,
			type: `string`,
			default: `'circle'`,
			description: `circle is the disc. tab squares the wall side it hugs, taken from position. A pad's arrows stay discs. Any other word is circle.`,
			values: [`circle`, `tab`],
		},
		{
			name: `position`,
			type: `string`,
			default: `'bottom-end'`,
			description: `The park. static sits inline. Any other word is bottom-end.`,
			values: [
				`bottom-end`,
				`bottom-start`,
				`top-end`,
				`top-start`,
				`center-end`,
				`center-start`,
				`static`,
			],
			sample: `static`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `Glyph name. Empty keeps the arrow, turned toward the direction.`,
		},
		{
			name: `text`,
			type: `string`,
			default: `''`,
			description: `The button's name. Empty uses the direction's default words.`,
		},
		{
			name: `tooltip`,
			type: `string`,
			default: `''`,
			description: `The tooltip. Empty shows the button's name.`,
		},
		{
			name: `tooltipPlacement`,
			type: `string`,
			default: `''`,
			description: `Forced tooltip side. Empty points it inward from the parked corner. Any other word keeps the automatic placement.`,
			values: [
				``,
				`top`,
				`bottom`,
				`left`,
				`right`,
			],
		},
		{
			name: `topLabel`,
			type: `string`,
			default: `''`,
			description: `The pad's top arrow name. Empty uses Back to top.`,
			sample: `Back to top`,
		},
		{
			name: `bottomLabel`,
			type: `string`,
			default: `''`,
			description: `The pad's bottom arrow name. Empty uses Go to bottom.`,
			sample: `Go to bottom`,
		},
		{
			name: `startLabel`,
			type: `string`,
			default: `''`,
			description: `The pad's start arrow name. Empty uses Scroll to start.`,
			sample: `Scroll to start`,
		},
		{
			name: `endLabel`,
			type: `string`,
			default: `''`,
			description: `The pad's end arrow name. Empty uses Scroll to end.`,
			sample: `Scroll to end`,
		},
		{
			name: `scrollSelector`,
			type: `string`,
			default: `''`,
			description: `A light-DOM selector for the box to scroll. A shadow box uses setScrollTarget.`,
		},
		{
			name: `threshold`,
			type: `number`,
			default: `320`,
			description: `Pixels from an edge before the control shows; adaptive also reads it as the near-edge distance.`,
		},
		{
			name: `gated`,
			type: `boolean`,
			default: `true`,
			description: `The scroll position shows and hides the control. false always shows it at its park.`,
		},
		{
			name: `edgeFade`,
			type: `boolean`,
			default: `true`,
			description: `The control fades as it nears its edge and hides there. false leaves on its own exit at the threshold.`,
		},
		{
			name: `smooth`,
			type: `boolean`,
			default: `true`,
			description: `The scroll animates, and halts where it is when the reader presses Escape or scrolls. false jumps at once.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Disables the buttons.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--scroll-to-fill`,
			default: `color-mix(in oklab, var(--text-main) 10%, transparent)`,
			description: `The glass face's fill (the default neutral tone): a see-through wash of the page ink, frosted white on a dark ground. The light theme sets a dark ink glass.`,
		},
		{
			name: `--scroll-to-fill-hover`,
			default: `color-mix(in oklab, var(--text-main) 13%, transparent)`,
			description: `The glass face's fill under the pointer.`,
		},
		{
			name: `--scroll-to-border`,
			default: `color-mix(in oklab, var(--text-main) 22%, transparent)`,
			description: `The glass face's rim.`,
		},
		{
			name: `--scroll-to-color`,
			default: `var(--text-main)`,
			description: `The arrow's colour on the glass face. The light theme sets white, on its dark glass.`,
		},
		{
			name: `--scroll-to-glass-filter`,
			default: `var(--slight-glass-filter)`,
			description: `The blur over what passes behind the glass face, blur(3px) by default. 3px is the floor.`,
		},
		{
			name: `--scroll-to-shadow`,
			default: `var(--elevation-3, 0 14px 36px rgb(0 0 0 / 0.38))`,
			description: `The button's drop at rest.`,
		},
		{
			name: `--scroll-to-shadow-hover`,
			default: `var(--elevation-hover, 0 18px 42px rgb(0 0 0 / 0.45))`,
			description: `The button's drop under the pointer.`,
		},
	],
	events: [
		{
			name: `scroll-to:click`,
			data: {
				direction: `string`,
			},
		},
		{
			name: `scroll-to-top:click`,
		},
	],
	methods: [
		{
			name: `setScrollTarget`,
			params: [
				{
					name: `element`,
					type: `Element`,
					optional: true,
					description: `The box the control scrolls. Empty clears it.`,
				},
			],
			description: `Point the control at the element it scrolls. A host whose layout owns the scroll root passes that root.`,
		},
	],
	sections: [
		{
			title: `Directions and pads`,
			body: `direction is top, bottom, start (left in LTR) or end (right in LTR). adaptive flips one button from the scroll position: near the bottom it offers top, near the top it offers bottom, and the same for start and end. axes makes a pad: block (top and bottom), inline (start and end) or all (four); empty axes is a single button. Each pad button hides on its own when its edge is reached and returns as you scroll away.`,
		},
		{
			title: `Cluster`,
			body: `cluster packs every visible arrow into the position corner. The default, auto, clusters when this is the only live scroll-to whose containing block is the viewport; two or more viewport-fixed hosts put each arrow on its own edge. A scroll-to parked inside a transformed, contained or size-container panel does not compete for viewport corners and does not count. cluster true or 'cluster' always packs; false or 'split' always splits.`,
		},
		{
			title: `Shape, glyph and visibility`,
			body: `shape is circle (the default disc) or tab: square on the wall it hugs and rounded on the outer side, with the flat side derived from position. The default tone, neutral, is a glass face: a see-through wash of the ink with a rim and a 3px blur, each part a --scroll-to-* token; primary is the solid ink disc. The default glyph is arrow-up, rotated per direction through --ui-button-icon-rotate; a custom icon opts out. gated (default true) is scroll visibility; the button grows in on a spring as it appears and shrinks and fades away as it leaves, and the box stays displayed until that exit lands. gated false keeps the park and always shows the control, for a caller that cancels scroll-to:click and runs its own action. scroll-to:click is cancelable: prevent it to take the click without scrolling. scroll-to-top:click is also emitted when the direction resolves to top.`,
		},
		{
			title: `Tooltips`,
			body: `Tooltips point inward from the parked corner (an end-anchored arrow tips left, a start-anchored one tips right) through the tooltipPlacement behaviour on the button. tooltipPlacement state overrides it, and position static keeps the automatic placement. Button words are text; empty uses the direction default. Pad words: topLabel, bottomLabel, startLabel, endLabel.`,
		},
		{
			title: `Scroll container`,
			body: `First match wins: an explicit element through .scrollTarget= or setScrollTarget(element); the CSS selector in scrollSelector (document or light DOM only); the scrollable ancestor of the scroll-lock target when that target is not the document; the scrollable ancestor of this host; then document.scrollingElement. The page's scroller fires its scroll at the document, so the control listens there (scrollEventTarget). A container with nothing to scroll still hides the control. A ResizeObserver on the target and its children re-syncs when content grows after first paint, and every viewport:resize re-syncs too, since a window that only changes height resizes no box on the page: the arrows show, hide, fade and pack for the window's new size as it changes.`,
		},
		{
			title: `Corner presets`,
			body: `ui-scroll-to-top, ui-scroll-to-bottom, ui-scroll-to-adaptive, ui-scroll-to-left, ui-scroll-to-right and ui-scroll-to-padding (axes all) are defined by this module and seed the common corner parks; the middle of an edge is position center-start or center-end on ui-scroll-to. The resolver reaches them through registerTagAliases, so they have no folders of their own.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `2e94dce2e9e6e932cd86d0ded1bc140af91d930d9041637adf599e20ae33a432`,
			'index.css': `702fbe0e0220da3037f1ed3e1e37b8c08ea5c6dd214aff11176ceb9b78b04eb6`,
			'index.js': `b3ea99f71bf9c0cf83274573e4faa4d2ab510b874240c4e473c5fb33cfccfb37`,
			'manifest.js': `e4ad301d521b517ceef4ec5006876c1563e03818b5a38507f3098dcb391e1a27`,
		},
	},
};
export default manifest;
