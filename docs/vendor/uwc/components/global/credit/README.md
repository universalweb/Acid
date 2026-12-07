<i0-component-readme name="credit" tag="ui-credit" version="1.0.5">

# credit — `ui-credit`

| Field | Value |
| --- | --- |
| **Tag** | `ui-credit` |
| **Class** | `UICredit` |
| **Version** | 1.0.5 |
| **Author** | Universal Web |
| **Date** | 2026-11-25 |

ui-credit — one person: a face, a primary line, and a secondary line. layout row is a post or review byline. layout stack is a cast or liner-note cell. href, when set, is a real link. The face is ui-avatar and the lines are ui-text.

## Installation / Usage

### Byline

```html
  <ui-credit .state.name=${'Ada Lovelace'} .state.secondary=${'@ada'} .state.href=${'#ada'}></ui-credit>
```

```js
  import { UICredit } from './index.js';
  const credit = new UICredit({
    name: 'Ada Lovelace',
    secondary: '@ada',
    href: '#ada',
  });
  document.body.append(credit);
```

## Examples

### Cast

```html
  <ui-credit .state.layout=${'stack'} .state.name=${'Grace Hopper'} .state.secondary=${'Rear admiral'}></ui-credit>
```

```js
  import { UICredit } from './index.js';
  const credit = new UICredit({
    layout: 'stack',
    name: 'Grace Hopper',
    secondary: 'Rear admiral',
  });
  document.body.append(credit);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | string | `''` | The primary line, and the name ui-avatar uses for initials when src is empty. |
| `secondary` | string | `''` | The second line: a handle, a role, or a date the caller already formatted. Empty hides the line. |
| `href` | string | `''` | When set, the credit is an anchor with this href. Empty renders a div, not an anchor without a destination. javascript:, data:, and vbscript: are dropped. |
| `src` | string | `''` | Photo URL, forwarded to ui-avatar. Empty uses the initials of name. |
| `layout` | string | `'row'` | row places the face beside the lines (a byline). stack places the face above them (a cast cell). Any other word is row.<br>Values: `'row'`, `'stack'` |
| `size` | string | `'md'` | sm, md, or lg. It sets the avatar size. sm uses a caption name. lg uses a bold name. Any other word is md.<br>Values: `'sm'`, `'md'`, `'lg'` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--credit-stack-measure` | `11rem` | The width of one stack cell. The face is centered in it and a long name wraps inside it. A row byline ignores it and truncates. |

## Two layouts

row is the byline a post or a review puts in a card header: face, name, then the handle or the date, in one line that truncates. stack is one cast cell with three rows: the face, a flexible middle that centres the name, and the role. The role is one line. A rail is a data-grid whose cells stretch to one height, so a short name stays on the same centre line as a wrapped one. --credit-stack-measure caps the cell. When the credit is a card's header, leave the card's avatar slot empty. The credit already drew the face.

## The link

href is a real anchor. The browser does the navigation. There is no credit event. Under a pointer, or on the keyboard, the name takes the accent colour and a line draws under it, and the face scales. A stack cell also lifts a little. prefers-reduced-motion drops the travel and keeps the colour and the line. A credit with no href does not pretend to be clickable.

## Notes

The face is aria-hidden while the name is shown, so the name is read once. REJECTED: pulling the comment author out of ui-message (that row owns avatar, author, time, and chat alignment); a ui-cast row (the row is the scroll area); a verified mark or a follow button (those belong to ui-profile-card).

## Related

- `ui-avatar`
- `ui-text`
- `ui-card`
- `ui-profile-card`
- `ui-scroll-area`

</i0-component-readme>
