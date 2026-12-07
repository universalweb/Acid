/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `section-header`,
	tag: `ui-section-header`,
	className: `UISectionHeader`,
	dirName: `section-header`,
	version: `1.0.1`,
	description: `ui-section-header — the title row of a page section: a heading with a muted caption beside it, room for controls at the end, and a link to the whole list.`,
	category: `base>typography>text`,
	tags: [
		`heading`,
		`title`,
		`section`,
		`header`,
		`caption`,
		`see all`,
		`link`,
	],
	examples: [
		{
			title: `Heading, caption and a link`,
			html: `<ui-section-header
  .state.heading=\${'Continue watching'}
  .state.caption=\${'4 titles'}
  .state.actionLabel=\${'See all'}
  .state.actionHref=\${'/library/continue'}></ui-section-header>`,
			js: ``,
		},
		{
			title: `A control at the end`,
			html: `<ui-section-header .state.heading=\${'Episodes'} .state.caption=\${'Season 2'} .state.level=\${3}>
  <ui-button slot="end" .state.text=\${'Mark watched'} .state.leadicon=\${'check'} .state.variant=\${'ghost'}
    .state.size=\${'sm'}></ui-button>
</ui-section-header>`,
			js: ``,
		},
		{
			title: `The page handles the link`,
			html: `<ui-section-header
  .state.heading=\${'Reviews'}
  .state.actionLabel=\${'See all'}
  @section-header:action=\${this.handleAction}></ui-section-header>`,
			js: `// section-header:action detail.data is href, '' when the action has none.
static state = {
  expanded: false,
};
handleAction() {
  this.state.expanded = true;
}`,
		},
	],
	attributes: [
		{
			name: `heading`,
			type: `string`,
			default: `''`,
			description: `The section's title, in the h4 look. A long one is cut to the room it has.`,
			sample: `Continue watching`,
		},
		{
			name: `caption`,
			type: `string`,
			default: `''`,
			description: `A muted line beside the heading: a count, a hint. It drops under the heading when the two do not fit one line.`,
			sample: `4 titles`,
		},
		{
			name: `level`,
			type: `number`,
			default: `2`,
			values: [
				2,
				3,
				4,
				5,
				6,
			],
			description: `The heading's level in the page outline, 2 to 6, read by assistive technology. The look is the same at every level. Any other value is 2.`,
		},
		{
			name: `actionLabel`,
			type: `string`,
			default: `''`,
			description: `A link button at the end: See all. Empty leaves it out. A press fires section-header:action.`,
			sample: `See all`,
		},
		{
			name: `actionHref`,
			type: `string`,
			default: `''`,
			description: `Where the action goes. Empty keeps it a button for the page to handle.`,
			sample: `/library/continue`,
		},
		{
			name: `actionIcon`,
			type: `string`,
			default: `'arrow-right'`,
			description: `The icon after the action's label. Empty draws none.`,
		},
		{
			name: `surface`,
			type: `string`,
			default: `''`,
			values: [
				``,
				`glass`,
				`solid`,
			],
			description: `The row's own frame, so its words read over a picture or a tinted page. glass is the popup frost, solid the panel colour; either pads the row inside a hairline. Empty, and any other word, draw none. The words always take the legible drop.`,
		},
	],
	slots: [
		{
			name: `end`,
			description: `Controls before the action: a sort menu, a Mark watched button. The end keeps their width, and the heading gives way.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `section-header:action`,
			data: {
				href: `string`,
			},
		},
	],
	sections: [
		{
			title: `What it is for`,
			body: `The head of a block of a page: a shelf, a list of episodes or tracks, the reviews. ui-media-shelf, ui-episode-section, ui-track-section and ui-review-section draw their heads with it, so every section of a title page lines up the same way. ui-heading-row is a different thing: the bar of a drawer or a column, its heading centred and uppercase, with a close button.`,
		},
		{
			title: `Layout`,
			body: `One row: the titles take the room and the end hugs its controls. The titles wrap, so the caption drops under a heading that fills the line, and a heading longer than the row is cut. The header has no padding and no rule; the section around it places it. The heading carries role heading and aria-level, so the page outline reads it, whatever its look.`,
		},
		{
			title: `Parts`,
			body: `header, heading, caption and action. A component that draws its head with ui-section-header passes them on with exportparts, so a page styles them as that component's own.`,
		},
	],
	related: [
		`ui-media-shelf`,
		`ui-episode-section`,
		`ui-track-section`,
		`ui-review-section`,
		`ui-heading-row`,
		`ui-text`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `1629055f1ffa2e33600af8f8b55e38121538ab1ac261b2b4ad5b534e0018df1d`,
			'index.css': `5a5e1142d88ace745ffc7b4087e423d0fad1bc165bf09ec1e834ac34082d6585`,
			'index.js': `77d1dda49b2e9b43f49784e09ab6f28eb62c6be86cc7144611259cb13d2f34dd`,
			'manifest.js': `adab6c63d4fe860efbcddde92893081456c7d6a2a03fd7df6a8ce0c4bb9ff133`,
		},
	},
};
export default manifest;
