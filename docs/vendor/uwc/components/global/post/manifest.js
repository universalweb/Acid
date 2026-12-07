/**
 * i0-component identity — GENERATED SCAFFOLD, hand-maintained content.
 * Edit every field ABOVE `checksums`. `checksums` is a generated block.
 * Re-render views: `generateManifest.js --from-dir <this-dir> --sync`.
 */
export const manifest = {
	schema: 1,
	name: `post`,
	tag: `ui-post`,
	className: `UIPost`,
	dirName: `post`,
	version: `2.2.3`,
	description: `ui-post — one social post. It renders ui-card, and every control in it is its own component: the byline is ui-credit, like is ui-heart-button, reply, repost and share are ui-icon-button in a ui-region-bar strip at the card's foot, and the menu is ui-menu. The owner writes liked, reposted and every count. A press asks through an event and changes nothing here. With showComments the comments are built into the card and the comment button opens and closes them. A press on any count opens the post's analytics. Both open on the framework's collapse. An empty body wrapper stays in the card and hides, so the card body closes.`,
	examples: [
		{
			title: `Photo post`,
			html: `<ui-post
  .state.name=\${'Ada Lovelace'}
  .state.handle=\${'@ada'}
  .state.timeLabel=\${'2h'}
  .state.time=\${this.state.posted}
  .state.text=\${'Mission patch approved.'}
  .state.images=\${this.state.images}
  .state.liked=\${this.state.liked}
  .state.likeCount=\${this.state.likeCount}
  @post:like=\${this.handleLike}></ui-post>`,
			js: `// post:like detail.data is liked. The post asks; the parent writes the flag and the count.
// post:repost detail.data is reposted. post:reply and post:share carry no fields.
// post:comments detail.data is commentsOpen. post:analytics detail.data is analyticsOpen.
static state = {
  posted: 1710000000000,
  liked: false,
  likeCount: 12,
  images: [
    {
      src: '/images/patch.jpg',
      alt: 'A mission patch',
    },
  ],
};
handleLike(domEvent) {
  const liked = domEvent.detail.data.liked;
  this.state.liked = liked;
  this.state.likeCount += liked === true ? 1 : -1;
}`,
		},
	],
	attributes: [
		{
			name: `name`,
			type: `string`,
			default: `''`,
			description: `The author. The first line of the byline, and the initials of the face when avatar is empty.`,
			sample: `Ada Lovelace`,
		},
		{
			name: `handle`,
			type: `string`,
			default: `''`,
			description: `The second line of the byline, such as @ada.`,
		},
		{
			name: `avatar`,
			type: `string`,
			default: `''`,
			description: `The face image URL, passed to ui-credit.`,
		},
		{
			name: `href`,
			type: `string`,
			default: `''`,
			description: `Makes the byline a real link to the author. Only a safe href is used.`,
		},
		{
			name: `timeLabel`,
			type: `string`,
			default: `''`,
			description: `The short time across from the byline: 2h, Yesterday, 12 Mar. The caller words it. Empty leaves it out.`,
		},
		{
			name: `time`,
			type: `number`,
			default: `0`,
			description: `Epoch milliseconds. The tooltip of timeLabel is its full date and time. 0 is no tooltip.`,
		},
		{
			name: `text`,
			type: `string`,
			default: `''`,
			description: `The words. Line breaks in the string are kept. The default slot renders under it.`,
			sample: `A note on the engine.`,
		},
		{
			name: `images`,
			type: `Array<{ src, alt }>`,
			default: `[]`,
			description: `One picture is a 4/3 ui-image that opens whole in its lightbox. More than one is a two-column ui-gallery.`,
			fields: [
				{
					name: `src`,
					type: `string`,
					description: `Picture address.`,
				},
				{
					name: `alt`,
					type: `string`,
					optional: true,
					description: `Picture text. Empty keeps none.`,
				},
			],
		},
		{
			name: `menu`,
			type: `Array`,
			default: `[]`,
			description: `ui-menu items for the ellipsis menu. Empty leaves the menu out.`,
			fields: [
				{
					name: `label`,
					type: `string`,
					description: `The row label.`,
				},
				{
					name: `value`,
					type: `string`,
					optional: true,
					description: `The value a pick writes.`,
				},
				{
					name: `description`,
					type: `string`,
					optional: true,
					description: `A second line.`,
				},
				{
					name: `icon`,
					type: `string`,
					optional: true,
					description: `The lead glyph.`,
				},
				{
					name: `iconTone`,
					type: `string`,
					optional: true,
					description: `The lead glyph tone.`,
				},
				{
					name: `activeIcon`,
					type: `string`,
					optional: true,
					description: `The lead glyph while the row is active.`,
				},
				{
					name: `leadText`,
					type: `string`,
					optional: true,
					description: `Letters in place of the lead glyph.`,
				},
				{
					name: `keyboard`,
					type: `string`,
					optional: true,
					description: `The shortcut text at the end of the row.`,
				},
				{
					name: `endIcon`,
					type: `string`,
					optional: true,
					description: `A glyph at the end of the row.`,
				},
				{
					name: `href`,
					type: `string`,
					optional: true,
					description: `An address. A pick navigates there.`,
				},
				{
					name: `checkable`,
					type: `boolean`,
					optional: true,
					description: `The row can be checked.`,
				},
				{
					name: `checked`,
					type: `boolean`,
					optional: true,
					description: `The row is checked.`,
				},
				{
					name: `active`,
					type: `boolean`,
					optional: true,
					description: `The row is the active one.`,
				},
				{
					name: `danger`,
					type: `boolean`,
					optional: true,
					description: `The row is a danger action.`,
				},
				{
					name: `disabled`,
					type: `boolean`,
					optional: true,
					description: `The row does not pick.`,
				},
				{
					name: `separator`,
					type: `boolean`,
					optional: true,
					description: `A rule, not a pick.`,
				},
				{
					name: `heading`,
					type: `boolean`,
					optional: true,
					description: `A group label, not a pick.`,
				},
			],
		},
		{
			name: `liked`,
			type: `boolean`,
			default: `false`,
			description: `Fills the heart. The owner writes it back from post:like.`,
		},
		{
			name: `likeCount`,
			type: `number`,
			default: `0`,
			description: `Shown compact beside the heart (1.2K). 0 is not shown. The number is a button that opens the analytics.`,
		},
		{
			name: `replyCount`,
			type: `number`,
			default: `0`,
			description: `Shown beside reply. 0 is not shown. The number is a button that opens the analytics.`,
		},
		{
			name: `reposted`,
			type: `boolean`,
			default: `false`,
			description: `Tints the repost glyph. The owner writes it back from post:repost.`,
		},
		{
			name: `repostCount`,
			type: `number`,
			default: `0`,
			description: `Shown beside repost. 0 is not shown. The number is a button that opens the analytics.`,
		},
		{
			name: `permalink`,
			type: `string`,
			default: `''`,
			description: `The post's own address. With one, timeLabel is a link to it, as the time of a post is on a feed. Empty leaves the time as plain words.`,
		},
		{
			name: `showRepost`,
			type: `boolean`,
			default: `true`,
			description: `Only false leaves repost and its count out of the strip, for a feed that has no repost.`,
		},
		{
			name: `showShare`,
			type: `boolean`,
			default: `true`,
			description: `Only false leaves share out of the strip.`,
		},
		{
			name: `viewCount`,
			type: `number | null`,
			default: `null`,
			description: `How many people saw the post. A number draws the view stat in the strip and the Views figure in the analytics; 0 is a real figure. null is a post whose views are not counted: no view figure is drawn anywhere.`,
		},
		{
			name: `showComments`,
			type: `boolean`,
			default: `false`,
			description: `True builds the comments into the card. The reply button is then named Comments and opens and closes them. Without it the button only sends post:reply.`,
		},
		{
			name: `commentsOpen`,
			type: `boolean`,
			default: `false`,
			description: `Whether the comments are open. The post flips it on a press and sends post:comments. An owner writes true to start a post open, as a post's own page does. It opens nothing without showComments.`,
		},
		{
			name: `comments`,
			type: `Array`,
			default: `[]`,
			description: `The comments, as ui-comment-section items. The owner writes them.`,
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
			name: `commentsLoading`,
			type: `boolean`,
			default: `false`,
			description: `True while the owner reads the comments: a ui-spinner stands in for them.`,
		},
		{
			name: `commentsError`,
			type: `string`,
			default: `''`,
			description: `Why the comments could not be read. The words stand in for the comments and are announced as an alert.`,
		},
		{
			name: `commentSort`,
			type: `string`,
			default: `'newest'`,
			description: `newest, oldest or top. Any other word is newest.`,
			values: [
				`newest`,
				`oldest`,
				`top`,
			],
		},
		{
			name: `showCommentSort`,
			type: `boolean`,
			default: `true`,
			description: `False leaves the section's sort row out.`,
		},
		{
			name: `showCommentVotes`,
			type: `boolean`,
			default: `true`,
			description: `False leaves the score and its arrows out of every comment.`,
		},
		{
			name: `composerName`,
			type: `string`,
			default: `''`,
			description: `The person writing: the face beside the comment box. Empty draws no face.`,
		},
		{
			name: `composerAvatar`,
			type: `string`,
			default: `''`,
			description: `That person's image URL.`,
		},
		{
			name: `analyticsOpen`,
			type: `boolean`,
			default: `false`,
			description: `Whether the analytics are open. The post flips it on a press of any count and sends post:analytics.`,
		},
		{
			name: `stats`,
			type: `Array<{ id, label, value }>`,
			default: `[]`,
			description: `More figures for the analytics, drawn after the post's own. A number is shortened as the counts are (1.2K); words are shown as given. A figure with no label is left out.`,
			fields: [
				{
					name: `id`,
					type: `string`,
					optional: true,
					description: `Figure id. Empty is named from its place.`,
				},
				{
					name: `label`,
					type: `string`,
					description: `The figure name. Empty leaves the figure out.`,
				},
				{
					name: `value`,
					type: `number|string`,
					description: `A number is shortened. Words are shown as given.`,
				},
			],
		},
		{
			name: `hoverBorder`,
			type: `boolean`,
			default: `false`,
			description: `The card's border takes the theme's hover colour while the pointer is over the post or focus is inside it (ui-card hoverBorder).`,
		},
	],
	slots: [
		{
			name: `default`,
			description: `Content between the words and the pictures: a tag, a quoted post, a poll.`,
		},
	],
	cssVars: [
		{
			name: `--post-measure`,
			default: `36rem`,
			description: `The widest the post grows. A feed column narrower than this sets the width instead.`,
		},
	],
	events: [
		{
			name: `post:like`,
		},
		{
			name: `post:repost`,
		},
		{
			name: `post:reply`,
		},
		{
			name: `post:share`,
		},
		{
			name: `post:comments`,
		},
		{
			name: `post:analytics`,
		},
	],
	methods: [
		{
			name: `clearCommentDraft`,
			params: [
				{
					name: `parentId`,
					type: `string`,
					optional: true,
					description: `The comment that was answered. Empty is the comment box.`,
				},
			],
			description: `Empties the box a comment was sent from, once its owner has saved the comment: the reply box under parentId, or the comment box.`,
		},
	],
	sections: [
		{
			title: `The owner writes`,
			body: `post:like carries { liked } and post:repost carries { reposted }: the state the press asks for. The post does not flip either flag or move a count, so a like the server refused never shows as liked. The owner writes the flag and the count back, and the heart fills on that write with its one beat. post:reply and post:share carry no data. The event target is the post. Open and closed are the post's own: it flips commentsOpen and analyticsOpen itself and reports each, post:comments with { commentsOpen } and post:analytics with { analyticsOpen }, so the owner can read from a server as a section opens.`,
		},
		{
			title: `Parts`,
			body: `The card is the chrome and the sheet styles no control. The heart keeps the red and the beat of ui-heart-button, and the repost glyph takes the success tone of ui-icon-button while reposted is true. Each count is its own ui-button in the link variant, in the tone of its control. part names: byline, time, menu, text, media, actions, analytics, comments.`,
		},
		{
			title: `The actions strip`,
			body: `The actions are a strip at the foot of the card: a ui-region-bar a shade apart from the body (--strip-fill), edge to edge, with a hairline toward the body (--strip-rule), and as tall as a header. The card clips it to its corners. Reply, repost and like sit at the start, each with its count, and share sits at the end. The first and the last glyph line up with the text edges of the card. The bar has role toolbar and the name Post actions. showRepost and showShare leave an action out when the feed has no use for it: an action that does nothing is worse than none. Reply and like are always there.`,
		},
		{
			title: `The post's own page`,
			body: `permalink is the address of the post alone. The time becomes a link to it, in the time's own colour until the pointer is on it, so a reader opens the post the way they do on any feed. The owner answers post:share with that same address, by copying it or handing it to the share sheet.`,
		},
		{
			title: `Comments`,
			body: `showComments builds a ui-comment-section into the card, under the action strip, with the card's own padding and a hairline toward the strip, so a reader sees whose comments they are. The reply button is then named Comments, carries aria-expanded, and opens and closes them: one press, one event, post:comments { commentsOpen }, and no post:reply. The section is built the first time the comments open and kept after that, so a half-written comment survives closing them; a feed of closed posts builds none. The owner writes comments, and commentsLoading or commentsError to stand in for them while it reads. commentSort, showCommentSort, showCommentVotes, composerName and composerAvatar are the section's own settings. The section's events pass through the post: comment-section:submit and comment-section:remove are heard on the post, and their detail.source is the section. An owner that cancels comment-section:submit to save the comment itself calls post.clearCommentDraft(parentId) once it is saved: that empties the reply box under parentId, or the comment box.`,
		},
		{
			title: `Analytics`,
			body: `Each count is a button. A press on any of them opens the post's analytics under the strip, and a second press closes them: post:analytics { analyticsOpen }. The figures are open, compact, neutral ui-metric cells in a ruled ui-grid with an 8rem column minimum: Views (only when viewCount is a number), Likes, Reposts (unless showRepost is false), Replies (named Comments with showComments), then the owner's stats. The grid runs out to the card's inner edge, so its rules meet the frame and the labels share the overline's text edge. With a viewCount the strip also has a view stat, whose button opens the same section. A count button names what it counts for a screen reader (12 likes. Post analytics) and carries aria-expanded. A press on a count never likes, reposts or opens the comments: those stay on their own buttons.`,
		},
		{
			title: `Opening`,
			body: `The analytics and the comments each fold open on the framework's collapse grid with data-collapse-fade: the row grows from nothing while the body fades in and settles into place, and closing plays it back. The sheet declares no transition and no keyframes. A closed fold is inert and measures nothing: its padding and hairline sit on a child of the collapse's inner item.`,
		},
		{
			title: `Notes`,
			body: `A feed is a column of ui-post, each with its own comments built in. The post has no slot for comments: showComments is the one way to put them in the card. REJECTED: a thread slot beside the built-in comments (two ways to draw one thing, and the slotted one had no toggle and no opening); opening keyframes or a height transition in this sheet (the collapse grid is the one disclosure, and the fade is its opt-in); a second event beside post:reply for the same press (with showComments the press is post:comments and nothing else); the section's settings as one nested object (every other part of the post is a flat key bound bare); the counts as plain text with a separate analytics button (the number is what a reader presses); the thread as a sibling under the card (a box of its own, cut off from the post it belongs to); a hand-rolled button for repost (every action is a component); one shared count partial (one htmlElement literal is one node, so two call sites showed one count); the card media region for pictures (it sits above the byline, and a post reads words first); native title for the time (the stamp is the tooltip behavior).`,
		},
	],
	related: [
		`ui-card`,
		`ui-credit`,
		`ui-heart-button`,
		`ui-icon-button`,
		`ui-image`,
		`ui-gallery`,
		`ui-menu`,
		`ui-region-bar`,
		`ui-comment-section`,
		`ui-button`,
		`ui-metric`,
		`ui-grid`,
		`ui-spinner`,
	],
	author: `Universal Web`,
	date: `2026-11-21`,
	checksums: {
		algo: `shake256-256`,
		files: {
			'README.md': `0161e3c8ea540d767b72dbfbe694e2e643e87e6b6db4b445a918acf1ed6f5487`,
			'index.css': `242668f419545ab54f3827e07165fdd22771a59786dfac719bfa546f1064271d`,
			'index.js': `ec02c30c5de1360381cd94d3863b0f9171311b3ad8169b8fed4e8088b668b8a0`,
			'manifest.js': `85c0e9e02f77a659fd3ffa3557df790648ae621ac3e4e903a817f20ecdea2cbc`,
		},
	},
};
export default manifest;
