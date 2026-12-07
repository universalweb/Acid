/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `ai-worker-list`,
	tag: `ui-ai-worker-list`,
	className: `UIAiWorkerList`,
	dirName: `ai-worker-list`,
	version: `2.1.2`,
	description: `An even grid of ui-ai-worker cards. Columns are at least 18rem and auto-fill, so one or two workers keep their card width. Every row is as tall as its tallest card. There is no heading, empty state, or spawn control: the host mounts the list only while it has workers.`,
	examples: [
		{
			title: `Workers`,
			html: `<ui-ai-worker-list .state.items=\${this.state.workers}></ui-ai-worker-list>`,
			js: `static state = {
  workers: [
    {
      id: 'nx-1',
      agent: 'coder',
      phase: 'working',
    },
  ],
};`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			description: `Worker objects. Each one becomes the state of one ui-ai-worker, keyed by id.`,
			sample: [
				{
					id: `uwc-menu-coder`,
					heading: `UWC button text, menu names, and check column`,
					agent: `coder`,
					provider: `claude`,
					model: `opus`,
					effort: `xhigh`,
					phase: `working`,
				},
				{
					id: `nx-advise-4f2a91c0`,
					heading: `Review the morph anchor change`,
					agent: `advisor`,
					provider: `claude`,
					model: `sonnet`,
					effort: `high`,
					phase: `waiting`,
				},
				{
					id: `nx-search-8c1d07aa`,
					agent: `search`,
					provider: `grok`,
					model: `latest`,
					effort: `medium`,
					phase: `stalled`,
					lastError: `No event for 4 minutes; the provider may have hung`,
				},
			],
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `Keys the card. Empty uses the position. Other keys are the worker state and pass through.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `Disables this card. A disabled list disables every card.`,
				},
				{
					name: `show`,
					type: `object`,
					optional: true,
					description: `Parts this worker hides. A key set to false hides that part. The list's show wins on the same key.`,
				},
			],
		},
		{
			name: `disabled`,
			type: `boolean`,
			default: `false`,
			description: `Disables every card. A worker's own disabled still disables its card when the list is not disabled.`,
		},
		{
			name: `show`,
			type: `object`,
			default: `{}`,
			description: `The parts every card hides, as a ui-ai-worker show map: { cost: false } drops the cost icon from each card. It joins each worker's own show, and the list's keys win. It reaches the cards through rowState, so a change applies at once.`,
			fields: [
				{
					name: `status`,
					type: `boolean`,
					optional: true,
					description: `False hides the status part. Anything else shows it.`,
				},
				{
					name: `open`,
					type: `boolean`,
					optional: true,
					description: `False hides the open part. Anything else shows it.`,
				},
				{
					name: `pin`,
					type: `boolean`,
					optional: true,
					description: `False hides the pin part. Anything else shows it.`,
				},
				{
					name: `lock`,
					type: `boolean`,
					optional: true,
					description: `False hides the lock part. Anything else shows it.`,
				},
				{
					name: `hash`,
					type: `boolean`,
					optional: true,
					description: `False hides the hash part. Anything else shows it.`,
				},
				{
					name: `tags`,
					type: `boolean`,
					optional: true,
					description: `False hides the tags part. Anything else shows it.`,
				},
				{
					name: `provider`,
					type: `boolean`,
					optional: true,
					description: `False hides the provider part. Anything else shows it.`,
				},
				{
					name: `model`,
					type: `boolean`,
					optional: true,
					description: `False hides the model part. Anything else shows it.`,
				},
				{
					name: `effort`,
					type: `boolean`,
					optional: true,
					description: `False hides the effort part. Anything else shows it.`,
				},
				{
					name: `cost`,
					type: `boolean`,
					optional: true,
					description: `False hides the cost part. Anything else shows it.`,
				},
				{
					name: `context`,
					type: `boolean`,
					optional: true,
					description: `False hides the context part. Anything else shows it.`,
				},
				{
					name: `stats`,
					type: `boolean`,
					optional: true,
					description: `False hides the stats part. Anything else shows it.`,
				},
				{
					name: `subagents`,
					type: `boolean`,
					optional: true,
					description: `False hides the subagents part. Anything else shows it.`,
				},
				{
					name: `project`,
					type: `boolean`,
					optional: true,
					description: `False hides the project part. Anything else shows it.`,
				},
				{
					name: `branch`,
					type: `boolean`,
					optional: true,
					description: `False hides the branch part. Anything else shows it.`,
				},
				{
					name: `stamp`,
					type: `boolean`,
					optional: true,
					description: `False hides the stamp part. Anything else shows it.`,
				},
				{
					name: `halt`,
					type: `boolean`,
					optional: true,
					description: `False hides the halt part. Anything else shows it.`,
				},
				{
					name: `delete`,
					type: `boolean`,
					optional: true,
					description: `False hides the delete part. Anything else shows it.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [],
	sections: [
		{
			title: `Cards`,
			body: `ai-worker:open, ai-worker:pin, ai-worker:lock, ai-worker:cancel, and ai-worker:dispose bubble from the cards. The host owns pinned and locked: on ai-worker:pin or ai-worker:lock it writes the event's pinned or locked onto that item. Spawn is the host's own control: a list that only mounts with workers cannot offer it at zero.`,
		},
	],
	related: [`ui-ai-worker`, `ui-agent-icon`],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `3f33a6b48ff41fb3d9b148b9a8aa576d18105fb6d6c1ab830d30a2a6f5376ea3`,
			'index.css': `937c9f9b46784dd5d6f4286de81e446a4c8da0b01ebea196b648c4e4020a7a48`,
			'index.js': `3d434d9d9e0cc3879923d0e40eab3045cea31e2b72ea53a1532ac7fc951e2351`,
			'manifest.js': `6266a3b0b4861c9d7f928030c5646a6530857128ab8fc57fc5fef1c34c6dfc58`,
		},
	},
};
export default manifest;
