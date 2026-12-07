/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `icon`,
	tag: `ui-icon`,
	className: `UIIcon`,
	dirName: `icon`,
	version: `1.16.0`,
	description: `An icon from the Lucide set, a brand or social logo, or a short text glyph such as a currency code, all in the same box. Icons are SVG from the Lucide sprite, brand / social glyphs (github, discord, brand-x …) come from brands.svg, and text glyphs from state.text or currency-<code>. A glyph change cross-fades the shown glyph with the incoming one. The back layer is built only while a swap shows both. At rest an icon holds one layer. The layer a finished swap no longer needs leaves the tree and stays cached, so the next swap draws on it again. The shown glyph stays drawn until the new one has ink. A circle fill is part of that glyph. A level name (wifi-level-1 to wifi-level-4) draws one part of a glyph over the whole glyph, faint. Strokes read --icon-stroke-width (2) and --icon-stroke-linecap (round). A host sets each the same way.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-icon
  .state.name=\${'arrow-up'}
  .state.size=\${'lg'}
  .state.tone=\${'success'}></ui-icon>`,
			js: ``,
		},
		{
			title: `A currency`,
			html: `<ui-icon .state.name=\${'currency-eur'}></ui-icon>`,
			js: ``,
		},
		{
			title: `A level of a whole`,
			html: `<ui-icon .state.name=\${'wifi-level-2'}></ui-icon>
<ui-icon .state.name=\${'signal-low'} .state.base=\${'signal'}></ui-icon>`,
			js: ``,
		},
		{
			title: `Swap on a state change`,
			html: `<button type="button" @click=\${this.handleCopy}>
  <ui-icon
    .state.name=\${this.state.copied ? 'check' : 'copy'}
    .state.swap=\${'pop'}></ui-icon>
  Copy
</button>`,
			js: `// A new name cross-fades the glyph. pop scales the new one in.
static state = {
  copied: false,
};
handleCopy() {
  this.state.copied = true;
}`,
		},
	],
	attributes: [
		{
			name: `name`,
			type: `string`,
			default: `''`,
			sample: `sparkles`,
			description: `Lucide sprite id, a brand (github, brand-x), an animation- recipe, a level name (wifi-level-1 to wifi-level-4), or currency-<code> (a text glyph).`,
		},
		{
			name: `text`,
			type: `string`,
			default: `''`,
			description: `A text glyph centred in the icon box instead of a drawn one: a currency sign, an initial, a short code. It sizes down to fit up to four characters. path wins over text; text wins over name.`,
		},
		{
			name: `path`,
			type: `string`,
			default: `''`,
			description: `Inline path d on the 24 viewBox, for a glyph CSS can morph. Wins over text and name.`,
		},
		{
			name: `swap`,
			type: `string`,
			default: `''`,
			values: [`spring`, `pop`],
			description: `spring sets --icon-swap-preset-* (2.5 × --duration-fast, cubic-bezier(0.34, 1.56, 0.64, 1), rotate ±150deg scale 0.35, blur 3px). pop sets a 0.34s half-scale swap, cubic-bezier(0.34, 1.7, 0.64, 1.5), no rotation or blur. Empty and any other word are the house cross-fade. A use site reads the public --icon-swap-* token, then that preset, then the house default, so an inherited token still wins.`,
		},
		{
			name: `filled`,
			type: `boolean`,
			default: `false`,
			description: `Fills the sprite glyph with currentColor. For a glyph that is one closed shape: circle, heart, star. An inline path and a text glyph ignore it. Turning it on or off changes the glyph key, so the outline and the filled glyph cross-fade on the swap tokens, spring included. glyphSettled waits for that cross-fade. A choice menu sets it through activeCheckFilled.`,
		},
		{
			name: `base`,
			type: `string`,
			default: `''`,
			description: `A sprite glyph drawn faint under the icon's own, in the same box: the whole that the shown glyph is one part of, such as signal under signal-low. A level name brings its own base, and base wins over it. The base holds still while the glyph swaps, and fades in and out on the swap clock. An icon that never draws a base builds no base layer.`,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
			],
			description: `The box side: xs 0.875rem, sm 1rem, md 1.125rem, lg 1.5rem, xl 2rem. Any other word leaves the box without a named size. --icon-size overrides all five.`,
		},
		{
			name: `tone`,
			type: `string`,
			default: `'default'`,
			values: [
				`default`,
				`muted`,
				`subtle`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`accent`,
			],
			description: `default keeps the text color. muted, subtle, success, warning, danger, info, and accent set the theme color. Any other word leaves the icon without a named tone.`,
		},
		{
			name: `spin`,
			type: `boolean`,
			default: `false`,
			description: `Spins the glyph, as for a loader. Reduced motion slows it.`,
		},
		{
			name: `animated`,
			type: `string`,
			default: `''`,
			values: [
				`rainbow`,
				`bob`,
				`daynight`,
				`palette`,
				`settings`,
				`sidebar`,
				`flip`,
				`compass`,
				`hop`,
				`tick`,
				`extend`,
				`strike`,
				`orbit`,
				`stamp`,
				`twinkle`,
				`beat`,
				`reveal`,
			],
			description: `A motion recipe. Hover recipes move while the pointer is over the icon: rainbow, bob, settings, sidebar, flip, compass, hop, daynight (a half turn with a spring that holds while the pointer stays, for a day-and-night theme mark), or palette (a tip with a spring that holds while the stroke walks the colour wheel, for a many-themes mark). Entrance recipes play once when the glyph is shown: tick, extend, strike, orbit, stamp, twinkle, beat, and reveal for any glyph. Any other word is set and plays no named recipe. Empty plays none. An animation- name sets the glyph and its recipe together. This key wins over that recipe. Reduced motion keeps every recipe still.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--icon-size`,
			description: `The box side, for every size. Set it on an ancestor to size icons with the text, such as 1em.`,
		},
		{
			name: `--icon-stroke-width`,
			default: `2`,
			description: `Width of every stroke. A host sets it on the icon.`,
		},
		{
			name: `--icon-stroke-linecap`,
			default: `round`,
			description: `The ends of every stroke: round, square, or butt. A host sets it as it sets --icon-stroke-width.`,
		},
		{
			name: `--icon-entrance-delay`,
			description: `How long an entrance recipe waits before it plays. Default 0s. A control sets it so its own motion leads.`,
		},
		{
			name: `--icon-base-opacity`,
			description: `How faint the base is under the glyph. Default 0.3.`,
		},
		{
			name: `--icon-swap-duration`,
			description: `Length of a glyph swap. A fill flip is that swap. A use site reads this, then --icon-swap-preset-duration on a spring icon, then --duration-fast. Reduced motion sets the layer transition to none.`,
		},
		{
			name: `--icon-swap-ease`,
			description: `Curve for the swap's transform and filter. A use site reads this, then --icon-swap-preset-ease on a spring icon, then --ease-out. Opacity stays on --ease-out.`,
		},
		{
			name: `--icon-swap-enter-from`,
			description: `Transform the incoming glyph starts from. A use site reads this, then --icon-swap-preset-enter-from on a spring icon, then scale(0.85).`,
		},
		{
			name: `--icon-swap-exit-to`,
			description: `Transform the outgoing glyph ends on. A use site reads this, then --icon-swap-preset-exit-to on a spring icon, then scale(0.85).`,
		},
		{
			name: `--icon-swap-enter-filter`,
			description: `Filter the incoming glyph starts from. A use site reads this, then --icon-swap-preset-enter-filter on a spring icon, then none.`,
		},
		{
			name: `--icon-swap-exit-filter`,
			description: `Filter the outgoing glyph ends on. A use site reads this, then --icon-swap-preset-exit-filter on a spring icon, then none.`,
		},
	],
	events: [],
	methods: [
		{
			name: `replay`,
			returns: `Promise`,
			description: `Play the shown glyph recipe again from the start, on the same box. A glyph with no recipe returns at once. The promise settles once the recipe is back.`,
		},
	],
	sections: [
		{
			title: `Brand and social icons`,
			body: `Lucide ships no brand glyphs, so they live in \`icon/brands.svg\`: Simple Icons (CC0-1.0), filled paths on the same 24 viewBox, in the text colour. Social and site brands: apple, bluesky, discord, dribbble, facebook, figma, github, gitlab, google, instagram, linkedin, mastodon, medium, npm, reddit, slack, stackoverflow, telegram, tiktok, twitch, whatsapp, x, youtube. AI providers: anthropic, claude, cursor, deepseek, githubcopilot, googlegemini, huggingface, lmstudio, meta, mistralai, nvidia, ollama, openai, openrouter, perplexity, qwen, replicate, xai. Browsers: firefoxbrowser, googlechrome, opera, safari; browserIcon(family) in brands.js turns a browserFamily() name into its logo (Chrome brand-googlechrome, Firefox brand-firefoxbrowser, Safari brand-safari, Opera brand-opera), and Edge, which Simple Icons does not carry, or an unknown family into globe. Languages and tools, for file icons (file-kind.js fileIcon): c, cplusplus, css3, dart, docker, dotenv, git, gnubash, go, graphql, html5, javascript, json, kotlin, less, lua, markdown, openjdk, php, python, react, ruby, rust, sass, svelte, swift, toml, typescript, vuedotjs, yaml; none is a Lucide id. Every brand is reachable as brand-<slug>; a slug Lucide does not already own also works bare (github, claude). x (the close cross) and apple (the fruit) stay Lucide, so those brands are brand-x / brand-apple only. Aliases: twitter is the X logo, gemini is googlegemini, copilot is githubcopilot, mistral is mistralai, grok is the xAI logo. resolveBrandIcon returns '' for any other name, so a caller that paints a provider can show its text when there is no logo.

Regenerate with node generateBrandIcons.mjs; add a brand by extending BRAND_ICONS in brands.js. Every slug comes from the pinned BRAND_ICONS_VERSION (13.21.0) unless BRAND_ICON_VERSIONS pins it to a later release: cursor, deepseek, lmstudio, mistralai, openrouter and qwen come from 16.34.0. The default pin stays because later releases dropped openai, linkedin and slack. A brand no Simple Icons release carries comes from the package BRAND_ICON_PACKAGES names, with its title and license notice: xai is the Lobe Icons mark (MIT, Copyright (c) 2023 LobeHub), and the notice is written into brands.svg.`,
		},
		{
			title: `Device and OS icons`,
			body: `icon/devices.js is the one place that names the glyph for a kind of device and for an operating system, so a card and a panel draw the same mark for the same id. About 100 device types (smartphone, laptop, server, router, printer, camera and more) are Lucide glyphs; about 60 operating systems name a brand mark in brands.svg, drawn as brand-<slug>, with a Lucide glyph for a system that has no mark. An unknown device type or OS takes the generic glyph (cpu, circle-help). A value is matched by its letters and digits alone, so Mac OS X, macOS and darwin are one OS. The exports: DEVICE_TYPE_ICONS (device type id to glyph), OS_BRANDS (OS id to its brand slug), DEVICE_WORDS (the default words of every component that paints them: type-<id>, os-<id>, type-unknown, os-unknown), resolveDeviceType(value) and resolveOs(value) (the id a value names, or an empty string), deviceIcon(value) and osIcon(value) (the ui-icon name), and deviceTypeWordKey(value) and osWordKey(value) (the DEVICE_WORDS key). The OS brand marks in brands.js are almalinux, alpinelinux, android, archlinux, asahilinux, cachyos, centos, debian, deepin, elementary, endeavouros, fedora, freebsd, gentoo, harmonyos, homeassistant, kaios, kalilinux, linux, linuxmint, manjaro, mikrotik, mxlinux, netbsd, nixos, openbsd, openmediavault, opensuse, openwrt, opnsense, pfsense, popos, proxmox, qnap, qubesos, raspberrypi, reactos, redhat, rockylinux, sailfishos, slackware, solus, steam, synology, truenas, ubuntu, unraid, vmware, voidlinux, wearos, windows and zorin. ChromeOS wears the Chrome mark, and an OS with no mark at all (webOS, Solaris, Unix, RTOS, Tizen) keeps its glyph.`,
		},
		{
			title: `Currency and text glyphs`,
			body: `currency-<code> resolves to that currency's sign as a text glyph (currency.js), so every slot that already takes an icon name (menu rows, list items, buttons, input leads) can lead with a currency and needs no new field. ISO 4217 codes read their narrow sign from Intl: currency-usd is $, currency-eur €, currency-jpy ¥. A code Intl has no sign for stands in as itself (currency-chf is CHF). Crypto codes carry their conventional signs: btc ₿, eth Ξ, ltc Ł, doge Ð, usdt ₮, sol ◎, ada ₳, xmr ɱ. The Lucide stroke glyphs (euro, dollar-sign, bitcoin) keep their own names; the currency- family stays text so a list never mixes a stroke € with a text ₩.

state.text paints any short text the same way: filled in currentColor, centred, sized down for two to four characters.`,
		},
		{
			title: `Level glyphs`,
			body: `A level glyph is one part of a whole glyph, such as the inner arcs of the wifi. Drawn alone, a low level sits off the box's centre: wifi-zero is a lone dot at the bottom. A level name draws the part over the whole, faint, so the part keeps the whole's centre and reads as a level of it.

| Name | Part | Base |
| --- | --- | --- |
| wifi-level-1 | wifi-zero | wifi |
| wifi-level-2 | wifi-low | wifi |
| wifi-level-3 | wifi-high | wifi |
| wifi-level-4 | wifi | wifi |

Every slot that takes an icon name takes a level name, so a menu row, a popover trigger and a slider stop show the whole with no field of their own. state.base draws any sprite glyph faint under the icon, and wins over a level name's own. The base sits first in the cell, under the glyph layers that are built, and takes no part in a swap: a level change cross-fades the part while the whole holds still. A base that comes or goes fades on the swap clock, and its layer keeps the last glyph for that fade. --icon-base-opacity sets how faint it is. LEVEL_ICONS in levels.js is the registry, and resolveLevelIcon(name) returns { glyph, base }, or null for any other name. Both are exported from the component module.`,
		},
		{
			title: `Tone glyphs`,
			body: `toneIcon(tone) in tones.js is the glyph a message leads with for its tone, so a warning reads the same wherever it shows. ui-alert and ui-validity-note read it. An unknown tone reads as info.

| Tone | Glyph |
| --- | --- |
| info | info |
| success | circle-check |
| warning | triangle-alert |
| danger | octagon-alert |
| neutral | lightbulb |`,
		},
		{
			title: `Swap motion`,
			body: `A glyph change (name, text, path, or the circle fill) cross-fades on two glyph layers in the same grid cell, so the box never changes size. The new glyph is drawn on the back layer while the shown one stays drawn, untouched, at full strength. The back layer is built only while a swap shows both. At rest an icon holds one layer. The layer a finished swap no longer needs leaves the tree and stays cached, so the next swap draws on it again. The fade starts once the new glyph has ink (a sprite glyph's <use> has a box), after at most 6 frames. Once a page has been idle, WebKit paints nothing for a frame after a <use> is created or re-pointed, so the outgoing glyph is never a new or re-pointed <use>. The wait runs only while the shown glyph measures ink. A change during the fade finishes that fade and starts the next; a change back to the shown glyph while the new one draws cancels the swap. Before mount, out of view, or in a hidden tab, the glyph changes at once. A layer is promoted (will-change) only while it swaps. The motion is the --icon-swap-* token set, which inherits through shadow roots, so a host picks a motion without touching ui-icon. The default is the house cross-fade (scale 0.85, --duration-fast, --ease-out).

glyphSettled() returns a promise that settles once the swap in flight has finished, or at once when none is. ui-menu awaits it so a pick shows its new lead before the dropdown closes.

state.swap '' keeps the cross-fade. state.swap 'spring' declares --icon-swap-preset-* on the icon (2.5 × --duration-fast, cubic-bezier(0.34, 1.56, 0.64, 1), rotate ±150deg scale 0.35, blur 3px). state.swap 'pop' declares a 0.34s half-scale swap (cubic-bezier(0.34, 1.7, 0.64, 1.5), no rotation or blur) so a check can pop in without a second glyph. Each use site is the public --icon-swap-* token, then that preset, then the house default. A parent that sets the public tokens still wins. The preset properties are their own names. Reduced motion sets the layer transition to none.

state.filled true sets fill: currentColor on the circle sprite only. The symbol is one circle with no fill attribute. The fill is part of the glyph key, so turning it on or off cross-fades the empty circle and the filled circle on those same tokens, spring included. A choice menu turns it on with activeCheckFilled.`,
		},
		{
			title: `Entrance recipes`,
			body: `An entrance plays once when its glyph is shown: on mount, when a hidden icon shows, and when a glyph swaps in. It ends on the plain glyph and fills backwards only, so between plays the icon is exactly the sprite glyph. Each one fits what its glyph means, and each is a standalone name that draws its own glyph:

| Name | Glyph | Motion |
| --- | --- | --- |
| animation-tick | check | ticked from the short arm, the way a hand draws one |
| animation-extend | minus | grows out from its centre, overshoots and settles |
| animation-strike | x | both strokes grow out from the crossing, then the cross swells a touch and settles |
| animation-orbit | circle | the ring draws round from twelve o'clock |
| animation-stamp | ban | drops from above, lands like a stamp and settles |
| animation-twinkle | star | spins in and flares past its size with a glint |
| animation-beat | heart | beats in twice, the second beat softer |

reveal is the entrance for any other glyph: it wipes in from the start edge. Use it through state.animated. entranceRecipe(glyph) in animated.js names the entrance for a glyph, reveal for one without its own, and '' for an animation- name, which keeps its own recipe. A control that shows a mark passes it as state.animated: ui-checkbox and ui-tri-state-checkbox do. ENTRANCE_RECIPES is the glyph map; the names come from it.

A sprite glyph's strokes inherit stroke-dasharray and stroke-dashoffset through <use>, so a draw-in sizes its dash to the stroke it draws, measured with getTotalLength(): the check 22.63, each stroke of the x 16.97, the circle 62.84. Strokes in one glyph draw together, so a glyph whose parts should draw in turn (ban's ring and slash) moves as a whole instead. Lengths are the duration tokens, so reduced motion runs an entrance in an instant. --icon-entrance-delay holds the start.

replay() plays the shown glyph's recipe again from the start, on the same box, so a tick can draw itself on every save. The recipe leaves the glyph for one rendered frame and comes back on the next; a glyph that changes in that frame keeps its own recipe. The returned promise settles once the recipe is back.`,
		},
		{
			title: `State`,
			body: `\`<ui-icon .state.name=\${'arrow-up'} .state.size=\${'md'} .state.tone=\${'default'}>\`. Backed by the generated Lucide sprite (\`components/global/icon/sprite.svg\`, every icon in \`lucide-static\`). After upgrading \`lucide-static\`, rebuild it from the uwc root with \`node ./build-sprite.js\`. Bare HTML attrs (\`name=\`) do **not** route into state. Brand glyphs are resolved by \`resolveBrandIcon\`.`,
		},
	],
	author: `Universal Web`,
	date: `2026-11-24`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `4a147119ef93fd2f31369ce9315c799fe271d6cd452b6d613ae23971be97c64c`,
			'index.css': `ea7e9c1deafe77109bee65b503dc6221728d959ebae39c52a813681dc9941166`,
			'index.js': `1299f34442be2886113d10c5ff14d4af39a9aca9245284bcd2ac91f6650fd1a8`,
			'manifest.js': `12ff940f78180fea7936ea06ef3dfe770d56671d36a1a5a912e291559df63149`,
		},
	},
};
export default manifest;
