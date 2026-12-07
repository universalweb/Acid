/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `button`,
	tag: `ui-button`,
	className: `UIButton`,
	dirName: `button`,
	version: `2.1.1`,
	quickDemo: `true`,
	description: `ui-button — a button for an action or a link, with variants, tones, icons, picture faces, a hold press, and iris or spotlight hovers. Inner native button or anchor carries data-variant, data-tone, and data-size; the component sheet is structure only. text and the default slot are both supported. text is rendered beside the slot. The slot wins when it has words; whitespace-only light DOM does not count. <ui-button>Save</ui-button> needs no state. An empty face hides the label so an icon-only button gains no gap. Visible text names the control. aria is the screen-reader object. aria.label overrides that name. An icon-only control with no aria.label uses a text tooltip as its name. Pressed, disabled, expanded and haspopup stay on the component. Tooltip rides state onto the inner control, not a host tooltip= attribute. href renders a real <a> so modifier-click and middle-click work. image covers the face with a picture and gradient paints a CSS gradient, over the picture when both are set; the words take a light ink on that art in every theme. hoverVariant is wash (default), iris or spotlight. iris grows a circle of fill from where the pointer came in and draws it back toward where it left. spotlight dims a picture or gradient face and a soft light follows the pointer to show it at full brightness, fading in where the pointer comes in and out where it leaves; a plain face takes a soft glow in its own ink. The variant link and a fill of inset or core keep the wash. A touch never opens either. blur gives a see-through face a glass blur: true is the house 3px, a number is pixels, and a px, rem or em length is used as given, even inside a container that turns the button glass off; an opaque solid, a picture face and a link take none.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-button>Save</ui-button>`,
			js: `  import { UIButton } from './index.js';
  const host = new UIButton();
  document.body.append(host);`,
		},
		{
			title: `Iris`,
			html: `<ui-button .state.text=\${'Save'} .state.hoverVariant=\${'iris'}></ui-button>
<ui-button .state.text=\${'Share'} .state.variant=\${'outline'} .state.hoverVariant=\${'iris'}></ui-button>
<ui-button .state.text=\${'Open'} .state.variant=\${'ghost'} .state.hoverVariant=\${'iris'}></ui-button>
<ui-button .state.text=\${'Delete'} .state.variant=\${'outline'} .state.tone=\${'danger'} .state.hoverVariant=\${'iris'}></ui-button>
<ui-button .state.text=\${'Info'} .state.variant=\${'outline'} .state.hoverVariant=\${'iris'}
  style="--iris-fill: var(--color-info)"></ui-button>`,
			js: ``,
		},
		{
			title: `Picture and spotlight`,
			html: `<div data-direction="row" data-wrap data-gap="sm">
  <ui-button .state.text=\${'Explore'} .state.image=\${'/images/robot-frien.jpg'}
    .state.gradient=\${'linear-gradient(100deg, oklch(0.22 0.09 265 / 0.85), transparent)'} .state.hoverVariant=\${'spotlight'}></ui-button>
  <ui-button .state.text=\${'Upgrade'} .state.gradient=\${'linear-gradient(120deg, oklch(0.5 0.2 295), oklch(0.6 0.17 245))'}
    .state.hoverVariant=\${'spotlight'}></ui-button>
  <ui-button .state.text=\${'Send'} .state.tone=\${'primary'} .state.hoverVariant=\${'spotlight'}></ui-button>
</div>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `tone`,
			type: `string`,
			default: `'neutral'`,
			description: `The face colour. Empty is neutral. Any other word is set on the face and draws the variant's base.`,
			values: [
				`neutral`,
				`primary`,
				`success`,
				`danger`,
				`warning`,
				`subtle`,
				`muted`,
				`info`,
				`inherit`,
			],
		},
		{
			name: `variant`,
			type: `string`,
			default: `'solid'`,
			description: `solid fills the face. outline draws the stroke. ghost is quiet until hover. link is the text link. icon is the icon face. Empty is solid. A hold draws a solid as outline. Any other word is set on the face.`,
			values: [
				`solid`,
				`outline`,
				`ghost`,
				`link`,
				`icon`,
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `xs, sm, md or lg. Empty is md. Any other word is set on the face.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `text`,
			type: `string`,
			default: `''`,
			description: `Face words, rendered beside the default slot. Omitted when the slot has words. Empty hides the label unless the slot has words. Whitespace-only light DOM does not count.`,
			sample: `Save`,
		},
		{
			name: `leadicon`,
			type: `string`,
			default: `''`,
			description: `A ui-icon name before the words. Empty draws none.`,
		},
		{
			name: `trailicon`,
			type: `string`,
			default: `''`,
			description: `A ui-icon name after the words. Empty draws none.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `The control ignores presses.`,
		},
		{
			name: `loading`,
			type: `boolean`,
			default: `false`,
			description: `Shows the spinner and ignores presses.`,
		},
		{
			name: `fullwidth`,
			type: `boolean`,
			default: `false`,
			description: `The face stretches to the width it is given. The host reflects data-fullwidth.`,
		},
		{
			name: `wrap`,
			type: `boolean`,
			default: `false`,
			description: `A long label runs onto more lines and the face grows with it, for a prompt or a title where a label is usually short. A word longer than the face breaks. Off, the label stays on one line.`,
		},
		{
			name: `pressed`,
			type: `boolean|null`,
			default: `null`,
			description: `Toggle state. true or false renders aria-pressed on the inner <button>, and an off toggle keeps "false". null leaves a plain button. The consumer flips it; ui-button never does, so a refused toggle cannot show the wrong state. The href <a> ignores it. pressedAttribute(value) is the shared mapping.`,
		},
		{
			name: `popoverTarget`,
			type: `string`,
			default: `''`,
			description: `The id of a native popover this button toggles. It lands on the inner button. Empty omits it.`,
		},
		{
			name: `expanded`,
			type: `string`,
			default: `''`,
			description: `aria-expanded on the inner control, for a menu invoker. Empty omits it.`,
		},
		{
			name: `hasPopup`,
			type: `string`,
			default: `''`,
			description: `aria-haspopup on the inner control. Empty omits it.`,
		},
		{
			name: `tabIndex`,
			type: `number`,
			default: `0`,
			description: `The inner control's tabindex. The host's own tabIndex never reaches it.`,
		},
		{
			name: `href`,
			type: `string`,
			default: `''`,
			description: `When set, the face is a real link, so a modifier click and a middle click work. Empty keeps a button.`,
		},
		{
			name: `target`,
			type: `string`,
			default: `''`,
			description: `The link's target. Empty omits it.`,
		},
		{
			name: `tooltip`,
			type: `string|ComponentPartialTemplate|ComponentHTMLTemplate|Element`,
			default: `''`,
			description: `Hover content, carried by the inner control. Text shows a tooltip. It names the control only when the face has no visible text and aria.label is empty. Rich content (a this.partial template, an html template or an element) opens a hover card and names nothing.`,
		},
		{
			name: `tooltipPlacement`,
			type: `string`,
			default: `''`,
			description: `Forced tooltip side. Empty and any other word keep the automatic placement.`,
			values: [
				``,
				`top`,
				`bottom`,
				`left`,
				`right`,
			],
		},
		{
			name: `tooltipArrow`,
			type: `boolean`,
			default: `false`,
			description: `The text tooltip draws a tip on the edge facing the button, and the tip follows the pointer along that edge. Carried by the inner control with tooltip.`,
		},
		{
			name: `hold`,
			type: `number | boolean`,
			default: `0`,
			description: `Press and hold: milliseconds the press must last before button:click fires. true is the default, 1000. 0 answers on a click. Ignored on a link variant and with href.`,
		},
		{
			name: `holdFill`,
			type: `string`,
			default: `'start'`,
			description: `The side the hold fill comes from. Start and end follow the writing direction. Any other word is start.`,
			values: [
				`start`,
				`end`,
				`top`,
				`bottom`,
				`center`,
			],
		},
		{
			name: `radius`,
			type: `string`,
			default: `''`,
			description: `square is no corner. circle is a disc: a face with words grows square to fit them, an icon-only face already is. Empty and rounded are the slight corner. circle: true is the same as circle. Any other word is the slight corner. Inside ui-button-group the cluster caps win.`,
			values: [
				``,
				`square`,
				`circle`,
			],
		},
		{
			name: `circle`,
			type: `boolean`,
			default: `false`,
			description: `True is the same corner as radius circle.`,
		},
		{
			name: `iconSize`,
			type: `string`,
			default: `''`,
			description: `Icon-only glyph step. Renders data-icon-size. Empty and any other word let the glyph track the button size.`,
			values: [
				``,
				`xs`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
			],
		},
		{
			name: `fill`,
			type: `string`,
			default: `''`,
			description: `inset paints a core that uses the button radius inside the face's ring, and the core grows to the border on hover. core is the same core with no ring. Both are for an icon-only face. Empty and any other word are a normal fill.`,
			values: [
				``,
				`inset`,
				`core`,
			],
		},
		{
			name: `blur`,
			type: `boolean|number|string`,
			default: `false`,
			description: `false keeps the face as it is: an outline and a neutral or subtle solid keep the house 3px glass, and a ghost or icon face blurs only under a pointer. true or 'true' sets data-blur, the house slight glass (--slight-glass-filter, 3px), even inside a container that set --button-glass-filter to none. A finite number of 0 or more is that many pixels, a string of digits is pixels, and a string with px, rem or em is that length, written inline as --button-glass-filter: blur(<length>), which wins. A negative, NaN, another unit or any other value is off. Ghost, icon, outline, and the neutral and subtle solids honour it. An opaque solid (primary, success, danger, warning), a picture or gradient face (data-art) and a link take none. A hold solid is drawn as outline, so it blurs.`,
		},
		{
			name: `hoverVariant`,
			type: `string`,
			default: `'wash'`,
			description: `wash is the framework hover. iris grows a circle of fill from where the pointer came in and draws it back toward where it left. The circle is the theme's accent and the words take the page ground; a success, warning or danger tone opens in its own colour; a filled solid inverts, so the page ground opens over it and the words take its fill. spotlight dims a picture or gradient face and a soft light follows the pointer to show it at full brightness; a plain face takes a soft glow in its own ink. The variant link and a fill of inset or core keep the wash. A touch never opens either. Any other word is wash.`,
			values: [
				`wash`,
				`iris`,
				`spotlight`,
			],
		},
		{
			name: `image`,
			type: `string`,
			default: `''`,
			description: `A picture address. The picture covers the face, centred and cropped to its shape, over a dark ground, and the words take a light ink in every theme. The variant link takes none.`,
		},
		{
			name: `gradient`,
			type: `string`,
			default: `''`,
			description: `A CSS gradient painted on the face: linear, radial or conic, their repeating forms, or several as layers. With image it lies over the picture, so a dark wash keeps the words readable. A value that is not a gradient, or that names a file, is ignored. The variant link takes none.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. aria.label is the accessible name and overrides the computed name. Pressed, disabled, expanded and haspopup stay on the component. Empty values are omitted.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The accessible name. It overrides the computed name. pressed, disabled, expanded, and haspopup stay on the component.`,
				},
			],
		},
	],
	slots: [
		{
			name: `default`,
			description: `Face text. Wins over state text when it has words. Whitespace-only light DOM does not count. <ui-button>Save</ui-button> needs no state. Named lead and trail slots stay beside it.`,
		},
	],
	cssVars: [
		{
			name: `--button-label-glyph`,
			default: `0.8em`,
			description: `The glyph's size beside words. 0.8em keeps it under the label, so the label leads. ui-icon-button sets 1.05em, its icon-only size, so a count beside its glyph never shrinks the glyph. Icon-only faces keep their own size.`,
		},
		{
			name: `--ui-button-circle-ratio`,
			default: `1`,
			description: `aspect-ratio of a circle face with words. ui-button-group sets auto on its rows, so a circle cluster keeps pill end caps instead of a row of discs.`,
		},
		{
			name: `--button-seam-color`,
			default: `color-mix(in oklab, currentColor 22%, transparent)`,
			description: `Paint of the group seam. ui-button-group sets --text-muted on a cluster of links, where the seam is the separator between them.`,
		},
		{
			name: `--iris-fill`,
			default: `var(--cyan, var(--teal)); the tone fill for success, warning and danger; var(--background-body) on a filled solid`,
			description: `Fill of the iris circle. A recolour pairs with the ink: a colour that reads as text on the page ground, such as var(--color-info), keeps the default ink readable in every theme.`,
		},
		{
			name: `--iris-ink`,
			default: `var(--background-body); the face's own fill on a filled solid`,
			description: `Text over an open iris.`,
		},
		{
			name: `--button-art-base`,
			default: `oklch(0.2 0.02 260)`,
			description: `Ground under the picture or gradient, shown while a picture loads and through any transparency.`,
		},
		{
			name: `--button-art-shade`,
			default: `oklch(0.1 0.01 260 / 0.6)`,
			description: `Shade over a picture or gradient face while the spotlight is off it.`,
		},
		{
			name: `--button-art-rim`,
			default: `oklch(1 0 0 / 0.14)`,
			description: `Rim of a picture or gradient face. An outline keeps its tone instead.`,
		},
		{
			name: `--spotlight-size`,
			default: `clamp(5rem, 240cqb, 16rem)`,
			description: `Width of the spotlight's light. The default grows with the face's height.`,
		},
		{
			name: `--spotlight-glow`,
			default: `color-mix(in oklab, currentColor 18%, transparent)`,
			description: `Colour of the light on a face with no picture or gradient.`,
		},
	],
	events: [
		{
			name: `button:click`,
			data: {
				href: `string or undefined`,
			},
		},
	],
	methods: [
		{
			name: `cancelHold`,
			returns: `void`,
			description: `Stop a running hold and answer nothing. The button leaving the page does too.`,
		},
	],
	sections: [
		{
			title: `Hold`,
			body: `With hold set, a click is not enough: the press must last hold ms, and button:click fires when it has, while the press is still down. detail.data is { href }. A click sends state.href, or undefined when href is empty. A completed hold sends undefined. The face is drawn as its outline (a solid face too) and fills with its tone as the press runs; the words and icons turn to the page ground where the fill has reached. holdFill picks the side it comes from. Releasing early, sliding off or losing focus drains the fill and fires nothing, and the click that release makes is swallowed. Space and Enter hold as the pointer does. A click with no press, as a screen reader's activate or host.click() sends, fires button:click at once, so a hold never locks out assistive technology. disabled and loading take no press. cancelHold() stops a running hold, and the button leaving the page does too. The fill repeats leadicon, the words and trailicon; content in the lead and trail slots is not repeated on it. --button-hold-ink overrides the ink. The gesture is core/gestures/holdPress.js (docs/library/gestures/hold-press.md).`,
		},
		{
			title: `Face display`,
			body: `faceDisplay(display, icon, label) is the one rule for which parts a face shows. An explicit 'icon', 'label' or 'icon-label' wins. Otherwise an icon and a label give icon-label, an icon alone gives icon, and anything else gives label. An icon-only face keeps its label or tooltip as the accessible name. ui-tab-button, ui-nav-trigger and the ui-menubar items read it.`,
		},
		{
			title: `Corner`,
			body: `buttonRadius(state) is the one corner rule for a button and a button cluster: circle with the older circle flag or radius circle, square with radius square, and the slight rounded corner otherwise. ui-button-group reads it for its end caps.`,
		},
		{
			title: `Toggle`,
			body: `\`pressed\` on \`ui-button\` / \`ui-icon-button\`. \`true\` / \`false\` (or \`'true'\` / \`'false'\`) render \`aria-pressed\` on the inner \`<button>\`, and an off toggle keeps \`"false"\`. \`null\`, the default, leaves a plain button. The \`href\` \`<a>\` ignores it. \`pressedAttribute()\` in \`button/index.js\` is the one mapping. The consumer flips it; the button never does. A gated toggle cannot show a state that did not land. \`ui-toggle\` flips itself, so it is the wrong tool behind a gate. Keep the text the same in both states. There is no global pressed look: a \`[data-variant][aria-pressed]\` rule would also light the audio and video mute buttons. Worked example: the \`ui-task-column\` tools row (pin, lock, edit).`,
		},
		{
			title: `Picture and spotlight`,
			body: `image covers the face with a picture, centred and cropped to its shape, and gradient paints a CSS gradient: linear, radial or conic, their repeating forms, or several as layers. With both, the gradient lies over the picture, so a dark wash keeps the words readable. A value that is not a gradient, or that names a file, is ignored. The art is a node under the content on a dark ground (--button-art-base), so the words take a light ink in every theme, with a soft dark halo that keeps them readable on a bright picture. An outline keeps its tone on the rim; any other face takes a faint light rim (--button-art-rim). The variant link takes no art. hoverVariant spotlight rests the art under a shade (--button-art-shade). A soft light fades in where the pointer comes in, trails it across the face and shows the art at full brightness, then fades out where the pointer leaves; coming back lights it where the pointer re-enters. Focus from the keys lifts the shade. A touch and a disabled face never light it, and reduced motion drops the trail. A face with no art is not dimmed: the light is a soft glow in its own ink, which --spotlight-glow recolours. --spotlight-size is the light's width. The light moves on translate and opacity only. ui-icon-button, ui-button-group and ui-cycle-button pass hoverVariant through, so they take the spotlight too. The behavior is core/behaviors/spotlight.js (docs/library/styles/spotlight.md).`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `4a889c4065b263f7dfa8bc6ee921f7c23ca1f8f31284062194fd0b8ceb91fe73`,
			'index.css': `7c8d1921a088658fddc744643550b9b2b7f172dcb413c7a9eea065f3e4962fb1`,
			'index.js': `e83d0a4081ee1bcad373847778182733316a501e63e7c7358b0617e0e067b2e2`,
			'manifest.js': `0c07468778071a956281682eb01970b779fd30535a0ac9ca0f9aaac7386f8fdf`,
		},
	},
};
export default manifest;
