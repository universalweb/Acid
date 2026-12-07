/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `avatar`,
	tag: `ui-avatar`,
	className: `UIAvatar`,
	dirName: `avatar`,
	version: `2.3.4`,
	description: `A photo, initials, or icon face, with an optional status dot, badge, and phase ring.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-avatar
  .state.name=\${'Ada'}
  .state.status=\${'online'}></ui-avatar>`,
			js: ``,
		},
		{
			title: `Initials fill`,
			html: `<ui-avatar
  .state.initials=\${'C'}
  .state.fill=\${'#4285f4'}></ui-avatar>`,
			js: ``,
		},
		{
			title: `A face that links`,
			html: `<ui-avatar
  .state.name=\${'Ada'}
  .state.href=\${'/people/ada'}></ui-avatar>`,
			js: ``,
		},
		{
			title: `A phase`,
			html: `<ui-avatar
  .state.name=\${'Ada'}
  .state.icon=\${'user'}
  .state.phase=\${'coding'}
  .state.tintIcon=\${true}
  .state.tintBorder=\${true}
  .state.size=\${'lg'}></ui-avatar>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `src`,
			type: `string`,
			default: `''`,
			description: `Photo address. The face keeps the size its token gives on both axes whatever the photo's shape, and the photo covers it at its own ratio (object-fit cover), cropped to the middle. Empty, or a photo that fails, shows initials or the icon. A new photo plays transition.`,
		},
		{
			name: `transition`,
			type: `string`,
			default: `'glide'`,
			description: `The motion of a photo change. Next and back each play their own half. Empty and any other word fade.`,
			values: [
				`glide`,
				`push`,
				`dissolve`,
				`zoom`,
				`stack`,
				`flip`,
				`wipe`,
				`reel`,
				`slide`,
				`blur`,
				`fade`,
				`none`,
			],
		},
		{
			name: `transitionIn`,
			type: `string`,
			default: `''`,
			description: `The entering half. Empty uses transition. Any word outside this list fades.`,
			values: [
				``,
				`glide`,
				`push`,
				`dissolve`,
				`zoom`,
				`stack`,
				`flip`,
				`wipe`,
				`reel`,
				`slide`,
				`blur`,
				`fade`,
				`none`,
			],
		},
		{
			name: `transitionOut`,
			type: `string`,
			default: `''`,
			description: `The leaving half. Empty uses transition. Any word outside this list fades.`,
			values: [
				``,
				`glide`,
				`push`,
				`dissolve`,
				`zoom`,
				`stack`,
				`flip`,
				`wipe`,
				`reel`,
				`slide`,
				`blur`,
				`fade`,
				`none`,
			],
		},
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `Person's name. Initials come from it when initials is empty.`,
			sample: `Ada Lovelace`,
		},
		{
			name: `initials`,
			type: `string`,
			default: `''`,
			description: `Letters on the face. Empty derives them from name.`,
		},
		{
			name: `fill`,
			type: `string`,
			default: `''`,
			description: `Initials disc colour. Empty keeps the hashed hue, so an unset fill paints the same disc as before. A string is used as the background.`,
		},
		{
			name: `status`,
			type: `string`,
			default: `''`,
			description: `Presence dot. online is success, away warning, busy danger and offline neutral. Empty and any other word draw none. This is separate from phase.`,
			values: [
				``,
				`online`,
				`away`,
				`busy`,
				`offline`,
			],
		},
		{
			name: `badge`,
			type: `string`,
			default: `''`,
			description: `admin, mod and user bring a glyph, a tone and a label. Empty draws none. Any other word is an icon of that name, tone accent unless badgeTone is set.`,
			values: [
				``,
				`admin`,
				`mod`,
				`user`,
			],
		},
		{
			name: `badgeTone`,
			type: `string`,
			default: `''`,
			values: [
				`neutral`,
				`success`,
				`warning`,
				`danger`,
				`info`,
				`accent`,
			],
			description: `Overrides the badge tone. Empty keeps the preset tone, or accent for a free icon name.`,
		},
		{
			name: `failedSrc`,
			type: `string`,
			default: `''`,
			description: `The photo address that failed to load. The face writes it. A page does not bind it.`,
			derived: true,
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `1.5, 2, 2.5, 3.25 and 4.5rem. Empty and any other word are md. Inside ui-avatar-group the group's --avatar-group-size wins.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
			],
		},
		{
			name: `radius`,
			type: `string`,
			default: `'circle'`,
			description: `circle is a disc, rounded uses --radius-md and square is none. Empty and any other word are circle. The photo, the initials and the phase ring follow it.`,
			values: [
				`circle`,
				`rounded`,
				`square`,
			],
		},
		{
			name: `ring`,
			type: `boolean`,
			default: `false`,
			description: `A ring in the panel colour around the face, following its radius. Use it when the face overlaps a banner or another face.`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `A ui-icon name. When set, that glyph is the face instead of the photo and the initials.`,
		},
		{
			name: `phase`,
			type: `string`,
			default: `''`,
			description: `A ring and a tone on the face. Empty and any other word draw no ring. This is separate from status, the presence dot.`,
			values: [
				``,
				`idle`,
				`busy`,
				`dead`,
				`thinking`,
				`coding`,
				`starting`,
				`destroying`,
				`done`,
				`error`,
				`warning`,
				`closing`,
			],
		},
		{
			name: `activityIcon`,
			type: `string`,
			default: `''`,
			description: `Corner ui-icon. Empty uses the activity default: dead x, coding code, done check, error circle-x, warning triangle-alert. Other activities have no mark unless this is set.`,
		},
		{
			name: `tintIcon`,
			type: `boolean`,
			default: `false`,
			description: `Paints an icon face and the corner mark in the phase's tone. Off, both are ink. A photo or initials face keeps its own colours.`,
		},
		{
			name: `tintBorder`,
			type: `boolean`,
			default: `false`,
			description: `Paints the phase ring in the phase's tone. Off, the ring is ink. Idle and closing are neutral and keep their faint ink ring.`,
		},
		{
			name: `tooltip`,
			type: `string`,
			default: `''`,
			description: `Hover content for the face. Plain text, or rich tooltip content. It sits on the face, so a photo, initials, and an icon all show it.`,
		},
		{
			name: `href`,
			type: `string`,
			default: `''`,
			description: `Where the face goes when pressed: a path in the site, or an http, https or mailto address. A link covers the whole face, corner marks included, so a press anywhere on it follows, a modified or a middle click opens a new tab, and an app router takes it like any link. The person's name names the link. The face rises a little under a pointer. Every press emits avatar:click. Empty keeps the face plain unless interactive is on. An address that could run script stays plain.`,
		},
		{
			name: `target`,
			type: `string`,
			default: `''`,
			description: `Where the link opens. Empty is this page. _blank opens a new tab and adds rel noopener noreferrer. Any other word is set on the link.`,
			values: [``, `_blank`],
		},
		{
			name: `interactive`,
			type: `boolean`,
			default: `false`,
			description: `A face with no href that still takes a press. A button covers the whole face, named by the person, and a press emits avatar:click. Off, and with no href, the face stays plain. An href stays a link either way.`,
		},
		{
			name: `aria`,
			type: `object`,
			default: `{}`,
			description: `Screen-reader attributes for the status dot. The dot is named by status. aria.label overrides that dot. The badge keeps its own label.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					optional: true,
					description: `Names the status dot. It overrides the status word.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--avatar-group-size`,
			default: `the size step`,
			description: `Face size. ui-avatar-group sets it. A standalone face uses the size step: 1.5, 2, 2.5, 3.25, or 4.5rem.`,
		},
		{
			name: `--avatar-group-font`,
			default: `the size step's type`,
			description: `Initials size. ui-avatar-group sets it. A standalone face uses the type step for its size.`,
		},
		{
			name: `--avatar-ring-width`,
			default: `0.1875rem`,
			description: `Ring width while ring is on.`,
		},
		{
			name: `--avatar-ring-color`,
			default: `var(--background-panel)`,
			description: `Ring colour. Match it to the surface the face sits on.`,
		},
		{
			name: `--avatar-activity-ring`,
			default: `unset`,
			description: `Phase ring colour. Unset, the ring is ink, or the phase's tone under tintBorder. Set this on the host to override both. Idle and closing still draw it faint.`,
		},
		{
			name: `--avatar-activity-mark`,
			default: `unset`,
			description: `Phase corner-mark colour. Unset, the mark is ink, or the phase's tone under tintIcon. Set this on the host to override both.`,
		},
		{
			name: `--avatar-ring`,
			default: `0`,
			description: `Inherited ring width, drawn on the face. ui-avatar-group sets it for every face; ring sets it from --avatar-ring-width.`,
		},
	],
	events: [
		{
			name: `avatar:load-change`,
			data: {
				state: `string`,
				src: `string`,
			},
		},
		{
			name: `avatar:click`,
			data: {
				name: `string`,
				href: `string`,
			},
		},
	],
	sections: [
		{
			title: `Phase tones`,
			body: `Each phase puts its tone on the face as data-tone, and the core [data-tone] map turns that into --tone-fill. busy, thinking, coding and starting are accent; dead, destroying and error are danger; done is success; warning is warning; idle and closing are neutral. The ring keeps a style per phase, so the phases stay apart in ink: faint for idle, a turning arc for busy, dashed for thinking, a pulse for starting, dotted for destroying, faded for closing, and solid with a corner mark for dead, coding, done, error and warning. On a rounded or square face busy walks its lit edge round the frame instead of turning. Reduced motion stops the arc, the walk and the pulse.`,
		},
		{
			title: `Press`,
			body: `interactive gives a face with no href a press of its own, and a face with an href is a link. Every press of the face, the link or the button, emits avatar:click with the name and the href. The event is a notice, so it does not cancel the press. A face that only emits has no href. A path in the site goes through the app's router. A mail address opens mail.`,
		},
	],
	related: [`ui-agent-icon`, `ui-avatar-group`],
	author: `Universal Web`,
	date: `2026-12-05`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `7b8a7118e726654ecd700ff1f1af35534251da5f24a006a395bf9146654e9bcd`,
			'index.css': `8d383f5bfba943a5438e3a608c2e713afdcd8d5de8c1a7923edee35d15e18ac7`,
			'index.js': `b296c6b8be70ac2afa51f1bce6c3eef27d03c0df457366870bdfe2b82c4f87c6`,
			'manifest.js': `0c73c364a1172ac34580689e420d8eaba4f9bc3eebc39ee076575e980af08eb4`,
		},
	},
};
export default manifest;
