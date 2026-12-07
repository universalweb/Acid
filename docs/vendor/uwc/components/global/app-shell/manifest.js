/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `app-shell`,
	tag: `app-shell`,
	className: `AppShell`,
	dirName: `app-shell`,
	version: `1.1.1`,
	description: `The frame of an app page: it routes, follows the viewport, and keeps one failing part from breaking the page. URL routing is opt-in, and it holds the two page-global notice hosts.`,
	examples: [
		{
			title: `Basic`,
			html: `<app-shell>
  <main>
    <button type="button" @click=\${this.handleSave}>Save</button>
  </main>
</app-shell>`,
			js: `// notify detail.data is the notice: heading, message. The shell's inbox shows it.
// One shell per page, at its root. A root view that extends AppShell is that shell; a second one doubles every toast.
handleSave() {
  this.emit('notify', {
    heading: 'Saved',
    message: 'The note is saved.',
  });
}`,
		},
		{
			title: `A brief toast`,
			html: `<app-shell>
  <main>
    <button type="button" @click=\${this.handleCopy}>Copy</button>
  </main>
</app-shell>`,
			js: `// toast:notify detail.data is title, message, itemType. The shell's toast shows it briefly.
handleCopy() {
  this.emit('toast:notify', {
    title: 'Copied',
    itemType: 'success',
  });
}`,
		},
		{
			title: `Routes`,
			html: `<nav data-direction="row" data-gap="sm">
  <a href="/">Home</a>
  <a href="/notes/ada">Ada</a>
</nav>
<p ?hidden=\${this.stores.router.activeView !== 'note'}>\${this.stores.router.params.id}</p>`,
			js: `// extends AppShell
// A plain anchor changes the route. this.navigate('note', { id: 'bea' }) does it from script.
static routes = [
  {
    id: 'home',
    path: '/',
    view: 'home',
    label: 'Home',
  },
  {
    id: 'note',
    path: '/notes/:id',
    view: 'note',
    label: 'Note',
  },
];`,
		},
	],
	attributes: [],
	slots: [],
	cssVars: [],
	events: [],
	methods: [
		{
			name: `navigate`,
			params: [
				{
					name: `target`,
					type: `string`,
					description: `The route id.`,
				},
				{
					name: `params`,
					type: `object`,
					optional: true,
					description: `The route params. Omit it for none.`,
				},
				{
					name: `query`,
					type: `object`,
					optional: true,
					description: `The query string as an object. Omit it for none.`,
				},
			],
			returns: `object|null`,
			description: `Push a route from script. The route it opened, or null when the id is not a route.`,
		},
	],
	sections: [
		{
			title: `Page-global services`,
			body: `Every page mounts one app-shell so page-global services live in one place. Viewport reflection writes into globalState. A subclass that declares static routes becomes the routing host. Descendant renderError and lifecycleError are preventDefault'd so they do not freeze the page. <ui-notification> is the inbox with history, fed by notify. The listening <ui-toast> is brief feedback, fed by toast:notify. A second listening ui-toast doubles every toast.`,
		},
		{
			title: `Routing`,
			body: `A subclass that declares \`static routes\` becomes the routing host, as the Routes example does. The shell builds the router, makes it \`Router.primary\`, publishes the route before the first paint, starts it on mount, and stops it on disconnect, which releases \`Router.primary\`. A link painted before the router starts, such as a list's first page, builds its address with \`Router.primary.urlFor(id, params)\`. \`data-route-view\` on the host is the active view, so the subclass sheet can show one page with \`:host([data-route-view='note'])\`. \`this.stores.router\` holds \`activeView\`, \`params\`, \`query\` and \`trail\`. \`this.navigate(id, params)\` pushes a route from script. \`static routerConfig\` sets \`root\` and \`fallback\`. \`fallback\` is a route object. With none, an unknown address goes to the first route. The whole walk-through is the [routing guide](../../../library/guide/pages/routing.js).`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-18`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `2f6693db951ae719a2457eee58a5a9792ca187210c3a562b762caa4f8518dbff`,
			'index.css': `9f7809b96f841b2f61c60f611ff6443e9807cba3f35bc86b0e57fca9dbb166fa`,
			'index.js': `5c38a600112df9a99df8e09b8594a136094ac9e7b44d201c4adb69b84fe8fdb6`,
			'manifest.js': `13052743a094a703224e737efea60d998770635df6464841d347f5896670b348`,
		},
	},
};
export default manifest;
