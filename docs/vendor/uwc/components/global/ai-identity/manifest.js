/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-identity`,
	tag: `ui-ai-identity`,
	className: `UIAiIdentity`,
	dirName: `ai-identity`,
	version: `1.2.3`,
	description: `An author chip: an avatar and a label, with an optional caption under it. An empty label becomes YOU, AI, or SYSTEM from the author. Any other author is shown in capitals. The face can be a photo, initials, a glyph or an agent's seeded glyph, and it can carry an activity ring or a presence dot.`,
	examples: [
		{
			title: `Basic`,
			html: `<ui-ai-identity .state.author=\${'assistant'}></ui-ai-identity>`,
			js: ``,
		},
		{
			title: `A named person`,
			html: `<ui-ai-identity
  .state.author=\${'user'}
  .state.label=\${'Ada'}
  .state.size=\${'md'}></ui-ai-identity>`,
			js: ``,
		},
		{
			title: `A thinking assistant`,
			html: `<ui-ai-identity
  .state.label=\${'Claude'}
  .state.caption=\${'opus 5.5'}
  .state.icon=\${'sparkles'}
  .state.phase=\${'thinking'}></ui-ai-identity>`,
			js: ``,
		},
	],
	attributes: [
		{
			name: `author`,
			type: `string`,
			default: `'assistant'`,
			description: `user is YOU, assistant is AI, system is SYSTEM. Empty leaves the fallback blank. Any other word is shown in capitals. assistant and user also set the label colour.`,
			values: [
				``,
				`user`,
				`assistant`,
				`system`,
			],
			sample: `user`,
		},
		{
			name: `label`,
			type: `string`,
			default: `''`,
			description: `The visible name. Empty uses the author.`,
			sample: `Ada`,
		},
		{
			name: `caption`,
			type: `string`,
			default: `''`,
			description: `A second line under the label, in its own case: the model, a role, a time. Empty keeps one line.`,
		},
		{
			name: `src`,
			type: `string`,
			default: `''`,
			description: `Avatar image address. Empty uses the name.`,
			sample: `/images/robot-frien.jpg`,
		},
		{
			name: `icon`,
			type: `string`,
			default: `''`,
			description: `A ui-icon name drawn as the face in place of the photo and the initials.`,
		},
		{
			name: `agentId`,
			type: `string`,
			default: `''`,
			description: `With no icon, picks the agent's glyph from the ui-agent-icon list, so the same id always gets the same face.`,
		},
		{
			name: `phase`,
			type: `string`,
			default: `''`,
			description: `The avatar's activity ring in its tone. Empty and any other word draw no ring. This is separate from status, the presence dot.`,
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
			name: `status`,
			type: `string`,
			default: `''`,
			description: `The avatar's presence dot. online is success, away warning, busy danger and offline neutral. Empty and any other word draw none.`,
			values: [
				``,
				`online`,
				`away`,
				`busy`,
				`offline`,
			],
		},
		{
			name: `radius`,
			type: `string`,
			default: `'circle'`,
			description: `circle is a disc, rounded uses --radius-md and square is none. Empty and any other word are circle. A ring follows them.`,
			values: [
				`circle`,
				`rounded`,
				`square`,
			],
		},
		{
			name: `size`,
			type: `string`,
			default: `'sm'`,
			description: `Passed through to the avatar: 1.5, 2, 2.5, 3.25 and 4.5rem. Empty and any other word are md.`,
			values: [
				`xs`,
				`sm`,
				`md`,
				`lg`,
				`xl`,
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Author label`,
			body: `authorLabel(author) is exported: user is YOU, assistant is AI, system is SYSTEM, any other author in capitals, and no author is blank. ui-ai-message names its header with it.`,
		},
		{
			title: `Face`,
			body: `The face is a ui-avatar. icon wins over agentId, and either wins over the photo and the initials. phase rings the face in the phase's tone, so a chat header can say its author is thinking or done. status is presence, a dot, and is separate from phase.`,
		},
	],
	related: [
		`ui-avatar`,
		`ui-agent-icon`,
		`ui-ai-message`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `3a4a878429cc9bb10b0eec1082bfa9ce1cc08f373e5b67ba64ef19bc047b8b96`,
			'index.css': `efd860369ad26ef6bcbbe2833cb09279398bfc878d258024b4d3ee0666ba7274`,
			'index.js': `c5d13877bb48d42a24c4c5870fdca3ba1c93de71ae5b708f2a8aee686857fd61`,
			'manifest.js': `79ac158c21f49469b606ab0dbe89b5e2f76f1e896fa480c14c095f6069eb1dde`,
		},
	},
};
export default manifest;
