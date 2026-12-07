/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `history-buttons`,
	tag: `ui-history-buttons`,
	className: `UIHistoryButtons`,
	dirName: `history-buttons`,
	version: `2.0.1`,
	description: `Back and Forward buttons for the app's own history. Both are always drawn, so nothing around them shifts as history grows: a button with nowhere to go is disabled.`,
	category: `base>overlays>dialogs`,
	tags: [
		`back`,
		`forward`,
		`history`,
		`navigation`,
		`router`,
	],
	examples: [
		{
			title: `Basic`,
			html: `  <ui-history-buttons .state.size=\${'sm'} .state.words=\${this.state.words}></ui-history-buttons>`,
			js: `  // The buttons ask the app to step. The router answers router:back and router:forward.
  static state = {
    words: {
      back: 'Earlier',
      forward: 'Later',
    },
  };`,
		},
	],
	attributes: [
		{
			name: `size`,
			type: `string`,
			default: `'sm'`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
			],
			description: `The size of the buttons, an icon button's size.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'ghost'`,
			values: [
				`ghost`,
				`solid`,
				`outline`,
				`link`,
			],
			description: `The face of the buttons, an icon button's variant. Over a scrim, solid with circle and blur gives a round frosted face.`,
		},
		{
			name: `circle`,
			type: `boolean`,
			default: `false`,
			description: `True makes each button round.`,
		},
		{
			name: `blur`,
			type: `boolean`,
			default: `false`,
			description: `True frosts the face of each button, for a button over a picture or a scrim.`,
		},
		{
			name: `words`,
			type: `object`,
			default: `{}`,
			description: `The names of the two buttons, key by key over { back: 'Back', forward: 'Forward' }. They are the tooltips and what a screen reader says. A new object replaces the last whole, so pass every key you set.`,
			fields: [
				{
					name: `back`,
					type: `string`,
					optional: true,
					description: `The name of the Back button.`,
				},
				{
					name: `forward`,
					type: `string`,
					optional: true,
					description: `The name of the Forward button.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `router:back`,
		},
		{
			name: `router:forward`,
		},
	],
	methods: [
		{
			name: `handlePrev`,
			returns: `boolean`,
			description: `Ask the app to step back, the way a press on Back does. The request is cancelable: whoever answers it calls preventDefault, the router once it has moved. Returns false when something answered.`,
		},
		{
			name: `handleNext`,
			returns: `boolean`,
			description: `Ask the app to step forward, the same way. Returns false when something answered.`,
		},
	],
	sections: [
		{
			title: `Asking the router`,
			body: `The buttons hold no router. A press emits router:back or router:forward, a request that can be cancelled and that bubbles to the document. The router answers it once it has stepped, and anything nearer that wants the request can answer first. The router's store says where history can go: Back is enabled while canGoBack is true and Forward while canGoForward is true, and each is disabled otherwise. The buttons are the house step arrows, so they point the way the page reads.`,
		},
		{
			title: `Who holds them`,
			body: `A dialog draws the buttons on its backdrop, at its side or in its header, through its showNavigation state, and a window title bar draws them through its own. The pair always takes its room, so an owner draws its group around them whatever the history holds.`,
		},
	],
	related: [
		`ui-arrow-button`,
		`ui-dialog`,
		`ui-window-title-bar`,
		`ui-icon-button`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `e0e29be7c2738146071bdc2884ac27043a47042c3119abb39f9a9236cebf7030`,
			'index.css': `d59518c3e22f7b41d6efd7631d17f9aa21727bdf01f63df1141a008cf8f65945`,
			'index.js': `9d2721d5e2a7f9890652d52138b2924a44aefa59a1e8603c3a31870af5ef6975`,
			'manifest.js': `88dcc3a710858e1743b3ccc5792ca1af51c22271e57f7418f4fd83ab3b39a040`,
		},
	},
};
export default manifest;
