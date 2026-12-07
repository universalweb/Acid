/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `boot-screen`,
	tag: `boot-screen`,
	className: `BootScreen`,
	dirName: `boot-screen`,
	version: `1.1.9`,
	description: `A full-screen splash shown while an app starts: a logo over a slow aurora, a status line, and a warp out when it is done. The logo is the caller's, else the mark as a gradient wordmark; titles settle their tracking in, a hairline glow line sits over the status line, and the warp-out plays on dismiss. track() hands it the boot's real work (promises, thunks, components, document.fonts): the bar counts what has settled and dismiss() waits for all of it. Accepts any ProgressLoader via slot=loader or state.loaderTag.`,
	examples: [
		{
			title: `Basic`,
			html: `  <boot-screen .state.heading=\${'Universal Web Components'} .state.subheading=\${'Starting…'}
    .state.status=\${'Loading environment'}></boot-screen>`,
			js: `  import { BootScreen } from './index.js';
  const host = new BootScreen({
    heading: 'Universal Web Components',
    status: 'Starting',
  });
  document.body.append(host);
  const modules = host.track(importApp, 'Loading components');
  const rendered = host.track(modules.then(createApp), 'Rendering');
  host.track(rendered.then(fontsReady), 'Loading fonts');
  await host.dismiss();`,
		},
	],
	attributes: [
		{
			name: `mark`,
			type: `string`,
			default: `I0`,
			description: `With no logo, shown as a gradient wordmark with one sheen on arrival. Empty shows no emblem.`,
		},
		{
			name: `logo`,
			type: `string`,
			default: ``,
			description: `SVG markup for the emblem. An svg with class boot-screen-mark gets the static halo; paths with boot-screen-leg-left, boot-screen-leg-right and boot-screen-dash get the V entrance.`,
		},
		{
			name: `status`,
			type: `string`,
			default: ``,
			description: `The current step. With the default line the boot screen paints it under the bar. ui-progress-loader receives it as label. A ring, glow, or loading bar receives it as aria.label. setStatus(label) updates it.`,
		},
		{
			name: `loaderTag`,
			type: `string`,
			default: `ui-progress-bar`,
			description: `Fallback loader tag. ui-progress-bar (and ui-progress) is the line: a hairline glow bar, size xs. ui-progress-loader receives the status as label. ui-loading-bar, ui-progress-glow and ui-progress-ring receive it as aria.label. An unknown tag is the line.`,
		},
		{
			name: `progress`,
			type: `number`,
			default: `0`,
			description: `Forwarded to the active loader via setProgress.`,
		},
		{
			name: `indeterminate`,
			type: `boolean`,
			default: `true`,
			description: `True until setProgress or the first track(). Loaders still expose the same methods.`,
		},
		{
			name: `minVisible`,
			type: `number`,
			default: `1800`,
			description: `Floor in ms, counted from mount, so a fast boot plays the entrance (about that long) instead of flashing. The boot still ends only when the tracked work settles.`,
		},
		{
			name: `maxWait`,
			type: `number`,
			default: `30000`,
			description: `Ceiling in ms, counted from mount. A safety net, not the timing: past it dismiss() goes ahead and each piece of work still pending is reported through boot-screen:error.`,
		},
		{
			name: `loaderSlotted`,
			type: `boolean`,
			default: `false`,
			description: `Written while a caller's loader is assigned to slot=loader. That loader takes the status as its label, so the boot screen's own status line leaves the DOM. A page does not bind it.`,
		},
	],
	slots: [
		{
			name: `loader`,
			description: `Any ProgressLoader. Replaces the fallback loaderTag instance. A bar or unified loader receives the status as label. A ring, glow, or loading bar receives it as aria.label.`,
		},
	],
	cssVars: [],
	events: [
		{
			name: `boot-screen:error`,
			data: {
				label: `string`,
				error: `Error`,
			},
		},
	],
	methods: [
		{
			name: `setStatus`,
			params: [
				{
					name: `label`,
					type: `string`,
					description: `Step text. An empty label is ignored.`,
				},
			],
			description: `Write the step onto the active loader. A bar or unified loader keeps it as a caption. A ring, glow, or loading bar takes it as its accessible name.`,
		},
		{
			name: `track`,
			params: [
				{
					name: `target`,
					description: `A promise, a function called once, a component (its whenLive), or document.fonts (its ready).`,
				},
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `Status line while this is the oldest pending work.`,
				},
			],
			returns: `Promise`,
			description: `Track boot work. The bar shows its progress and dismiss waits for it. Returns the work's own promise. Track every step up front so the total is known before anything settles.`,
		},
		{
			name: `settled`,
			returns: `Promise`,
			description: `Resolve once every tracked piece of work has settled and a frame passes with nothing new tracked, or once maxWait runs out. A hidden document skips the frame. The promise is the labels of work that failed or never settled.`,
		},
		{
			name: `dismiss`,
			returns: `Promise`,
			description: `Let the tracked work settle, honor the minimum time on screen, fade out, remove, and set bootComplete. Concurrent callers share one promise.`,
		},
	],
	sections: [
		{
			title: `Tracking`,
			body: `track(target, label) takes one piece of boot work: a promise, a thunk (called once; a synchronous throw counts as a failure), a component (its whenLive) or document.fonts (its ready). It returns the work itself, so later steps chain on it. Track every step before any of it settles, each chained on the one before, so the total is known from the start. The bar shows settled over tracked; work tracked late pulls it back rather than leave it full. The status names the oldest work still pending.

settled() resolves once all tracked work has settled and a frame passes with nothing new tracked, or once maxWait runs out. It returns the labels that failed or never settled. In a hidden document the frame wait is skipped and tracked work is still awaited. dismiss() waits for settled(), then the minVisible floor, then plays the exit; called straight after append it still gets the floor. In a hidden document the minVisible floor is skipped and the exit does not play. Failed work settles too, so a broken resource never holds the splash: each failure emits boot-screen:error { label, error }. closeNow() leaves at once. An image is not a target: pass img.decode() as a promise. A link element is not one either, because an error that already fired cannot be seen.`,
		},
		{
			title: `Design`,
			body: `The screen was two steps back from its first design, which set the app's V over a breathing glow with a slim bar under it. The second swapped the bar for a ring of twelve dots around an I0 glow. This one keeps what worked in the first and goes past it:

- The backdrop is atmosphere only: two soft fields of the theme accent drifting on transform (composited, no blur filter), and a faint dot grid fading from the centre.
- The emblem is the caller's logo, or the mark set as a gradient wordmark with one light sheen passing through on arrival. It rises in from a blur and keeps the breathing halo.
- The heading's tracking settles in from wide to 0.28em. The subheading, the line and the footnote rise in after it, staggered.
- The line is a 3px glow bar, 18rem wide: an indeterminate sweep until setProgress, then a determinate fill with a glowing edge. The status sits under it in the same uppercase mono type and changes in place.
- On dismiss the stage warps forward (scale 1.045) and softens (blur 6px) while the splash fades on --duration-slower. That opacity is the longest exit transition, so dismiss resolves after the whole exit.

Reduced motion: everything arrives at rest and the exit is a 160ms fade.`,
		},
		{
			title: `Loader contract`,
			body: `Any ProgressLoader works through slot=loader or loaderTag. The line takes no label; the boot screen paints the status itself so the step reads in the screen's own type. ui-progress-loader receives the status as label. A ring, glow, or loading bar receives it as aria.label. A slotted loader counts only when an element is assigned to the slot: a flattened slot with nothing assigned returns its own fallback, which made the default line look slotted and hid the status after the first setStatus.`,
		},
		{
			title: `Consumer sync`,
			body: `An app that vendored the first version passes barState ({ indeterminate, label }). barState is gone: pass status for the step text. Its logo markup may use the older bs-* classes; rename them boot-screen-mark, boot-screen-leg-left, boot-screen-leg-right and boot-screen-dash for the halo and the V entrance.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-18`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `be8b8a0a259c40fc451f4e7c70cac1c4d4616904cf4b8e39a7b965d2784a12c1`,
			'index.css': `f3eb24cf8540d02b6314b07fa8a9619b08bd4d93a47900cb4d6224e7e6b71daf`,
			'index.js': `ed57aad314f2d4544df800da3e766791973c2689915a82d16dc6c8e85108cecc`,
			'manifest.js': `a396fa665e38f33ed8c802e542b18ac4791a9b7de3145a981c1bbb4555991126`,
		},
	},
};
export default manifest;
