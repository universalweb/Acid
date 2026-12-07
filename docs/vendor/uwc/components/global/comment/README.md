<i0-component-readme name="comment" tag="ui-comment" version="2.0.3">

# comment — `ui-comment`

| Field | Value |
| --- | --- |
| **Tag** | `ui-comment` |
| **Class** | `UIComment` |
| **Version** | 2.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-comment — one row in a comment thread: the author's face, then the name, the handle and how long ago over the words, with the actions under them. A reply is indented under the comment it answers and joined to it by a thread line. Reply opens a box under the comment.

## Installation / Usage

### One comment

```html
<ui-comment
  .state.id=${'c1'}
  .state.author=${'Ada Lovelace'}
  .state.handle=${'@ada'}
  .state.href=${'/@ada/'}
  .state.text=${'The overlay sits too low.'}
  .state.time=${this.state.time}
  .state.votes=${this.state.votes}
  .state.replyCount=${2}
  @comment:vote=${this.handleVote}
  @comment:reply=${this.handleReply}></ui-comment>
```

```js
// comment:vote detail.data is id, value, votes.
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
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | string | `''` | The comment's key. Every event carries it. |
| `parentId` | string | `''` | The id of the comment this one answers. Empty is a top-level comment. ui-comment-section reads it to build the thread. |
| `author` | string | `''` | The author's name, at the head of the row. Empty reads Anonymous. |
| `handle` | string | `''` | Shown muted after the name, as written: '@ada'. Empty leaves it out. |
| `href` | string | `''` | The author's page. With one, the name and the face are links to it. A script URL is not a link. |
| `avatar` | string | `''` | The face image. Empty shows initials from the name. |
| `text` | string | `''` | The comment. |
| `time` | number | `0` | When it was written, in epoch milliseconds. The row shows how long ago that was (Now, 12m, 5h, 3d, then the day) and the full date and time in a tooltip. 0 shows no time. |
| `timeLabel` | string | `''` | The owner's own short time, shown instead of the age: '2h', 'Yesterday', '3h · edited'. time still fills the tooltip. |
| `votes` | number | `0` | The score between the two arrows. |
| `vote` | number | `0` | The reader's own vote: 1 up, -1 down. Any other number is none. It marks the pressed arrow. |
| `depth` | number | `0` | How deep the reply is. Each level indents the row one step, a face and its gap wide, so a reply's face stands under the words it answers. Past eight levels the indent stops growing. ui-comment-section stamps it. |
| `rails` | string | `''` | What the indent draws: one character for each level above the comment, 1 where that level's line runs on past this row to a later reply. The last character is the comment's own level, which always draws the bend into its face. ui-comment-section stamps it. Empty draws the bend alone. |
| `replyCount` | number | `0` | The number of direct replies. Above 0 shows the Hide replies button. |
| `expanded` | boolean | `true` | False is a collapsed comment: the button reads Show replies. |
| `muted` | boolean | `false` | Stamped by ui-comment-section on a comment under a collapsed ancestor. The section leaves those out of the thread; the row itself does not read it. |
| `showVotes` | boolean | `true` | Only false leaves the score and its two arrows out, for a thread nobody votes in. ui-comment-section sets it on every row from its own showVotes. |
| `removable` | boolean | `false` | True adds a Delete button. The owner sets it per comment: on the reader's own, or on every one for a moderator. |
| `replying` | boolean | `false` | True opens the reply box under the comment, with the caret in it. The owner writes it; ui-comment-section does. Closing the box empties its draft. |
| `replyText` | string | `''` | The reply being written. Closing the box empties it. |

## Events

| Name | Data |
| --- | --- |
| `comment:vote` |  |
| `comment:reply` |  |
| `comment:submit` |  |
| `comment:cancel` |  |
| `comment:collapse` |  |
| `comment:remove` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--comment-rail` | `color-mix(in oklab, var(--text-main) 16%, transparent)` | The colour of the thread lines. |
| `--comment-space` | `var(--space-5)` | The space above the comment, --space-4 above a reply. Rows touch, so this is the only space between two comments. A list sets it to 0 on its first row. |

## Votes

An arrow sets the reader's vote, and the same arrow again takes it back. The row writes vote and moves votes by the difference, then sends comment:vote with { id, value, votes }. The pressed arrow takes the primary tone and aria-pressed. A like on a comment is this vote: do not set a heart beside it.

## The row

Two columns. The face is a small ui-avatar at the top of the row. Beside it are the name, the handle and the time on one baseline, the words under them, then the actions. The words are text: markup in a name, a handle or a comment is shown, never run. They keep their line breaks. part names: author, handle, time, text.

## Thread lines

A comment with replies showing draws a line down from its face. Each reply draws a bend from that line into its own face, and the line runs on past a reply only when a later reply to the same comment follows, so no line trails off the end of a thread. Rows must touch for the lines to meet: the space between two comments is --comment-space inside the row, and a list of rows has no gap.

## Narrow

The row answers to its own width. Under 28rem the face is smaller, a step of indent is shorter, and only the four nearest levels are drawn, so the words keep most of the line however deep the reply. The row is a container, so it takes the width it is given and offers none of its own.

## Reply and collapse

Reply sends comment:reply with { id } and changes nothing: the owner writes replying. With replying true a ui-comment-composer opens under the comment and takes the caret. Its send button, or Control or Command with Enter, sends comment:submit with { id, text }, and the box stays open with its words until the owner closes it, so a reply that could not be saved is still there. Cancel, or Escape in an empty box, sends comment:cancel with { id }. The collapse button shows only when replyCount is above 0. It flips expanded and sends comment:collapse with { id, expanded }. The replies are sibling rows, so hiding them is the owner's work, which ui-comment-section does.

## Delete

A removable comment has a Delete button after Reply. A press sends comment:remove with { id } and changes nothing here: the owner removes the comment, or asks first. ui-comment-section does the removing.

## In a list

The host takes role listitem, so its parent carries role list. ui-comment-section is that list. A post is ui-post, not this row.

## Notes

REJECTED: composing ui-message (a chat row: the name and a clock time over a bubble, the face at the bubble's foot, and nowhere to hang a thread line or a handle); composing ui-credit (a byline: the face centred on two stacked lines, with no column under it for the line to the replies); composing ui-vote-item (that is a leaderboard row with label+description, not a compact score); nesting ui-comment-section (recursive component — the section is a flat list with depth, this row is one item); a second composer here (the reply box is ui-comment-composer, the same box the section sets above its thread).

## Related

- `ui-comment-section`
- `ui-comment-composer`
- `ui-avatar`
- `ui-post`

</i0-component-readme>
