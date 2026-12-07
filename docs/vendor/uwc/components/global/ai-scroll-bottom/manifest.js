/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-scroll-bottom`,
	tag: `ui-ai-scroll-bottom`,
	className: `UIAiScrollBottom`,
	dirName: `ai-scroll-bottom`,
	version: `1.2.2`,
	description: `A jump control for a log that has scrolled up: ui-scroll-to's chat preset, a size smaller. Every ui-scroll-to option is its own, the glass face and the animated enter and exit included. sticky parks it at its parent's bottom end and hides it until the log leaves the bottom; static always shows it. A press emits ai-scroll-bottom:click, then scroll-to:click.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-ai-scroll-bottom
  .state.position=\${'static'}
  @ai-scroll-bottom:click=\${this.handleJump}></ui-ai-scroll-bottom>`,
			js: `// ai-scroll-bottom:click detail.data is direction.
// visible is not read. ui-scroll-to's scroll gate decides when a sticky button shows.
static state = {
  jumped: false,
};
handleJump(domEvent) {
  this.state.jumped = true;
}`,
		},
		{
			title: `Sticky`,
			html: `<ui-ai-scroll-bottom
  .state.position=\${'sticky'}
  .state.threshold=\${80}
  .state.scrollSelector=\${'.log'}></ui-ai-scroll-bottom>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `text`,
			type: `string`,
			default: `'Jump to latest'`,
			description: `The button label.`,
		},
		{
			name: `direction`,
			type: `string`,
			default: `'bottom'`,
			description: `The edge the button jumps to. The arrow turns to face it. Any other word is top.`,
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
			name: `size`,
			type: `string`,
			default: `'sm'`,
			description: `A size under ui-scroll-to's md, for a log's corner. Empty is md. Any other word is set on the face.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `position`,
			type: `string`,
			default: `'sticky'`,
			description: `The park. sticky, the preset default, parks as bottom-end: the host holds the button at its parent's bottom end and hides it near the bottom. bottom-start, top-end, top-start, center-end and center-start park in the parent the same way. static always shows the button inline. Any other word is bottom-end.`,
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
			name: `edgeFade`,
			type: `boolean`,
			default: `false`,
			description: `Off: the button leaves on its own exit at the threshold. true fades it toward the bottom as ui-scroll-to does.`,
		},
		{
			name: `threshold`,
			type: `number`,
			default: `48`,
			description: `Pixels from the bottom before a sticky button appears.`,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `ai-scroll-bottom:click`,
			data: {
				direction: `string`,
			},
		},
		{
			name: `scroll-to:click`,
			data: {
				direction: `string`,
			},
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
					description: `The log the button jumps in. Omit it to clear the target.`,
				},
			],
			returns: `void`,
			description: `Point the button at a log. Call it when the log is inside a shadow tree, where a selector cannot see it.`,
		},
	],
	sections: [
		{
			title: `Notes`,
			body: `A subclass of ui-scroll-to, so every ui-scroll-to option, token and method is its own, and its face is ui-scroll-to's glass. Only the defaults above differ: direction, text, size, position, edgeFade and threshold. icon, tone, scrollSelector, adaptive, shape, tooltip, tooltipPlacement, gated, smooth, disabled and the rest read as ui-scroll-to's manifest says. The button grows in on a spring as the log leaves the bottom and shrinks away as it returns. A press emits \`ai-scroll-bottom:click\` { direction }, then ui-scroll-to's cancelable \`scroll-to:click\`, which scrolls the log unless prevented. Words are text (default "Jump to latest").`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `57fe60b3b9fe0c880ca6bd487fa96dbf9b3dc6b000cdf38547ad0bd93d5d71fc`,
			'index.css': `89211ad2289a4eb8330b4a499ce8e689c35bc87c880f4602973ea3f60119ee0b`,
			'index.js': `ea189e22263899b4c13089e280724f3db965cfab70341b2c14383bc52d34245e`,
			'manifest.js': `8e4b77bc0987806dbbe1485c70635198df3f276749e1b64661e1e5e391b9a33e`,
		},
	},
};
export default manifest;
