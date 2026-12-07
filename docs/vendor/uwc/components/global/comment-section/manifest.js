/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `comment-section`,
	tag: `ui-comment-section`,
	className: `UICommentSection`,
	dirName: `comment-section`,
	version: `2.1.5`,
	description: `ui-comment-section — threaded comments. A flat \`items\` array with \`parentId\` is drawn as a thread of ui-comment rows: a reply stands under the comment it answers, joined by a thread line. A ui-comment-composer above the thread writes a new comment, and Reply opens one under the comment being answered. Sort is sibling-local (newest / oldest / top).`,
	examples: [
		{
			title: `Thread`,
			html: `  <ui-comment-section .state.items=\${this.state.comments} .state.sort=\${'oldest'}
    .state.composerName=\${'Ada Lovelace'} .state.composerAvatar=\${'/images/robot-frien.jpg'}
    @comment-section:submit=\${this.handleSubmit}></ui-comment-section>`,
			js: `  import { UICommentSection } from './index.js';
  const section = new UICommentSection({
    items: [
      { id: 'c1', author: 'Ada Lovelace', handle: '@ada', href: '/@ada/', text: 'The overlay sits too low.', time: 1700000000000, votes: 4 },
      { id: 'c2', parentId: 'c1', author: 'Tom Marchi', handle: '@tom', text: 'Raised the track height.', time: 1700000001000 },
    ],
  });
  section.addEventListener('comment-section:submit', (domEvent) => {
    console.log(domEvent.detail.data.text, domEvent.detail.data.parentId);
  });
  document.body.append(section);`,
		},
	],
	attributes: [
		{
			name: `items`,
			type: `array`,
			default: `[]`,
			sample: [
				{
					id: `c1`,
					author: `Ada`,
					text: `The overlay sits too low.`,
				},
				{
					id: `c2`,
					author: `Bea`,
					text: `The type is tight on a phone.`,
				},
				{
					id: `c3`,
					parentId: `c1`,
					author: `Cal`,
					text: `I can lift it one step.`,
				},
			],
			description: `The comments, flat: { id, parentId, author, handle, href, avatar, text, time, timeLabel, votes, vote, expanded, removable }. A parentId that names no comment in the list makes that comment top-level. An id and the parentId that names it must be the same type: '7' does not find 7. An entry with no id is skipped. The section stamps depth, rails, replyCount and muted on each item.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The comment. A parentId names this.`,
				},
				{
					name: `parentId`,
					type: `string`,
					optional: true,
					description: `The comment this one answers. Empty, or an id the list does not have, is top-level.`,
				},
				{
					name: `author`,
					type: `string`,
					description: `The name.`,
				},
				{
					name: `handle`,
					type: `string`,
					optional: true,
					description: `Muted text after the name, as written.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `The author page. With one, the name and the face are links.`,
				},
				{
					name: `avatar`,
					type: `string`,
					optional: true,
					description: `The face image.`,
				},
				{
					name: `text`,
					type: `string`,
					description: `The comment.`,
				},
				{
					name: `time`,
					type: `number`,
					optional: true,
					description: `When it was written. Empty timeLabel says how long ago this was.`,
				},
				{
					name: `timeLabel`,
					type: `string`,
					optional: true,
					description: `The short time beside the name.`,
				},
				{
					name: `votes`,
					type: `number`,
					optional: true,
					description: `The score.`,
				},
				{
					name: `vote`,
					type: `number`,
					optional: true,
					description: `The reader vote on this comment.`,
				},
				{
					name: `expanded`,
					type: `boolean`,
					optional: true,
					description: `False hides the replies under this comment.`,
				},
				{
					name: `removable`,
					type: `boolean`,
					optional: true,
					description: `True adds Delete.`,
				},
				{
					name: `muted`,
					type: `boolean`,
					optional: true,
					description: `The section writes it. True when a collapsed ancestor hides the comment.`,
				},
			],
		},
		{
			name: `sort`,
			type: `string`,
			default: `'newest'`,
			description: `Any other word is newest. The sort buttons write it.`,
			values: [
				`newest`,
				`oldest`,
				`top`,
			],
		},
		{
			name: `showSort`,
			type: `boolean`,
			default: `true`,
			description: `False leaves the sort buttons out.`,
		},
		{
			name: `showComposer`,
			type: `boolean`,
			default: `true`,
			description: `False leaves the composer out, for a read-only thread.`,
		},
		{
			name: `showVotes`,
			type: `boolean`,
			default: `true`,
			description: `Only false leaves the score and its arrows out of every comment. Sort by top then orders by time alone.`,
		},
		{
			name: `composerName`,
			type: `string`,
			default: `'You'`,
			description: `The writer: the author of a comment added here, and the face beside the composer. Empty draws no face, and a comment added here is then written by You.`,
		},
		{
			name: `composerAvatar`,
			type: `string`,
			default: `''`,
			description: `The writer's picture, for the face beside the composer and on a comment added here. Empty shows initials from composerName.`,
		},
		{
			name: `composerText`,
			type: `string`,
			default: `''`,
			description: `The draft of a new top-level comment. It clears after the comment is added. A reply's draft is its comment's own.`,
		},
		{
			name: `replyTo`,
			type: `string`,
			default: `''`,
			description: `The id of the comment whose reply box is open, or '' for none. Reply on a row writes it, a second press or Cancel clears it, and clearing it empties that box.`,
		},
		{
			name: `thread`,
			type: `array`,
			default: `[]`,
			derived: true,
			description: `Derived from items: the rows in display order with depth, rails and replyCount stamped, less the ones under a collapsed comment. Not a caller knob.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					description: `The comment.`,
				},
				{
					name: `depth`,
					type: `number`,
					description: `How deep the reply sits. The section writes it.`,
				},
				{
					name: `rails`,
					type: `string`,
					description: `One character per level above the row. 1 keeps that level line running. The section writes it.`,
				},
				{
					name: `replyCount`,
					type: `number`,
					description: `How many replies this comment has. The section writes it.`,
				},
				{
					name: `author`,
					type: `string`,
					description: `The name.`,
				},
				{
					name: `text`,
					type: `string`,
					description: `The comment.`,
				},
				{
					name: `expanded`,
					type: `boolean`,
					optional: true,
					description: `False hides the replies under this comment.`,
				},
			],
		},
	],
	slots: [],
	cssVars: [],
	events: [
		{
			name: `comment-section:submit`,
		},
		{
			name: `comment-section:reply`,
		},
		{
			name: `comment-section:vote`,
		},
		{
			name: `comment-section:collapse`,
		},
		{
			name: `comment-section:remove`,
		},
	],
	sections: [
		{
			title: `The thread`,
			body: `Replies sit under the comment they answer, one step deeper, and the sort orders each group of siblings on its own: newest and oldest by time, top by votes and then by time. The section works out what each row draws from parentId alone: its depth, and its rails, which keep a comment's line running only as far as its last reply. A collapsed comment keeps its own row and drops every row under it. With no comments the list gives way to a ui-empty-state. The rows are containers, so the section takes the width it is given; under 28rem each row draws a smaller face and fewer levels.`,
		},
		{
			title: `Writing a comment`,
			body: `The box above the thread is a ui-comment-composer and writes a new top-level comment. Reply on a row opens a second box under that comment, with the caret in it, and sends comment-section:reply with { id }. One reply box is open at a time: Reply on another comment moves it, and a second press on the same comment, Cancel, or Escape in an empty box closes it. Sending nothing but spaces does nothing. Otherwise the section sends comment-section:submit with { id, text, parentId }, where parentId is '' for a new comment. Left alone, the section adds the comment to items under composerName, empties the box that sent it and closes a reply box.`,
		},
		{
			title: `Saving to a server first`,
			body: `comment-section:submit can be cancelled: call preventDefault and nothing is added. The draft and an open reply box stay as they are, so words that could not be saved are still there to send again. Once the comment is saved, write items with the server's copy and empty the box that sent it with clearDraft(parentId): the reply box under that comment, or the composer when there is none. It is the same step the section takes when it adds a comment itself, so a draft in the other box is left alone. comment-section:remove is cancelled the same way.`,
		},
		{
			title: `Votes and collapse`,
			body: `The section listens for its rows' events. A vote is written onto that item and re-sent as comment-section:vote with { id, value, votes }. A collapse is written onto the item's expanded and re-sent as comment-section:collapse with { id, expanded }. Under top, a vote can move a row.`,
		},
		{
			title: `Removing a comment`,
			body: `An item with removable true shows Delete on its row. A press sends comment-section:remove with { id }, and it can be cancelled: call preventDefault to keep the comment while a server is asked or the reader confirms, then write items. Left alone, the section takes the comment out of items together with every reply under it, in the caller's order, and drops a reply that was aimed at one of them.`,
		},
		{
			title: `Beside a post`,
			body: `ui-post builds this section into its card when its showComments is set: the post's comment button opens and closes it, and the owner writes the post's comments, never a section of its own. The section's events pass through the post, so comment-section:submit and comment-section:remove are heard on the ui-post, with the section as detail.source. An owner that cancels comment-section:submit to save the comment itself calls the post's clearCommentDraft(parentId), which calls clearDraft here. The post's replyCount is the owner's to write.`,
		},
		{
			title: `Notes`,
			body: `REJECTED: a recursive ui-comment-section (N nested list spots, collapse and sort become a tree of diffs); extending ui-message-scroller (stick-to-bottom chat, no thread/vote/collapse); extending ui-message (chat WHO/align policy is the wrong shape); one composer above the thread that also answers replies (the reader is sent away from the comment being answered); a composer of its own beside the row's (both are ui-comment-composer); composing ui-vote-tally (leaderboard).`,
		},
	],
	related: [
		`ui-comment`,
		`ui-comment-composer`,
		`ui-post`,
		`ui-empty-state`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `229ad00fc44f65c6b0b593c23a5b85e1009b8feafe26a4ed358e0df3d46b038c`,
			'index.css': `c221ba853beec325870c7531d887c7e4c37344e6cb4bb1b164dfbf8b2d7597f5`,
			'index.js': `e1f362daaad289477dcf5dfdc89fde0efb32d66d08605222e3627edad419fca7`,
			'manifest.js': `03f106b94085aabf11f1ff24a82a38732caa296fad22eb1901d9cc54bdce8a54`,
		},
	},
};
export default manifest;
