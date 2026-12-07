/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `block-ui`,
	tag: `ui-block-ui`,
	className: `UIBlockUi`,
	dirName: `block-ui`,
	version: `1.1.2`,
	description: `Blocks interaction over a section or the whole page, and can lock that same overlay with a padlock. inert is set on the PANEL, never the host. The preset tag ui-lock-ui is this component with locked defaulted true.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-block-ui .state.blocked=\${this.state.blocked} @block-ui:change=\${this.handleBlock}>
  <p>The form sits under the block.</p>
  <ui-spinner slot="overlay"></ui-spinner>
</ui-block-ui>`,
			js: `// block-ui:change detail.data is blocked, fullScreen.
static state = {
  blocked: true,
  busy: true,
};
handleBlock(domEvent) {
  this.state.busy = domEvent.detail.data.blocked;
}`,
		},
		{
			title: `Lock`,
			html: `<ui-lock-ui
  .state.reason=\${this.state.reason}
  .state.locked=\${this.state.locked}
  .state.unlockable=\${true}
  @lock-ui:unlock-request=\${this.handleUnlock}>
  <p>The form sits under the lock.</p>
</ui-lock-ui>`,
			js: `// lock-ui:unlock-request detail.data is reason.
static state = {
  reason: 'Editing is closed',
  locked: true,
};
handleUnlock(domEvent) {
  this.state.reason = domEvent.detail.data.reason;
  this.state.locked = false;
}`,
		},
	],
	attributes: [
		{
			name: `blocked`,
			type: `boolean`,
			default: `false`,
			description: `Busy veil. The PANEL is inert and the 55% scrim paints. Independent of locked.`,
		},
		{
			name: `fullScreen`,
			type: `boolean`,
			default: `false`,
			description: `When blocked or locked, the overlay is a manual popover and the scrim locks scroll.`,
		},
		{
			name: `locked`,
			type: `boolean`,
			default: `false`,
			description: `Padlock over the element. The PANEL is inert. ui-lock-ui defaults this to true.`,
		},
		{
			name: `reason`,
			type: `string`,
			default: `''`,
			description: `Optional short text under the padlock. Renders only when set.`,
		},
		{
			name: `unlockable`,
			type: `boolean`,
			default: `false`,
			description: `When true the padlock is a button and emits lock-ui:unlock-request. When false the glyph is aria-hidden and the overlay is labelled Locked.`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `Content inside the panel.`,
			sample: `<ui-text .state.text=\${'The form sits under the block.'}></ui-text>`,
		},
		{
			name: `overlay`,
			description: `Optional overlay chrome. Replaces the default padlock in both modes. Empty while only blocked = scrim only.`,
		},
	],
	cssVars: [
		{
			name: `--block-ui-scrim`,
			default: `color-mix(in oklab, var(--background-panel, canvas) 55%, transparent)`,
			description: `Busy veil. Paints when blocked is set and locked is not.`,
		},
		{
			name: `--lock-ui-scrim`,
			default: `color-mix(in oklab, var(--background-panel, canvas) 12%, transparent)`,
			description: `Lock veil, much lighter than the busy scrim. Wins whenever locked is set, including when blocked is also set. 12% of --background-panel.`,
		},
	],
	events: [
		{
			name: `block-ui:change`,
			data: {
				blocked: `boolean`,
				fullScreen: `boolean`,
			},
		},
		{
			name: `lock-ui:unlock-request`,
			data: {
				reason: `string`,
			},
		},
	],
	sections: [
		{
			title: `Not a layer`,
			body: `The overlay is a blocking busy veil, not a user-dismissable surface. Escape does not close it, and it does not register on the layer stack. fullScreen still uses a manual popover so the veil covers the viewport.`,
		},
		{
			title: `Lock mode`,
			body: `locked and blocked are independent. Either one inerts the PANEL and shows the overlay. fullScreen with either flag promotes the overlay to a manual popover, and the scrim locks scroll through the core counter.

When both are set, the lock presentation wins the scrim and the padlock. Busy is transient; the lock is the state a reader has to see, and the 55% veil would hide it. data-blocked still reflects, and block-ui:change still reports the busy flag. The padlock does not clear itself: unlockable emits lock-ui:unlock-request { reason } and the consumer decides.

The preset tag ui-lock-ui is a one-line subclass (locked defaults true). registerTagAliases(['ui-lock-ui'], 'ui-block-ui') points the resolver at this module. A slotted overlay replaces the padlock in both modes.

The padlock fades and scales in (0.85 to 1) over --duration-fast and --ease-out. Reduced motion collapses that token, so the entrance is instant. fullScreen promotes that same overlay to a manual popover so it covers the viewport; a query container on an ancestor would otherwise trap position:fixed.`,
		},
		{
			title: `Scope`,
			body: `blocked, fullScreen, and optional overlay content. One block-ui:change { blocked, fullScreen } event reports both directions. Stacking uses the --z-index-* tokens. The lock, the reason, and ui-lock-ui are part of it too.`,
		},
		{
			title: `inert gotcha`,
			body: `this.setInert() on a shadow HOST suppresses pointerdown across the entire shadow subtree. The overlay lives in that subtree, so the host is never inerted. The PANEL carries inert while blocked or locked. fullScreen shows that overlay as a manual popover. The scrim inside it is ui-backdrop: contained over a region, fixed and lockScroll when fullScreen, dismissable false, blurred false. --backdrop-color is --block-ui-scrim, or --lock-ui-scrim when locked. Those two tokens stay the public inputs. The node stays in the shadow, so the overlay slot still assigns. A portal would orphan that slot.`,
		},
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `894eec84f738e89aa62d7fb7790547aec866f3ae7568139a534b8505f45ac2a4`,
			'index.css': `7073aeafcbca9265cea81832930d498bc56308b28fd843aaf3cfa337f7e655a5`,
			'index.js': `3ee9b976b0bad725cd26154637d2016480cb6ce23023b4f6312729a3d6b2b618`,
			'manifest.js': `479ab7ef84b388c80ddaa03d53489de62d26841d8e96b2a55f66659376cf862e`,
		},
	},
};
export default manifest;
