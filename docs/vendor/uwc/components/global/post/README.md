<i0-component-readme name="post" tag="ui-post" version="2.2.3">

# post — `ui-post`

| Field | Value |
| --- | --- |
| **Tag** | `ui-post` |
| **Class** | `UIPost` |
| **Version** | 2.2.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-post — one social post. It renders ui-card, and every control in it is its own component: the byline is ui-credit, like is ui-heart-button, reply, repost and share are ui-icon-button in a ui-region-bar strip at the card's foot, and the menu is ui-menu. The owner writes liked, reposted and every count. A press asks through an event and changes nothing here. With showComments the comments are built into the card and the comment button opens and closes them. A press on any count opens the post's analytics. Both open on the framework's collapse. An empty body wrapper stays in the card and hides, so the card body closes.

## Installation / Usage

### Photo post

```html
<ui-post
  .state.name=${'Ada Lovelace'}
  .state.handle=${'@ada'}
  .state.timeLabel=${'2h'}
  .state.time=${this.state.posted}
  .state.text=${'Mission patch approved.'}
  .state.images=${this.state.images}
  .state.liked=${this.state.liked}
  .state.likeCount=${this.state.likeCount}
  @post:like=${this.handleLike}></ui-post>
```

```js
// post:like detail.data is liked. The post asks; the parent writes the flag and the count.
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
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | string | `''` | The author. The first line of the byline, and the initials of the face when avatar is empty. |
| `handle` | string | `''` | The second line of the byline, such as @ada. |
| `avatar` | string | `''` | The face image URL, passed to ui-credit. |
| `href` | string | `''` | Makes the byline a real link to the author. Only a safe href is used. |
| `timeLabel` | string | `''` | The short time across from the byline: 2h, Yesterday, 12 Mar. The caller words it. Empty leaves it out. |
| `time` | number | `0` | Epoch milliseconds. The tooltip of timeLabel is its full date and time. 0 is no tooltip. |
| `text` | string | `''` | The words. Line breaks in the string are kept. The default slot renders under it. |
| `images` | Array<{ src, alt }> | `[]` | One picture is a 4/3 ui-image that opens whole in its lightbox. More than one is a two-column ui-gallery.<br>`src` string — Picture address.<br>`alt?` string — Picture text. Empty keeps none. |
| `menu` | Array | `[]` | ui-menu items for the ellipsis menu. Empty leaves the menu out.<br>`label` string — The row label.<br>`value?` string — The value a pick writes.<br>`description?` string — A second line.<br>`icon?` string — The lead glyph.<br>`iconTone?` string — The lead glyph tone.<br>`activeIcon?` string — The lead glyph while the row is active.<br>`leadText?` string — Letters in place of the lead glyph.<br>`keyboard?` string — The shortcut text at the end of the row.<br>`endIcon?` string — A glyph at the end of the row.<br>`href?` string — An address. A pick navigates there.<br>`checkable?` boolean — The row can be checked.<br>`checked?` boolean — The row is checked.<br>`active?` boolean — The row is the active one.<br>`danger?` boolean — The row is a danger action.<br>`disabled?` boolean — The row does not pick.<br>`separator?` boolean — A rule, not a pick.<br>`heading?` boolean — A group label, not a pick. |
| `liked` | boolean | `false` | Fills the heart. The owner writes it back from post:like. |
| `likeCount` | number | `0` | Shown compact beside the heart (1.2K). 0 is not shown. The number is a button that opens the analytics. |
| `replyCount` | number | `0` | Shown beside reply. 0 is not shown. The number is a button that opens the analytics. |
| `reposted` | boolean | `false` | Tints the repost glyph. The owner writes it back from post:repost. |
| `repostCount` | number | `0` | Shown beside repost. 0 is not shown. The number is a button that opens the analytics. |
| `permalink` | string | `''` | The post's own address. With one, timeLabel is a link to it, as the time of a post is on a feed. Empty leaves the time as plain words. |
| `showRepost` | boolean | `true` | Only false leaves repost and its count out of the strip, for a feed that has no repost. |
| `showShare` | boolean | `true` | Only false leaves share out of the strip. |
| `viewCount` | number \| null | `null` | How many people saw the post. A number draws the view stat in the strip and the Views figure in the analytics; 0 is a real figure. null is a post whose views are not counted: no view figure is drawn anywhere. |
| `showComments` | boolean | `false` | True builds the comments into the card. The reply button is then named Comments and opens and closes them. Without it the button only sends post:reply. |
| `commentsOpen` | boolean | `false` | Whether the comments are open. The post flips it on a press and sends post:comments. An owner writes true to start a post open, as a post's own page does. It opens nothing without showComments. |
| `comments` | Array | `[]` | The comments, as ui-comment-section items. The owner writes them.<br>`id` string — The comment. A parentId names this.<br>`parentId?` string — The comment this one answers. Empty, or an id the list does not have, is top-level.<br>`author` string — The name.<br>`handle?` string — Muted text after the name, as written.<br>`href?` string — The author page. With one, the name and the face are links.<br>`avatar?` string — The face image.<br>`text` string — The comment.<br>`time?` number — When it was written. Empty timeLabel says how long ago this was.<br>`timeLabel?` string — The short time beside the name.<br>`votes?` number — The score.<br>`vote?` number — The reader vote on this comment.<br>`expanded?` boolean — False hides the replies under this comment.<br>`removable?` boolean — True adds Delete.<br>`muted?` boolean — The section writes it. True when a collapsed ancestor hides the comment. |
| `commentsLoading` | boolean | `false` | True while the owner reads the comments: a ui-spinner stands in for them. |
| `commentsError` | string | `''` | Why the comments could not be read. The words stand in for the comments and are announced as an alert. |
| `commentSort` | string | `'newest'` | newest, oldest or top. Any other word is newest.<br>Values: `'newest'`, `'oldest'`, `'top'` |
| `showCommentSort` | boolean | `true` | False leaves the section's sort row out. |
| `showCommentVotes` | boolean | `true` | False leaves the score and its arrows out of every comment. |
| `composerName` | string | `''` | The person writing: the face beside the comment box. Empty draws no face. |
| `composerAvatar` | string | `''` | That person's image URL. |
| `analyticsOpen` | boolean | `false` | Whether the analytics are open. The post flips it on a press of any count and sends post:analytics. |
| `stats` | Array<{ id, label, value }> | `[]` | More figures for the analytics, drawn after the post's own. A number is shortened as the counts are (1.2K); words are shown as given. A figure with no label is left out.<br>`id?` string — Figure id. Empty is named from its place.<br>`label` string — The figure name. Empty leaves the figure out.<br>`value` number\|string — A number is shortened. Words are shown as given. |
| `hoverBorder` | boolean | `false` | The card's border takes the theme's hover colour while the pointer is over the post or focus is inside it (ui-card hoverBorder). |

## Slots

| Name | Description |
| --- | --- |
| `default` | Content between the words and the pictures: a tag, a quoted post, a poll. |

## Events

| Name | Data |
| --- | --- |
| `post:like` |  |
| `post:repost` |  |
| `post:reply` |  |
| `post:share` |  |
| `post:comments` |  |
| `post:analytics` |  |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `clearCommentDraft(parentId?)` |  | Empties the box a comment was sent from, once its owner has saved the comment: the reply box under parentId, or the comment box.<br>`parentId?` string — The comment that was answered. Empty is the comment box. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--post-measure` | `36rem` | The widest the post grows. A feed column narrower than this sets the width instead. |

