/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `marquee`,
	tag: `ui-marquee`,
	className: `UIMarquee`,
	dirName: `marquee`,
	version: `1.0.2`,
	description: `A strip that scrolls its items sideways on its own, in a seamless loop, for logo walls, tickers and live feeds. The items are laid out as many times as the view needs. The copies are aria-hidden, their links leave the tab order, and app content in a copy is inert. One loop keeps its pixel offset when the strip resizes, a picture loads or an item arrives. The pause button shows a pressed state, and a pause sticks. A pointer over it slows it to a stop (pauseOnHover). Keyboard focus holds it and brings the focused item into view. An item that arrives or leaves waits until the rows it moves are out of view, then lands with the rows in view held still. An edit lands at once. When no lap has room it lands at once and the rows glide. Reduced motion is read when it connects, and followed live when the app loads the environment module: one copy, no loop, a strip that scrolls with arrows.`,
	category: `base>media>carousels`,
	tags: [
		`marquee`,
		`ticker`,
		`logos`,
		`feed`,
		`loop`,
		`scroll`,
	],
	examples: [
		{
			title: `Logos`,
			html: `<ui-marquee
  .state.items=\${this.state.logos}
  .state.size=\${'lg'}
  .state.gap=\${'xl'}
  .state.speed=\${36}
  .state.aria=\${{ label: 'Built with' }}></ui-marquee>`,
			js: `static state = {
  logos: [
    { id: 'github', icon: 'github', label: 'GitHub' },
    { id: 'installation0', icon: 'smile', label: 'Installation0' },
    { id: 'docker', icon: 'docker', label: 'Docker' },
    // A picture: { id: 'acme', src: '/logos/acme.svg', alt: 'Acme' }
  ],
};`,
		},
		{
			title: `Ticker`,
			html: `<ui-marquee
  .state.items=\${this.state.quotes}
  .state.speed=\${56}
  .state.aria=\${{ label: 'Market prices' }}></ui-marquee>`,
			js: `static state = {
  quotes: [
    { id: 'aapl', label: 'AAPL', value: '231.48', delta: 1.24 },
    { id: 'msft', label: 'MSFT', value: '442.10', delta: -0.62 },
    // invert: true when a fall is good, such as a cost.
  ],
};`,
		},
		{
			title: `Live feed`,
			html: `<ui-marquee
  .state.items=\${this.state.headlines}
  .state.aria=\${{ label: 'Latest news' }}></ui-marquee>
<ui-button .state.text=\${'Add a headline'} @button:click=\${this.handleAddHeadline}></ui-button>`,
			js: `// A new array: the strip keeps its place, and the headline joins the end of the loop.
static state = {
  headlines: [
    {
      id: 'n1',
      badge: 'Live',
      tone: 'danger',
      text: 'Release 4.2 ships the new scheduler',
      time: Date.now(),
      href: '/news/release-4-2',
    },
  ],
  added: 0,
};
handleAddHeadline() {
  const count = this.state.added + 1;
  this.state.added = count;
  this.state.headlines = [
    ...this.state.headlines,
    {
      id: \`added-\${count}\`,
      badge: 'New',
      tone: 'info',
      text: \`Headline \${count} joins the end of the loop\`,
      time: Date.now(),
    },
  ].slice(-9);
}`,
		},
		{
			title: `Cards`,
			html: `<ui-marquee
  class="testimonials"
  .state.items=\${this.state.testimonials}
  .state.itemComponent=\${UIQuote}
  .state.speed=\${32}
  .state.aria=\${{ label: 'What teams say' }}></ui-marquee>`,
			js: `// app owns UIQuote. The app imports it from uwc/quote/index.js, and each item is a quote's state.
static state = {
  testimonials: [
    { id: 'ada', text: 'We swapped three carousels for one strip.', attribution: 'Ada' },
    { id: 'lin', text: 'The pause button passed our audit.', attribution: 'Lin' },
  ],
};
/* CSS: a width for each card, so its words wrap.
.testimonials { --marquee-item-size: 20rem; } */`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `object[]`,
			default: `[]`,
			sample: [
				{
					id: `ada`,
					label: `Ada`,
				},
				{
					id: `bea`,
					label: `Bea`,
				},
				{
					id: `cal`,
					label: `Cal`,
				},
				{
					id: `dee`,
					label: `Dee`,
				},
				{
					id: `eli`,
					label: `Eli`,
				},
			],
			description: `The rows, in order. Each is a marquee item's fields, a plain string (its words), or the state of itemComponent. Give each an id so an append keeps the rows already drawn.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `The row key, so an append keeps the rows already drawn.`,
				},
				{
					name: `src`,
					type: `string`,
					optional: true,
					description: `A picture address.`,
				},
				{
					name: `alt`,
					type: `string`,
					optional: true,
					description: `The picture text.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A glyph.`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `A name.`,
				},
				{
					name: `badge`,
					type: `string`,
					optional: true,
					description: `A flag.`,
				},
				{
					name: `tone`,
					type: `string`,
					optional: true,
					description: `The flag tone.`,
				},
				{
					name: `text`,
					type: `string`,
					optional: true,
					description: `The words.`,
				},
				{
					name: `value`,
					type: `string|number`,
					optional: true,
					description: `A figure. A number is shown as written.`,
				},
				{
					name: `delta`,
					type: `number`,
					optional: true,
					description: `A signed change. Empty, or not a number, draws none.`,
				},
				{
					name: `suffix`,
					type: `string`,
					optional: true,
					description: `Words after the change.`,
				},
				{
					name: `invert`,
					type: `boolean`,
					optional: true,
					description: `The change reads the other way.`,
				},
				{
					name: `time`,
					type: `string|number`,
					optional: true,
					description: `A moment.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `A link.`,
				},
			],
		},
		{
			name: `speed`,
			type: `number`,
			default: `48`,
			description: `Pixels a second. Zero, a negative number or a value that is not a number is 48.`,
		},
		{
			name: `direction`,
			type: `string`,
			default: `'start'`,
			description: `start travels toward the inline start. end travels the other way. Any other word is start.`,
			values: [`start`, `end`],
		},
		{
			name: `gap`,
			type: `string`,
			default: `'lg'`,
			description: `The gap between items. Any other word is lg.`,
			values: [
				`none`,
				`2xs`,
				`xs`,
				`sm`,
				`md`,
				`base`,
				`lg`,
				`xl`,
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `The type and the logo height. Any other word is md.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `paused`,
			type: `boolean`,
			default: `false`,
			description: `The reader's pause. Pressed on the pause button. A pointer or focus leaving never resumes it.`,
		},
		{
			name: `pauseOnHover`,
			type: `boolean`,
			default: `true`,
			description: `A pointer over the strip slows it to a stop. false leaves the pointer free. Keyboard focus holds the strip either way.`,
		},
		{
			name: `controls`,
			type: `boolean`,
			default: `true`,
			description: `The pause button. false hides it. Reduced motion hides it too.`,
		},
		{
			name: `fade`,
			type: `boolean`,
			default: `true`,
			description: `The inline edges fade while the strip moves. false leaves them sharp.`,
		},
		{
			name: `itemComponent`,
			type: `Function`,
			default: `null`,
			description: `An app's element class, drawn for every item with the item as its state, in place of the face.`,
		},
		{
			name: `controlLabel`,
			type: `string`,
			default: `'Pause'`,
			description: `The pause button's name.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader names. label names the strip. The default name is Scrolling items.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The strip name. Empty keeps Scrolling items.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--marquee-fade-size`,
			default: `min(4rem, 12%)`,
			description: `The fade at each inline edge of the moving strip.`,
		},
		{
			name: `--marquee-logo-size`,
			default: `2rem`,
			description: `Logo height. sm, md and lg write 1.5rem, 2rem and 2.5rem on --marquee-size-logo. This overrides that step.`,
		},
		{
			name: `--marquee-item-size`,
			default: `auto`,
			description: `An app element's width. Unset, the content is as wide as itself.`,
		},
		{
			name: `--marquee-logo-rest-filter`,
			default: `grayscale(1)`,
			description: `A logo at rest. A pointer over the item clears it.`,
		},
		{
			name: `--marquee-logo-rest-opacity`,
			default: `0.72`,
			description: `A logo's opacity at rest. A pointer over the item raises it to 1.`,
		},
	],
	events: [
		{
			name: `marquee:toggle`,
			data: {
				paused: `boolean`,
			},
		},
	],
	sections: [],
	related: [
		`ui-marquee-item`,
		`ui-carousel`,
		`ui-scroll-area`,
		`ui-metric-delta`,
		`ui-badge`,
		`ui-time-ago`,
		`ui-quote`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `496c5d48702af7138894ec4b38c3776127aa43feb3031688e828b589d314f514`,
			'index.css': `0f98eae0d16370327d23583319b77ec82d9cb56b5de407d22ecec3a1518a06b0`,
			'index.js': `a3ff2e38153c4272f054970f663bb1390f2a044413508ad9edb44cedb940965e`,
			'manifest.js': `c6f3a2ed84d1d218966fec7c79d7a49c1385e81b142de6133e9fdd3633b9e57d`,
		},
	},
};
export default manifest;
