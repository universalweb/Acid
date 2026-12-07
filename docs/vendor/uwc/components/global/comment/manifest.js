/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `comment`,
	tag: `ui-comment`,
	className: `UIComment`,
	dirName: `comment`,
	version: `2.0.3`,
	description: `ui-comment — one row in a comment thread: the author's face, then the name, the handle and how long ago over the words, with the actions under them. A reply is indented under the comment it answers and joined to it by a thread line. Reply opens a box under the comment.`,
	examples: [
		{
			title: `One comment`,
			html: `<ui-comment
  .state.id=\${'c1'}
  .state.author=\${'Ada Lovelace'}
  .state.handle=\${'@ada'}
  .state.href=\${'/@ada/'}
  .state.text=\${'The overlay sits too low.'}
  .state.time=\${this.state.time}
  .state.votes=\${this.state.votes}
  .state.replyCount=\${2}
  @comment:vote=\${this.handleVote}
  @comment:reply=\${this.handleReply}></ui-comment>`,
			js: `// comment:vote detail.data is id, value, votes.
// comment:reply detail.data is id.
static state = {
  time: 1760342400000,
  votes: 4,
  replyTo: '',
};
handleVote(domEvent) {
  this.state.votes = domEvent.detail.data.votes;
}
handleReply(domEvent) {
  this.state.replyTo = domEvent.detail.data.id;
}`,
		},
	],
	attributes: [
		{
			name: `id`,
			type: `string`,
			default: `''`,
			description: `The comment's key. Every event carries it.`,
		},
		{
			name: `parentId`,
			type: `string`,
			default: `''`,
			description: `The id of the comment this one answers. Empty is a top-level comment. ui-comment-section reads it to build the thread.`,
		},
		{
			name: `author`,
			type: `string`,
			default: `''`,
			sample: `Ada`,
			description: `The author's name, at the head of the row. Empty reads Anonymous.`,
		},
		{
			name: `handle`,
			type: `string`,
			default: `''`,
			description: `Shown muted after the name, as written: '@ada'. Empty leaves it out.`,
		},
		{
			name: `href`,
			type: `string`,
			default: `''`,
			description: `The author's page. With one, the name and the face are links to it. A script URL is not a link.`,
		},
		{
			name: `avatar`,
			type: `string`,
			default: `''`,
			description: `The face image. Empty shows initials from the name.`,
		},
		{
			name: `text`,
			type: `string`,
			default: `''`,
			sample: `The overlay sits too low.`,
			description: `The comment.`,
		},
		{
			name: `time`,
			type: `number`,
			default: `0`,
			description: `When it was written, in epoch milliseconds. The row shows how long ago that was (Now, 12m, 5h, 3d, then the day) and the full date and time in a tooltip. 0 shows no time.`,
		},
		{
			name: `timeLabel`,
			type: `string`,
			default: `''`,
			description: `The owner's own short time, shown instead of the age: '2h', 'Yesterday', '3h · edited'. time still fills the tooltip.`,
		},
		{
			name: `votes`,
			type: `number`,
			default: `0`,
			description: `The score between the two arrows.`,
		},
		{
			name: `vote`,
			type: `number`,
			default: `0`,
			description: `The reader's own vote: 1 up, -1 down. Any other number is none. It marks the pressed arrow.`,
		},
		{
			name: `depth`,
			type: `number`,
			default: `0`,
			description: `How deep the reply is. Each level indents the row one step, a face and its gap wide, so a reply's face stands under the words it answers. Past eight levels the indent stops growing. ui-comment-section stamps it.`,
		},
		{
			name: `rails`,
			type: `string`,
			default: `''`,
			description: `What the indent draws: one character for each level above the comment, 1 where that level's line runs on past this row to a later reply. The last character is the comment's own level, which always draws the bend into its face. ui-comment-section stamps it. Empty draws the bend alone.`,
		},
		{
			name: `replyCount`,
			type: `number`,
			default: `0`,
			description: `The number of direct replies. Above 0 shows the Hide replies button.`,
		},
		{
			name: `expanded`,
			type: `boolean`,
			default: `true`,
			description: `False is a collapsed comment: the button reads Show replies.`,
		},
		{
			name: `muted`,
			type: `boolean`,
			default: `false`,
			description: `Stamped by ui-comment-section on a comment under a collapsed ancestor. The section leaves those out of the thread; the row itself does not read it.`,
		},
		{
			name: `showVotes`,
			type: `boolean`,
			default: `true`,
			description: `Only false leaves the score and its two arrows out, for a thread nobody votes in. ui-comment-section sets it on every row from its own showVotes.`,
		},
		{
			name: `removable`,
			type: `boolean`,
			default: `false`,
			description: `True adds a Delete button. The owner sets it per comment: on the reader's own, or on every one for a moderator.`,
		},
		{
			name: `replying`,
			type: `boolean`,
			default: `false`,
			description: `True opens the reply box under the comment, with the caret in it. The owner writes it; ui-comment-section does. Closing the box empties its draft.`,
		},
		{
			name: `replyText`,
			type: `string`,
			default: `''`,
			description: `The reply being written. Closing the box empties it.`,
		},
	],
	slots: [],
	cssVars: [
		{
			name: `--comment-rail`,
			default: `color-mix(in oklab, var(--text-main) 16%, transparent)`,
			description: `The colour of the thread lines.`,
		},
		{
			name: `--comment-space`,
			default: `var(--space-5)`,
			description: `The space above the comment, --space-4 above a reply. Rows touch, so this is the only space between two comments. A list sets it to 0 on its first row.`,
		},
	],
	events: [
		{
			name: `comment:vote`,
		},
		{
			name: `comment:reply`,
		},
		{
			name: `comment:submit`,
		},
		{
			name: `comment:cancel`,
		},
		{
			name: `comment:collapse`,
		},
		{
			name: `comment:remove`,
		},
	],
	sections: [
		{
			title: `Votes`,
			body: `An arrow sets the reader's vote, and the same arrow again takes it back. The row writes vote and moves votes by the difference, then sends comment:vote with { id, value, votes }. The pressed arrow takes the primary tone and aria-pressed. A like on a comment is this vote: do not set a heart beside it.`,
		},
		{
			title: `The row`,
			body: `Two columns. The face is a small ui-avatar at the top of the row. Beside it are the name, the handle and the time on one baseline, the words under them, then the actions. The words are text: markup in a name, a handle or a comment is shown, never run. They keep their line breaks. part names: author, handle, time, text.`,
		},
		{
			title: `Thread lines`,
			body: `A comment with replies showing draws a line down from its face. Each reply draws a bend from that line into its own face, and the line runs on past a reply only when a later reply to the same comment follows, so no line trails off the end of a thread. Rows must touch for the lines to meet: the space between two comments is --comment-space inside the row, and a list of rows has no gap.`,
		},
		{
			title: `Narrow`,
			body: `The row answers to its own width. Under 28rem the face is smaller, a step of indent is shorter, and only the four nearest levels are drawn, so the words keep most of the line however deep the reply. The row is a container, so it takes the width it is given and offers none of its own.`,
		},
		{
			title: `Reply and collapse`,
			body: `Reply sends comment:reply with { id } and changes nothing: the owner writes replying. With replying true a ui-comment-composer opens under the comment and takes the caret. Its send button, or Control or Command with Enter, sends comment:submit with { id, text }, and the box stays open with its words until the owner closes it, so a reply that could not be saved is still there. Cancel, or Escape in an empty box, sends comment:cancel with { id }. The collapse button shows only when replyCount is above 0. It flips expanded and sends comment:collapse with { id, expanded }. The replies are sibling rows, so hiding them is the owner's work, which ui-comment-section does.`,
		},
		{
			title: `Delete`,
			body: `A removable comment has a Delete button after Reply. A press sends comment:remove with { id } and changes nothing here: the owner removes the comment, or asks first. ui-comment-section does the removing.`,
		},
		{
			title: `In a list`,
			body: `The host takes role listitem, so its parent carries role list. ui-comment-section is that list. A post is ui-post, not this row.`,
		},
		{
			title: `Notes`,
			body: `REJECTED: composing ui-message (a chat row: the name and a clock time over a bubble, the face at the bubble's foot, and nowhere to hang a thread line or a handle); composing ui-credit (a byline: the face centred on two stacked lines, with no column under it for the line to the replies); composing ui-vote-item (that is a leaderboard row with label+description, not a compact score); nesting ui-comment-section (recursive component — the section is a flat list with depth, this row is one item); a second composer here (the reply box is ui-comment-composer, the same box the section sets above its thread).`,
		},
	],
	related: [
		`ui-comment-section`,
		`ui-comment-composer`,
		`ui-avatar`,
		`ui-post`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `1a9f8e939659eabbb63a6e49b1d4bbf41ea85335e7be70ec542483750a30f91c`,
			'index.css': `c4f83976e93d399dd1c18e64bb069fd9679d8cf56934ac242ed19c91f6df2881`,
			'index.js': `d7a7a55570d34a33e74ab92aec7ea498c53e7804dd7898f074264ad6d046cc20`,
			'manifest.js': `a59df8a06490515659bbe55f4a1194b64350fa8ebb54338e2e0dde78769d51d0`,
		},
	},
};
export default manifest;
