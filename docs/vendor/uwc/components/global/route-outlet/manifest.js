/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `route-outlet`,
	tag: `ui-route-outlet`,
	className: `UIRouteOutlet`,
	dirName: `route-outlet`,
	version: `1.0.3`,
	description: `Shows one view at a time, the one the current route names, and keeps each view for when it comes back. It mounts exactly one cached view instance from a key → class map. Explicit view wins; otherwise the routerStore activeView mirror.`,
	examples: [
		{
			title: `Store-driven`,
			html: `<ui-route-outlet
  .state.views=\${this.state.views}
  .state.fallback=\${'home'}
  @route-outlet:change=\${this.handleView}></ui-route-outlet>`,
			js: `// route-outlet:change detail.data is view, previous.
// app owns HomePage, ShopPage. Those are the app's own page classes.
// With no explicit view the outlet follows the router, then fallback.
static state = {
  views: {
    home: HomePage,
    shop: ShopPage,
  },
  shown: '',
};
handleView(domEvent) {
  this.state.shown = domEvent.detail.data.view;
}`,
		},
		{
			title: `Explicit view`,
			html: `<ui-route-outlet
  .state.views=\${this.state.views}
  .state.view=\${this.state.view}
  .state.fallback=\${'home'}
  @route-outlet:change=\${this.handleView}></ui-route-outlet>`,
			js: `// route-outlet:change detail.data is view, previous.
// app owns HomePage, ShopPage. Those are the app's own page classes.
// A non-empty view wins over the router.
static state = {
  views: {
    home: HomePage,
    shop: ShopPage,
  },
  view: 'shop',
  shown: '',
};
handleView(domEvent) {
  this.state.shown = domEvent.detail.data.view;
}`,
		},
	],
	attributes: [
		{
			name: `views`,
			type: `Record<string, unknown>`,
			default: `null`,
			description: `Key → WebComponent class. The template keeps one instance per class, so a view that returns keeps its state. An entry that is not a WebComponent class is skipped and the fallback is used.`,
		},
		{
			name: `view`,
			type: `string`,
			default: `''`,
			description: `Explicit lookup key. Non-empty wins over the store mirror.`,
		},
		{
			name: `fallback`,
			type: `string`,
			default: `''`,
			description: `Key used when the requested key is missing from views.`,
		},
		{
			name: `routeView`,
			type: `string`,
			default: `''`,
			description: `Mirror of routerStore.activeView. The outlet writes it from the router. A page does not bind it.`,
			derived: true,
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `route-outlet:change`,
			data: {
				view: `string`,
				previous: `string`,
			},
		},
	],
	sections: [
		{
			title: `Key policy`,
			body: `One reader: \`view || routeView\`. A non-empty \`view\` is the host's key (docs gallery binds a derived category). An empty \`view\` uses the outlet's \`routerStore.activeView\` mirror (viat). Each value in \`views\` is a WebComponent class. The template mounts \`resolvedViewClass\` and keeps one instance per class. An entry that is not a WebComponent class is skipped and the fallback class is used. The host box is \`display: contents\` so the mounted view is a layout child of whatever wraps the outlet.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `781d14b09a525b73f0260b39623afba5e33c236c0dd4648babcea5d31e60de64`,
			'index.css': `229419607d31c21c8f0710301f700b7499fe2c55d9881da560fa7f1667bd8884`,
			'index.js': `a2cffd3a6a3ffc58448ed132e645cbafde87290117ce31a3de8fa05ff56b60fc`,
			'manifest.js': `c70af505be88c2ddd0be174e63ebde3768c2763413cca2e69ef1d038a29c2059`,
		},
	},
};
export default manifest;
