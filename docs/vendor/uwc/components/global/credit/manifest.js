/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `credit`,
	tag: `ui-credit`,
	className: `UICredit`,
	dirName: `credit`,
	version: `1.0.5`,
	description: `ui-credit — one person: a face, a primary line, and a secondary line. layout row is a post or review byline. layout stack is a cast or liner-note cell. href, when set, is a real link. The face is ui-avatar and the lines are ui-text.`,
	examples: [
		{
			title: `Byline`,
			html: `  <ui-credit .state.name=\${'Ada Lovelace'} .state.secondary=\${'@ada'} .state.href=\${'#ada'}></ui-credit>`,
			js: `  import { UICredit } from './index.js';
  const credit = new UICredit({
    name: 'Ada Lovelace',
    secondary: '@ada',
    href: '#ada',
  });
  document.body.append(credit);`,
		},
		{
			title: `Cast`,
			html: `  <ui-credit .state.layout=\${'stack'} .state.name=\${'Grace Hopper'} .state.secondary=\${'Rear admiral'}></ui-credit>`,
			js: `  import { UICredit } from './index.js';
  const credit = new UICredit({
    layout: 'stack',
    name: 'Grace Hopper',
    secondary: 'Rear admiral',
  });
  document.body.append(credit);`,
		},
	],
	attributes: [
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `The primary line, and the name ui-avatar uses for initials when src is empty.`,
			sample: `Ada Lovelace`,
		},
		{
			name: `secondary`,
			type: `string`,
			default: `''`,
			description: `The second line: a handle, a role, or a date the caller already formatted. Empty hides the line.`,
			sample: `Mathematician`,
		},
		{
			name: `href`,
			type: `string`,
			default: `''`,
			description: `When set, the credit is an anchor with this href. Empty renders a div, not an anchor without a destination. javascript:, data:, and vbscript: are dropped.`,
		},
		{
			name: `src`,
			type: `string`,
			default: `''`,
			description: `Photo URL, forwarded to ui-avatar. Empty uses the initials of name.`,
		},
		{
			name: `layout`,
			type: `string`,
			default: `'row'`,
			description: `row places the face beside the lines (a byline). stack places the face above them (a cast cell). Any other word is row.`,
			values: [`row`, `stack`],
		},
		{
			name: `size`,
			type: `string`,
			default: `'md'`,
			description: `sm, md, or lg. It sets the avatar size. sm uses a caption name. lg uses a bold name. Any other word is md.`,
			values: [
				`sm`,
				`md`,
				`lg`,
			],
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--credit-stack-measure`,
			default: `11rem`,
			description: `The width of one stack cell. The face is centered in it and a long name wraps inside it. A row byline ignores it and truncates.`,
		},
	],
	events: [],
	sections: [
		{
			title: `Two layouts`,
			body: `row is the byline a post or a review puts in a card header: face, name, then the handle or the date, in one line that truncates. stack is one cast cell with three rows: the face, a flexible middle that centres the name, and the role. The role is one line. A rail is a data-grid whose cells stretch to one height, so a short name stays on the same centre line as a wrapped one. --credit-stack-measure caps the cell. When the credit is a card's header, leave the card's avatar slot empty. The credit already drew the face.`,
		},
		{
			title: `The link`,
			body: `href is a real anchor. The browser does the navigation. There is no credit event. Under a pointer, or on the keyboard, the name takes the accent colour and a line draws under it, and the face scales. A stack cell also lifts a little. prefers-reduced-motion drops the travel and keeps the colour and the line. A credit with no href does not pretend to be clickable.`,
		},
		{
			title: `Notes`,
			body: `The face is aria-hidden while the name is shown, so the name is read once. REJECTED: pulling the comment author out of ui-message (that row owns avatar, author, time, and chat alignment); a ui-cast row (the row is the scroll area); a verified mark or a follow button (those belong to ui-profile-card).`,
		},
	],
	related: [
		`ui-avatar`,
		`ui-text`,
		`ui-card`,
		`ui-profile-card`,
		`ui-scroll-area`,
	],
	author: `Universal Web`,
	date: `2026-11-25`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `4fa0ac1dd0164c83ba9ce2508e4bf1f7ea7b39865a3c807d183819200a6477b3`,
			'index.css': `447c789929dc12e370342ce4de763d80f7e486ad6c67b0cf0ff65e09bd05b634`,
			'index.js': `c474d1ce05de7b35476d5ac47390edf308bab08e51b384ce079c94f1e30c2792`,
			'manifest.js': `cd915d4e98455031f794aab1dd3afcfc32cb02340c5b0da91525738ee7844fb2`,
		},
	},
};
export default manifest;
