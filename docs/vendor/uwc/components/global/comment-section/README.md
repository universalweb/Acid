<i0-component-readme name="comment-section" tag="ui-comment-section" version="2.1.5">

# comment-section — `ui-comment-section`

| Field | Value |
| --- | --- |
| **Tag** | `ui-comment-section` |
| **Class** | `UICommentSection` |
| **Version** | 2.1.5 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-comment-section — threaded comments. A flat `items` array with `parentId` is drawn as a thread of ui-comment rows: a reply stands under the comment it answers, joined by a thread line. A ui-comment-composer above the thread writes a new comment, and Reply opens one under the comment being answered. Sort is sibling-local (newest / oldest / top).

## Installation / Usage

### Thread

```html
  <ui-comment-section .state.items=${this.state.comments} .state.sort=${'oldest'}
    .state.composerName=${'Ada Lovelace'} .state.composerAvatar=${'/images/robot-frien.jpg'}
    @comment-section:submit=${this.handleSubmit}></ui-comment-section>
```

```js
  import { UICommentSection } from './index.js';
  const section = new UICommentSection({
    items: [
      { id: 'c1', author: 'Ada Lovelace', handle: '@ada', href: '/@ada/', text: 'The overlay sits too low.', time: 1700000000000, votes: 4 },
      { id: 'c2', parentId: 'c1', author: 'Tom Marchi', handle: '@tom', text: 'Raised the track height.', time: 1700000001000 },
    ],
  });
  section.addEventListener('comment-section:submit', (domEvent) => {
    console.log(domEvent.detail.data.text, domEvent.detail.data.parentId);
  });
  document.body.append(section);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | The comments, flat: { id, parentId, author, handle, href, avatar, text, time, timeLabel, votes, vote, expanded, removable }. A parentId that names no comment in the list makes that comment top-level. An id and the parentId that names it must be the same type: '7' does not find 7. An entry with no id is skipped. The section stamps depth, rails, replyCount and muted on each item.<br>`id` string — The comment. A parentId names this.<br>`parentId?` string — The comment this one answers. Empty, or an id the list does not have, is top-level.<br>`author` string — The name.<br>`handle?` string — Muted text after the name, as written.<br>`href?` string — The author page. With one, the name and the face are links.<br>`avatar?` string — The face image.<br>`text` string — The comment.<br>`time?` number — When it was written. Empty timeLabel says how long ago this was.<br>`timeLabel?` string — The short time beside the name.<br>`votes?` number — The score.<br>`vote?` number — The reader vote on this comment.<br>`expanded?` boolean — False hides the replies under this comment.<br>`removable?` boolean — True adds Delete.<br>`muted?` boolean — The section writes it. True when a collapsed ancestor hides the comment. |
| `sort` | string | `'newest'` | Any other word is newest. The sort buttons write it.<br>Values: `'newest'`, `'oldest'`, `'top'` |
| `showSort` | boolean | `true` | False leaves the sort buttons out. |
| `showComposer` | boolean | `true` | False leaves the composer out, for a read-only thread. |
| `showVotes` | boolean | `true` | Only false leaves the score and its arrows out of every comment. Sort by top then orders by time alone. |
| `composerName` | string | `'You'` | The writer: the author of a comment added here, and the face beside the composer. Empty draws no face, and a comment added here is then written by You. |
| `composerAvatar` | string | `''` | The writer's picture, for the face beside the composer and on a comment added here. Empty shows initials from composerName. |
| `composerText` | string | `''` | The draft of a new top-level comment. It clears after the comment is added. A reply's draft is its comment's own. |
| `replyTo` | string | `''` | The id of the comment whose reply box is open, or '' for none. Reply on a row writes it, a second press or Cancel clears it, and clearing it empties that box. |
| `thread` | array | `[]` | Derived from items: the rows in display order with depth, rails and replyCount stamped, less the ones under a collapsed comment. Not a caller knob.<br>`id` string — The comment.<br>`depth` number — How deep the reply sits. The section writes it.<br>`rails` string — One character per level above the row. 1 keeps that level line running. The section writes it.<br>`replyCount` number — How many replies this comment has. The section writes it.<br>`author` string — The name.<br>`text` string — The comment.<br>`expanded?` boolean — False hides the replies under this comment. |

## Events

| Name | Data |
| --- | --- |
| `comment-section:submit` |  |
| `comment-section:reply` |  |
| `comment-section:vote` |  |
| `comment-section:collapse` |  |
| `comment-section:remove` |  |

## The thread

Replies sit under the comment they answer, one step deeper, and the sort orders each group of siblings on its own: newest and oldest by time, top by votes and then by time. The section works out what each row draws from parentId alone: its depth, and its rails, which keep a comment's line running only as far as its last reply. A collapsed comment keeps its own row and drops every row under it. With no comments the list gives way to a ui-empty-state. The rows are containers, so the section takes the width it is given; under 28rem each row draws a smaller face and fewer levels.

## Writing a comment

The box above the thread is a ui-comment-composer and writes a new top-level comment. Reply on a row opens a second box under that comment, with the caret in it, and sends comment-section:reply with { id }. One reply box is open at a time: Reply on another comment moves it, and a second press on the same comment, Cancel, or Escape in an empty box closes it. Sending nothing but spaces does nothing. Otherwise the section sends comment-section:submit with { id, text, parentId }, where parentId is '' for a new comment. Left alone, the section adds the comment to items under composerName, empties the box that sent it and closes a reply box.

## Saving to a server first

comment-section:submit can be cancelled: call preventDefault and nothing is added. The draft and an open reply box stay as they are, so words that could not be saved are still there to send again. Once the comment is saved, write items with the server's copy and empty the box that sent it with clearDraft(parentId): the reply box under that comment, or the composer when there is none. It is the same step the section takes when it adds a comment itself, so a draft in the other box is left alone. comment-section:remove is cancelled the same way.

## Votes and collapse

The section listens for its rows' events. A vote is written onto that item and re-sent as comment-section:vote with { id, value, votes }. A collapse is written onto the item's expanded and re-sent as comment-section:collapse with { id, expanded }. Under top, a vote can move a row.

## Removing a comment

An item with removable true shows Delete on its row. A press sends comment-section:remove with { id }, and it can be cancelled: call preventDefault to keep the comment while a server is asked or the reader confirms, then write items. Left alone, the section takes the comment out of items together with every reply under it, in the caller's order, and drops a reply that was aimed at one of them.

## Beside a post

ui-post builds this section into its card when its showComments is set: the post's comment button opens and closes it, and the owner writes the post's comments, never a section of its own. The section's events pass through the post, so comment-section:submit and comment-section:remove are heard on the ui-post, with the section as detail.source. An owner that cancels comment-section:submit to save the comment itself calls the post's clearCommentDraft(parentId), which calls clearDraft here. The post's replyCount is the owner's to write.

## Notes

REJECTED: a recursive ui-comment-section (N nested list spots, collapse and sort become a tree of diffs); extending ui-message-scroller (stick-to-bottom chat, no thread/vote/collapse); extending ui-message (chat WHO/align policy is the wrong shape); one composer above the thread that also answers replies (the reader is sent away from the comment being answered); a composer of its own beside the row's (both are ui-comment-composer); composing ui-vote-tally (leaderboard).

## Related

- `ui-comment`
- `ui-comment-composer`
- `ui-post`
- `ui-empty-state`

</i0-component-readme>
