/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `project-banner`,
	tag: `ui-project-banner`,
	className: `UIProjectBanner`,
	dirName: `project-banner`,
	version: `1.2.3`,
	description: `A project's banner: a background that fills the box, with the project logo in its middle in a rounded frame with the shared art edge and a soft drop. Each picture is a CSS background at cover, centered, and can be contained or tiled. Marks slotted under badges, such as the project's work in hand, lie over its top start corner as art marks. Both pictures fade in once they load, and inside a ui-tiles tile the banner drifts closer and the logo rises while the tile is under the pointer or has the keys. A press passes through to what lies under it, such as the tile's link.`,
	category: `base>media>titles`,
	tags: [
		`project`,
		`banner`,
		`logo`,
		`cover`,
		`tile`,
		`art`,
	],
	examples: [
		{
			title: `Basic`,
			html: `<ui-project-banner
  .state.banner=\${this.state.banner}
  .state.logo=\${this.state.logo}></ui-project-banner>`,
			js: `static state = {
  banner: '/images/tile1.jpg',
  logo: '/images/techno-mino.png',
};`,
		},
		{
			title: `A tile's media, with a task tag`,
			html: `<ui-tiles .state.items=\${this.state.projects} .state.label=\${'Projects'}>
  <ui-project-banner slot="media-uwc" .state.banner=\${this.state.banner} .state.logo=\${this.state.logo}>
    <ui-icon-tag slot="badges" .state.icon=\${'list-todo'} .state.iconLabel=\${'Tasks in hand'} .state.text=\${'3'} .state.tooltip=\${'3 tasks in hand'} .state.tone=\${'info'} .state.size=\${'sm'}></ui-icon-tag>
  </ui-project-banner>
</ui-tiles>`,
			js: `// fullWidth media lets the banner touch the tile's top and sides.
static state = {
  banner: '/images/tile1.jpg',
  logo: '/images/techno-mino.png',
  projects: [
    {
      id: 'uwc',
      heading: 'uwc',
      href: '#uwc',
      description: 'Native web components with reactive state and themes.',
      fullWidth: 'media',
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `banner`,
			type: `string`,
			default: `''`,
			description: `The picture that fills the box as its background. Empty leaves the logo on a plain wash.`,
			sample: `/images/tile1.jpg`,
		},
		{
			name: `logo`,
			type: `string`,
			default: `''`,
			description: `The logo, in a rounded frame in the middle of the banner. The frame's 1px border is the art edge's dark line, so the logo stops inside it. Empty shows the banner alone.`,
			sample: `/images/techno-mino.png`,
		},
		{
			name: `bannerSize`,
			type: `string`,
			default: `''`,
			description: `How the banner fills its box. Empty is cover. contain and auto are the other fits, and a length such as 12rem tiles when bannerRepeat is repeat.`,
		},
		{
			name: `bannerPosition`,
			type: `string`,
			default: `''`,
			description: `Where the banner sits in its box. Empty is center.`,
		},
		{
			name: `bannerRepeat`,
			type: `string`,
			default: `''`,
			description: `How the banner repeats. Empty does not repeat. repeat tiles it.`,
		},
		{
			name: `logoSize`,
			type: `string`,
			default: `''`,
			description: `How the logo fills its frame. Empty is cover.`,
		},
		{
			name: `logoPosition`,
			type: `string`,
			default: `''`,
			description: `Where the logo sits in its frame. Empty is center.`,
		},
		{
			name: `logoRepeat`,
			type: `string`,
			default: `''`,
			description: `How the logo repeats. Empty does not repeat. repeat tiles it.`,
		},
	],
	slots: [
		{
			name: `badges`,
			description: `Marks over the banner's top start corner, such as a ui-icon-tag of the tasks in hand. Each is drawn as an art mark (data-art-marks): light ink on a dark frosted ground. A mark keeps its own press, so its tooltip opens.`,
		},
	],
	cssVars: [
		{
			name: `--project-banner-logo-size`,
			default: `clamp(2.75rem, 48%, 6.5rem)`,
			description: `The logo frame's side. It follows the banner's height within those bounds.`,
		},
		{
			name: `--tiles-active`,
			default: `0`,
			description: `Read, not set: 1 while the banner's ui-tiles tile is under the pointer or has the keys. The banner then drifts 6% closer and the logo rises a step with a brighter inner line.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Size`,
			body: `With nothing that sizes it the banner is as wide as its container and a third as tall (aspect-ratio 3 / 1). Each picture is a background that takes the whole of its box (inline-size and block-size 100%), so a picture of another ratio still covers it. The default is cover, centered, with no repeat. bannerSize, bannerPosition and bannerRepeat change the banner, and logoSize, logoPosition and logoRepeat change the logo: contain fits the picture inside, and repeat tiles it. In a ui-tiles media cell with fullWidth media the banner fills the cell exactly.`,
		},
		{
			title: `Motion`,
			body: `Each picture shows once its own address has loaded: the banner fades in, and the logo's frame grows in on the lead clock. A new address hides the old picture until the new one loads. Inside ui-tiles the banner reads --tiles-active, so it drifts closer and the logo rises while its tile is active, and settles back when it is not.`,
		},
		{
			title: `Words`,
			body: `Both pictures are decoration (alt is empty): the words that name the project sit beside the banner, such as the tile's title. The banner takes no press, so a press anywhere on it follows the tile's link; only the badges take the pointer.`,
		},
	],
	related: [
		`ui-tiles`,
		`ui-poster`,
		`ui-icon-tag`,
		`ui-hero-profile`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `bdce965604ba6012d8f068898402ba6bfd6cb4a7c2ae3d24218d01e6c2a05985`,
			'index.css': `76a3fa01490813aee45d75ab1029de90f7413f47465ef736c203737ffb325189`,
			'index.js': `4fc9e78ba36bec7e66eed212373d20805d622e69eae07f23d6fe9e5d9e573524`,
			'manifest.js': `e7b78d7ce43b88384dbcfa0145e7a9ef44a9c2f270520436bbc42d0c6d32d054`,
		},
	},
};
export default manifest;