## The owner writes

post:like carries { liked } and post:repost carries { reposted }: the state the press asks for. The post does not flip either flag or move a count, so a like the server refused never shows as liked. The owner writes the flag and the count back, and the heart fills on that write with its one beat. post:reply and post:share carry no data. The event target is the post. Open and closed are the post's own: it flips commentsOpen and analyticsOpen itself and reports each, post:comments with { commentsOpen } and post:analytics with { analyticsOpen }, so the owner can read from a server as a section opens.

## Parts

The card is the chrome and the sheet styles no control. The heart keeps the red and the beat of ui-heart-button, and the repost glyph takes the success tone of ui-icon-button while reposted is true. Each count is its own ui-button in the link variant, in the tone of its control. part names: byline, time, menu, text, media, actions, analytics, comments.

## The actions strip

The actions are a strip at the foot of the card: a ui-region-bar a shade apart from the body (--strip-fill), edge to edge, with a hairline toward the body (--strip-rule), and as tall as a header. The card clips it to its corners. Reply, repost and like sit at the start, each with its count, and share sits at the end. The first and the last glyph line up with the text edges of the card. The bar has role toolbar and the name Post actions. showRepost and showShare leave an action out when the feed has no use for it: an action that does nothing is worse than none. Reply and like are always there.

## The post's own page

