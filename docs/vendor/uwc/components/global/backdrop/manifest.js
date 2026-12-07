/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `backdrop`,
	tag: `ui-backdrop`,
	className: `UIBackdrop`,
	dirName: `backdrop`,
	version: `1.1.1`,
	description: `The one layer behind an overlay. It dims and blurs the page, blocks interaction underneath, and reports pointer intent. It never closes anything, never handles keys, and never takes focus.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-backdrop .state.open=\${open} .state.lockScroll=\${true}
    @backdrop:dismiss=\${this.closeOverlay}></ui-backdrop>`,
			js: `  import { UIBackdrop } from './index.js';
  const host = new UIBackdrop({ open: true, dismissable: true, lockScroll: true });
  host.addEventListener('backdrop:dismiss', () => {
    host.state.open = false;
  });
  document.body.append(host);`,
		},
	],
	attributes: [
		{
			name: `open`,
			type: `boolean`,
			default: `false`,
			description: `The attribute and the state key are the same value. Enter fades opacity in via @starting-style. Exit stays painted until that transition ends.`,
			trigger: true,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'dim'`,
			values: [`dim`, `clear`],
			description: `dim (default) paints --backdrop-color and the blur. clear is a transparent click-catcher and ignores blur.`,
		},
		{
			name: `blurred`,
			type: `boolean`,
			default: `true`,
			description: `true blurs the page behind by --backdrop-blur. false dims with no blur, so the page behind stays sharp. tone clear paints nothing either way. Named blurred because HTMLElement.blur is the focus method.`,
		},
		{
			name: `dismissable`,
			type: `boolean`,
			default: `true`,
			description: `When true, a real backdrop click emits backdrop:dismiss after backdrop:click. When false the click is absorbed and only backdrop:click fires. The component never closes itself.`,
		},
		{
			name: `lockScroll`,
			type: `boolean`,
			default: `false`,
			description: `While open, lock page scroll through core/dom/scrollLock.js (refcounted, gutter-compensated). Owners opt in. There is no second lock.`,
		},
		{
			name: `contained`,
			type: `boolean`,
			default: `false`,
			description: `false: position fixed, inset 0 (viewport). true: position absolute, inset 0, covering the positioned container.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--backdrop-color`,
			default: `color-mix(in oklab, rgb(4 6 12) 50%, transparent)`,
			description: `Scrim fill, declared once on :root. Owners override this token. A second background rule is not the extension point.`,
		},
		{
			name: `--backdrop-blur`,
			default: `6px`,
			description: `Blur radius for tone dim when blurred is true. prefers-reduced-transparency drops the filter.`,
		},
		{
			name: `--backdrop-duration`,
			default: `var(--duration-base)`,
			description: `Enter and exit duration. Taken from the motion scale. prefers-reduced-motion sets transition to none.`,
		},
		{
			name: `--backdrop-ease`,
			default: `var(--ease-out)`,
			description: `Enter and exit easing, from the motion scale.`,
		},
		{
			name: `--backdrop-z`,
			default: `auto`,
			description: `Defaults to auto. The backdrop does not join the global z-index ladder. It fills the owner's layer. Raise it only inside that stacking context.`,
		},
	],
	events: [
		{
			name: `backdrop:click`,
		},
		{
			name: `backdrop:dismiss`,
		},
		{
			name: `backdrop:hover`,
			data: {
				hovered: `boolean`,
			},
		},
		{
			name: `backdrop:open`,
		},
		{
			name: `backdrop:close`,
		},
	],
	methods: [
		{
			name: `settleClose`,
			returns: `Promise`,
			description: `Fade this layer out while the panel is still up, then finish the close. A reopen before that flush returns without waiting.`,
		},
	],
	sections: [
		{
			title: `Layering`,
			body: `The backdrop owns no global z-index. --backdrop-z defaults to auto. Inside a top-layer dialog or popover it is the first child, under the panel, and the top layer is the owner's. Inside an in-tree fixed owner it sits beneath the panel in that owner's stacking context. Used with no owner layer, any positioned element later in the tree paints above it, so a page backdrop always sits in a layer its owner positions. Do not point it at --z-index-modal. aria-hidden is always true. It has no tabindex and handles no keys.`,
		},
		{
			title: `Pointer`,
			body: `backdrop:click fires only when the pointerdown also started on the backdrop. A drag that begins on a panel and ends on the backdrop is not a click. backdrop:dismiss fires immediately after that click when dismissable is true. backdrop:hover reports { hovered } on pointerenter and pointerleave. The owner decides whether dismiss closes; this component never does.`,
		},
		{
			title: `Motion and scroll`,
			body: `Enter uses @starting-style so the fade is not a snap from display:none. Exit keeps the box painted until the opacity transition ends (display and overlay use transition-behavior: allow-discrete). backdrop:open and backdrop:close fire when that transition finishes. prefers-reduced-motion drops the transition and those two events fire in the same turn as the state write. prefers-reduced-transparency drops the blur and mixes the scrim stronger; tone clear stays transparent. lockScroll while open calls core/dom/scrollLock.js. The count is released when open or lockScroll turns off, and on disconnect.`,
		},
	],
	related: [
		`ui-modal`,
		`ui-drawer`,
		`ui-block-ui`,
		`ui-sidebar`,
	],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `479e58dcb06d05a480426a9826eada84a04b3ddee9fcc9bf8b2ef79947a15255`,
			'index.css': `96a3be1217e33727ab5d692738a46a8fc58b63da088fdcac37473645b413394f`,
			'index.js': `366c788208c0fce0d11b16a832ee063eefeacea80afcc656303831247fa48140`,
			'manifest.js': `70969a688c215444a29acf5754e4fc82e4851862b283b7934b1e7e58223254c7`,
		},
	},
};
export default manifest;
