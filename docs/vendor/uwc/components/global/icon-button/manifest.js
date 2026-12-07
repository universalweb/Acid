/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `icon-button`,
	tag: `ui-icon-button`,
	className: `IconButtonBase`,
	dirName: `icon-button`,
	version: `2.1.1`,
	description: `ui-icon-button — A button that shows an icon. It is a thin composition: a \`<ui-button>\` wrapping a \`<ui-icon>\`. Defaults to variant \`ghost\` / tone \`neutral\` (dock, toolbar). Icon-only is data-iconic on the inner button, not a variant. Size uses the same steps as ui-button and changes the face; the glyph follows that face. iconSize sets data-icon-size when the glyph should not follow. radius is square, rounded, or circle (circle: true is circle). fill inset grows a core that uses that radius to the border on hover; fill core is that core with no ring. Solid, outline, ghost, and link paint the same way they do on ui-button. A stored variant of icon renders as ghost. A text tooltip names the button. hoverVariant is forwarded to its ui-button. While it is iris the host carries data-hover-iris. A hoverTone colours the circle (--iris-fill reads --icon-button-hover-color), and the glyph-colour hover-tone rule stands down.`,
	examples: [
		{
			title: `Basic`,
			html: `  <ui-icon-button .state=\${{ icon: 'settings', tooltip: 'Settings', variant: 'solid', tone: 'primary' }}></ui-icon-button>`,
			js: `  import { IconButtonBase } from './index.js';
  const host = new IconButtonBase({
    icon: 'settings',
    tooltip: 'Settings',
    variant: 'solid',
    tone: 'primary',
  });
  document.body.append(host);`,
		},
		{
			title: `Iris`,
			html: `<ui-icon-button .state.icon=\${'heart'} .state.tooltip=\${'Like'} .state.hoverVariant=\${'iris'}></ui-icon-button>
<ui-icon-button .state.icon=\${'settings'} .state.tooltip=\${'Settings'} .state.variant=\${'outline'} .state.hoverVariant=\${'iris'}></ui-icon-button>
<ui-icon-button .state.icon=\${'trash-2'} .state.tooltip=\${'Delete'} .state.hoverTone=\${'danger'} .state.hoverVariant=\${'iris'}></ui-icon-button>
<ui-icon-button .state.icon=\${'check'} .state.tooltip=\${'Approve'} .state.variant=\${'outline'} .state.hoverTone=\${'success'} .state.hoverVariant=\${'iris'}></ui-icon-button>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `A ui-icon name. Empty draws no glyph.`,
			sample: `settings`,
		},
		{
			name: `active`,
			type: `boolean`,
			default: `false`,
			description: `The host reflects data-active, so a dock or a toolbar can paint the current control. The button does not write it.`,
		},
		{
			name: `classes`,
			type: `Set<string>`,
			default: `new Set()`,
			description: `Extra class tokens on the inner button.`,
		},
		{
			name: `variant`,
			type: `string`,
			default: `'ghost'`,
			description: `Forwarded to ui-button. Icon-only is data-iconic, not a variant. Empty and icon are ghost. Any other word is set on the face.`,
			values: [
				`ghost`,
				`solid`,
				`outline`,
				`link`,
			],
		},
		{
			name: `tone`,
			type: `string`,
			default: `'neutral'`,
			description: `Forwarded to ui-button. Empty is neutral. Any other word is set on the face.`,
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
			name: `hoverTone`,
			type: `string`,
			default: `''`,
			description: `The tone the glyph takes on hover only, read from the theme's --color-<tone>. A destructive action (delete, stop) reads as one before the click and stays quiet at rest. A disabled button keeps its colour. Only a pointer that hovers shows it, so a tap does not leave the tone on the button. Reflected on the host as data-hover-tone. Empty and any other word are dropped. Under iris this colours the circle (--iris-fill reads --icon-button-hover-color), the glyph takes the page ground, and the glyph-colour rule stands down.`,
			values: [
				``,
				`danger`,
				`warning`,
				`success`,
				`info`,
			],
		},
		{
			name: `hoverVariant`,
			type: `string`,
			default: `'wash'`,
			description: `Forwarded to the inner ui-button. While it is iris the host carries data-hover-iris. Any other word is wash.`,
			values: [
				`wash`,
				`iris`,
				`spotlight`,
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `Forwarded to ui-button. Changes the face. Empty is md. Any other word is set on the face. The glyph stays md unless iconSize names a step.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
			],
		},
		{
			name: `radius`,
			type: `string`,
			default: `''`,
			description: `Forwarded to ui-button as data-radius. square is no corner. circle is a disc. Empty and rounded are the slight corner. circle: true is circle. Any other word is the slight corner.`,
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
			description: `Forwarded to ui-button. True is data-radius circle.`,
		},
		{
			name: `iconFilled`,
			type: `boolean`,
			default: `false`,
			description: `Draws the glyph filled, forwarded to ui-icon as filled. For a glyph that is one closed shape. A flip cross-fades the outline and the filled glyph on the icon swap tokens; ui-heart-button sets it from pressed.`,
		},
		{
			name: `swap`,
			type: `string`,
			default: `''`,
			description: `Forwarded to ui-icon. Empty is the house cross-fade when the glyph changes. spring spins the old glyph out and springs the new one in. pop scales it. Any other word is the house cross-fade. Reduced motion plays none.`,
			values: [
				``,
				`spring`,
				`pop`,
			],
		},
		{
			name: `iconSize`,
			type: `string`,
			default: `''`,
			description: `Glyph step only. Renders data-icon-size. Empty and any other word draw the glyph at md.`,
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
			description: `inset paints a core that uses the button radius (square, rounded, or circle) inside the face's ring, and the core grows to the border on hover. core is the same core with no ring: the face has no border at rest or under a pointer, so the core alone shows, a little larger at rest so the glyph sits inside it, and grows to the edge. Both are for an icon-only face. Empty and any other word are a normal fill.`,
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
			description: `Forwarded to ui-button. false keeps that face's own glass. true or 'true' is the house slight glass on a see-through face, even where the button glass is off. A finite number of 0 or more is pixels, a string of digits is pixels, and a string with px, rem or em is that length. Anything else is off.`,
		},
		{
			name: `fullwidth`,
			type: `boolean`,
			default: `false`,
			description: `Forwarded to ui-button. The host reflects data-fullwidth so the face can stretch.`,
		},
		{
			name: `loading`,
			type: `boolean`,
			default: `false`,
			description: `Forwarded to ui-button. Shows the spinner, hides the glyph, and blocks icon-button:click.`,
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Forwarded to ui-button. Blocks icon-button:click.`,
		},
		{
			name: `href`,
			type: `string`,
			default: `''`,
			description: `Forwarded to ui-button. A non-empty value renders the inner control as a link.`,
		},
		{
			name: `target`,
			type: `string`,
			default: `''`,
			description: `Forwarded to ui-button with href.`,
		},
		{
			name: `pressed`,
			type: `boolean|null`,
			default: `null`,
			description: `Toggle state, forwarded to ui-button as aria-pressed. While on, the host reflects data-pressed, so a container can paint the pressed segment through ui-icon-button[data-pressed]::part(button). icon-button:click carries it. null is not a toggle.`,
		},
		{
			name: `text`,
			type: `string`,
			default: `''`,
			description: `Words beside the glyph, forwarded to ui-button. Empty stays icon-only. A non-empty value turns data-iconic off so the face can hold the words.`,
		},
		{
			name: `tooltip`,
			type: `string|ComponentPartialTemplate|ComponentHTMLTemplate|Element`,
			default: `''`,
			description: `Hover content, forwarded to ui-button. Text also names the button. Rich content (a this.partial template, an html template or an element) opens a hover card; set aria.label then.`,
		},
		{
			name: `tooltipPlacement`,
			type: `string`,
			default: `''`,
			description: `Forced tooltip side, forwarded to ui-button. Empty and any other word keep the automatic placement.`,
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
			description: `The text tooltip draws a tip on the edge facing the button, and the tip follows the pointer along that edge. Forwarded to ui-button.`,
		},
		{
			name: `animated`,
			type: `string`,
			default: `''`,
			description: `A ui-icon motion recipe, forwarded to the glyph. Hover recipes move while the pointer is over it: rainbow, bob, settings, sidebar, flip, compass, hop, daynight, palette. Entrance recipes play once: tick, extend, strike, orbit, stamp, twinkle, beat, reveal. An animation- name sets the glyph and its recipe together, and this key wins over that recipe. Any other word is forwarded. Reduced motion keeps every recipe still.`,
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
			name: `emitName`,
			type: `string`,
			default: `'icon-button:click'`,
			description: `The event a press emits. Empty emits icon-button:click.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes. A text tooltip names the button. aria.label overrides it, and is the name when the tooltip is rich content. An empty label leaves the tooltip to name it.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `The button name. It replaces a text tooltip, and it is the name when the tooltip is rich content.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--button-label-glyph`,
			default: `1.05em`,
			description: `Set on the inner ui-button: the glyph keeps its icon-only size beside words, such as a count, so a row of icon buttons with and without words shares one glyph size.`,
		},
		{
			name: `--icon-button-glyph-translate`,
			default: `0 0`,
			description: `Offset of the glyph inside the face, as a translate value. The glyph eases to it.`,
		},
		{
			name: `--icon-button-glyph-scale`,
			default: `1`,
			description: `Size of the glyph inside the face, as a scale value. The glyph eases to it.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Glyph motion`,
			body: `An owner moves the glyph on hover and press with two tokens, never with a rule on the glyph. Set \`--icon-button-glyph-translate\` or \`--icon-button-glyph-scale\` on \`ui-icon-button::part(button):hover:not(:disabled)\`, inside \`@media (hover: hover)\` so a tap does not leave it on, and on \`::part(button):active:not(:disabled)\`. A disabled button matches neither, so it stays still. Set only custom properties on the part: a \`transition\` or \`transform\` there replaces the button's own. The glyph reads the tokens through \`translate\` and \`scale\`, eases between values, and does not ease under reduced motion.`,
		},
		{
			title: `Pressed`,
			body: `\`ui-icon-button\` reflects \`data-pressed\` on its host. A container paints the pressed segment with \`ui-icon-button[data-pressed]::part(button)\`. The host flags (\`data-pressed\`, \`data-active\`, \`data-fullwidth\`, \`data-hover-tone\`, \`data-hover-iris\`) are written in one sync at connect, before the first render, so a control that starts pressed is painted pressed and no transition plays into it. The tone that sync writes is \`hostHoverTone()\`, read before the flag: the base returns hoverTone, and a subclass whose face would hide the tone returns ''. \`data-hover-iris\` is set while hoverVariant is iris.`,
		},
		{
			title: `Building on it`,
			body: `A subclass sets its defaults in \`static state\` and overrides two methods to give a state its own paint: \`buttonVariant()\` is the variant the inner button gets, and \`buttonTone()\` is its tone. Both are read as the template renders, so a state key they read keeps them current. A pressed toggle extends \`IconToggleBase\` from \`./toggle.js\` in this folder: the owner writes \`pressed\`, a press emits the event named by \`emitName\` with \`{ pressed }\` set to the state it asks for, and the button never flips itself. \`syncFace()\` is that base's hook for a subclass to paint its two states, and it runs once at connect, before the first render. \`ui-heart-button\` and \`ui-check-button\` are built on it.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `75d401151162439d04eee7fbb7d7bd42b6df3a31cbdb29a92a568b355b3b80d0`,
			'index.css': `fb47fd93b482fc7c3b722c72ac2e82335c101c19e33c347e7c95b788b7ae6720`,
			'index.js': `c19076def8a2ae48c809c64e500eca383d79da29ecad7081760d1a4fbb36c703`,
			'manifest.js': `7997c2ed33f8a8017d3e62655983137c68d356f2a6cab5f2be76666e038d30bd`,
		},
	},
};
export default manifest;
