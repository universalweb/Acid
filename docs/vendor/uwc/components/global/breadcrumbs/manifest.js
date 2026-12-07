/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `breadcrumbs`,
	tag: `ui-breadcrumbs`,
	className: `UIBreadcrumbs`,
	dirName: `breadcrumbs`,
	version: `1.1.6`,
	description: `The path to the current page as links, with the page itself last (aria-current). A text or icon separator, dropdown crumbs, and a collapsed middle behind an ellipsis menu, by count (maxItems) or automatically when the trail would overflow. follow paints the router trail instead, with an optional root crumb. currentLabel renames the last crumb once its title is known.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-breadcrumbs
  .state.items=\${this.state.trail}
  @breadcrumbs:select=\${this.handleCrumb}></ui-breadcrumbs>`,
			js: `// breadcrumbs:select detail.data is item, index, href. Cancel it to keep a link press on the page.
static state = {
  picked: '',
  trail: [
    {
      label: 'Home',
      href: '/',
      icon: 'house',
    },
    {
      label: 'Components',
      items: [
        {
          label: 'Themes',
          href: '/themes/',
        },
      ],
    },
    {
      label: 'Breadcrumb',
    },
  ],
};
handleCrumb(domEvent) {
  this.state.picked = domEvent.detail.data.href;
}`,
		},
		{
			title: `Live label`,
			html: `<ui-breadcrumbs
  .state.follow=\${true}
  .state.currentLabel=\${this.state.pageTitle}></ui-breadcrumbs>`,
			js: `// follow paints the route trail. A non-empty currentLabel renames the last crumb.
static state = {
  pageTitle: 'Bind vs wrap',
};`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Crumbs, first to current: { label, href?, icon?, items? } (optional id). items makes that crumb a dropdown of its children ({ label, href?, icon? }). The last crumb is the current page and never a link. While follow is true the component owns this array.`,
			sample: [
				{
					label: `Explorer`,
					href: `/explorer`,
				},
				{
					label: `Block 4821`,
					href: `/explorer/4821`,
				},
				{
					label: `Tx 0x9f3a…c2`,
				},
			],
			fields: [
				{
					name: `label`,
					type: `string`,
					description: `The crumb words.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `The link. The last crumb is the current page and is never a link.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A ui-icon name beside the words.`,
				},
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `Kept on the crumb key. Empty uses the position.`,
				},
				{
					name: `items`,
					type: `array`,
					optional: true,
					description: `Dropdown rows for this crumb. Each is label, href, and icon. The last crumb is never a dropdown.`,
				},
			],
		},
		{
			name: `follow`,
			type: `boolean`,
			default: `false`,
			description: `When true, items are rebuilt from routerStore.trail on every navigation. false leaves items to the caller.`,
		},
		{
			name: `currentLabel`,
			type: `string`,
			default: `''`,
			description: `While follow is on, a non-empty string is the last crumb's label. Empty keeps the route's own label. Manual items are left alone.`,
		},
		{
			name: `root`,
			type: `object`,
			default: `null`,
			description: `Optional first crumb while follow is on: { label, href?, icon? }. href defaults to /. Skipped when that href is already the head of the trail, so Home is not painted twice.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					description: `The first crumb while follow is on. Empty skips the root.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `The link. Empty is /.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `A ui-icon name beside the words.`,
				},
			],
		},
		{
			name: `interactive`,
			type: `boolean`,
			default: `true`,
			description: `false renders every crumb as text and drops hrefs from the menus (the preview uses it).`,
		},
		{
			name: `separator`,
			type: `string`,
			default: `''`,
			description: `A text separator such as '/' or '·'. Empty uses separatorIcon.`,
		},
		{
			name: `separatorIcon`,
			type: `string`,
			default: `'chevron-right'`,
			description: `Lucide name of the icon separator. Mirrored in RTL.`,
		},
		{
			name: `maxItems`,
			type: `number`,
			default: `0`,
			description: `The most crumbs shown. Past it the trail shows the first crumb, an ellipsis menu of the middle, and the last maxItems − 1. 0 is no cap; the smallest cap is 2.`,
		},
		{
			name: `collapse`,
			type: `string`,
			default: `'auto'`,
			description: `auto also collapses the middle when the trail would overflow its box, keeping as many trailing crumbs as fit. none never collapses by width and wraps instead. Any other word neither fits the box nor wraps.`,
			values: [`auto`, `none`],
		},
		{
			name: `ramp`,
			type: `boolean`,
			default: `false`,
			description: `Progressive brightness from the first crumb to the current page.`,
		},
		{
			name: `ellipsisLabel`,
			type: `string`,
			default: `'Show hidden pages'`,
			description: `Accessible name of the ellipsis menu trigger.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--breadcrumbs-index`,
			default: `0`,
			description: `Set per crumb while ramp is on: the crumb's position.`,
		},
		{
			name: `--breadcrumbs-count`,
			default: `1`,
			description: `Set per crumb while ramp is on: the last position.`,
		},
	],
	events: [
		{
			name: `breadcrumbs:select`,
			data: {
				item: `object`,
				index: `number`,
				href: `string`,
			},
		},
	],
	sections: [
		{
			title: `Collapse`,
			body: `The visible trail is derived when its inputs change, never per render: the head (the first crumb, or all of them), the ellipsis, and the tail. maxItems caps it by count. \`collapse: 'auto'\` also caps it by width: an invisible measuring trail renders every crumb at its natural width, a ResizeObserver on the host re-reads the box, and fittingCount (exported) keeps the first crumb, the ellipsis and as many trailing crumbs as fit, never fewer than the first and the current page. The measuring trail does not depend on the collapse it produces, so a resize cannot oscillate. Below even that, the current page truncates with an ellipsis.`,
		},
		{
			title: `Menus`,
			body: `The ellipsis and every dropdown crumb are ui-menu: a compact icon trigger (--menu-trigger-hit is --control-size-sm) and a plain-text trigger with a chevron (the menu's trigger part loses its button chrome). Rows keep the crumb's href, so a pick navigates like a link.`,
		},
		{
			title: `Routing`,
			body: `A crumb link click emits a cancelable breadcrumbs:select { item, index, href }. preventDefault stops the navigation so an app can route by hand; otherwise the link navigates (the core router already intercepts same-origin links). A menu pick emits the same event, informational only: the menu owns its link rows. menu:select stops at the trail, so breadcrumbs:select is the one event to listen for. follow reads the router's published trail (the matched route plus each parent id, root first). Put the component anywhere under the app shell; the shell's router already writes that store, so the crumbs repaint on navigation without the shell pushing items. A route sets parent to another route id, label for the crumb text (id is the fallback), and icon optionally. currentLabel replaces that last label when the page's own title arrives later. Empty leaves the route label. The component does not write the trail.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `311c69d41f63516fdcfdf2bc609d17660f40ab81827abf61f30a279cf78f5a3b`,
			'index.css': `e7c32b520a2b9755c4086129d610ef831d836f05f0873f6f2ae30c9390913f71`,
			'index.js': `7c85f86417ae1ad56c54649c46fdd752d217c28fa397372d6981d3b608536246`,
			'manifest.js': `ab9eaa7201a3ffe1fac9e771b556bfc19ef8afa41e9e426b020b2037ccd905a6`,
		},
	},
};
export default manifest;