permalink is the address of the post alone. The time becomes a link to it, in the time's own colour until the pointer is on it, so a reader opens the post the way they do on any feed. The owner answers post:share with that same address, by copying it or handing it to the share sheet.

## Comments

showComments builds a ui-comment-section into the card, under the action strip, with the card's own padding and a hairline toward the strip, so a reader sees whose comments they are. The reply button is then named Comments, carries aria-expanded, and opens and closes them: one press, one event, post:comments { commentsOpen }, and no post:reply. The section is built the first time the comments open and kept after that, so a half-written comment survives closing them; a feed of closed posts builds none. The owner writes comments, and commentsLoading or commentsError to stand in for them while it reads. commentSort, showCommentSort, showCommentVotes, composerName and composerAvatar are the section's own settings. The section's events pass through the post: comment-section:submit and comment-section:remove are heard on the post, and their detail.source is the section. An owner that cancels comment-section:submit to save the comment itself calls post.clearCommentDraft(parentId) once it is saved: that empties the reply box under parentId, or the comment box.

## Analytics

Each count is a button. A press on any of them opens the post's analytics under the strip, and a second press closes them: post:analytics { analyticsOpen }. The figures are open, compact, neutral ui-metric cells in a ruled ui-grid with an 8rem column minimum: Views (only when viewCount is a number), Likes, Reposts (unless showRepost is false), Replies (named Comments with showComments), then the owner's stats. The grid runs out to the card's inner edge, so its rules meet the frame and the labels share the overline's text edge. With a viewCount the strip also has a view stat, whose button opens the same section. A count button names what it counts for a screen reader (12 likes. Post analytics) and carries aria-expanded. A press on a count never likes, reposts or opens the comments: those stay on their own buttons.

## Opening

The analytics and the comments each fold open on the framework's collapse grid with data-collapse-fade: the row grows from nothing while the body fades in and settles into place, and closing plays it back. The sheet declares no transition and no keyframes. A closed fold is inert and measures nothing: its padding and hairline sit on a child of the collapse's inner item.

## Notes

A feed is a column of ui-post, each with its own comments built in. The post has no slot for comments: showComments is the one way to put them in the card. REJECTED: a thread slot beside the built-in comments (two ways to draw one thing, and the slotted one had no toggle and no opening); opening keyframes or a height transition in this sheet (the collapse grid is the one disclosure, and the fade is its opt-in); a second event beside post:reply for the same press (with showComments the press is post:comments and nothing else); the section's settings as one nested object (every other part of the post is a flat key bound bare); the counts as plain text with a separate analytics button (the number is what a reader presses); the thread as a sibling under the card (a box of its own, cut off from the post it belongs to); a hand-rolled button for repost (every action is a component); one shared count partial (one htmlElement literal is one node, so two call sites showed one count); the card media region for pictures (it sits above the byline, and a post reads words first); native title for the time (the stamp is the tooltip behavior).

## Related

- `ui-card`
- `ui-credit`
- `ui-heart-button`
- `ui-icon-button`
- `ui-image`
- `ui-gallery`
- `ui-menu`
- `ui-region-bar`
- `ui-comment-section`
- `ui-button`
- `ui-metric`
- `ui-grid`
- `ui-spinner`

</i0-component-readme>
