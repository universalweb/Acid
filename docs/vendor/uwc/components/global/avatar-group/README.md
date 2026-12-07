<i0-component-readme name="avatar-group" tag="ui-avatar-group" version="1.1.6">

# avatar-group — `ui-avatar-group`

| Field | Value |
| --- | --- |
| **Tag** | `ui-avatar-group` |
| **Class** | `UIAvatarGroup` |
| **Version** | 1.1.6 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

Overlapping avatar stack. Size is a CSS custom property on this host (--avatar-group-size), inherited by children — never copied onto each item. max paints the first N plus a +N overflow chip. Each face shows its person's name on hover, and the +N chip lists the hidden names.

## Installation / Usage

### Basic

```html
  <ui-avatar-group .state.size=${'md'} .state.max=${3}
    .state.items=${[{ name: 'Ada' }, { name: 'Grace' }, { name: 'Alan' }, { name: 'Nix' }]}>
  </ui-avatar-group>
```

```js
  import { UIAvatarGroup } from './index.js';
  const host = new UIAvatarGroup({
    size: 'md',
    max: 3,
    items: [{ name: 'Ada' }, { name: 'Grace' }],
  });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | Avatar state objects passed as-is to ui-avatar via list(). Do not put size on them — the group inherits size via --avatar-group-size. A face's hover content is item.tooltip when set (text, or rich content for a hover card), else item.name. An item's href (and target) makes its face a link to that person.<br>`id?` string — Keys the face. An empty id uses the name, then the position.<br>`src?` string — The photo. Empty draws initials or the icon.<br>`name?` string — The person. It is the hover text when tooltip is empty, and the initials when initials is empty.<br>`initials?` string — The letters on a face with no photo. Empty derives them from the name.<br>`fill?` string — The initials disc colour. Empty keeps the colour hashed from the name.<br>`radius?` string — circle, rounded, or square. Empty is circle.<br>`ring?` boolean — A ring in the panel colour around the face.<br>`status?` string — A presence dot: online, away, busy, or offline. Empty draws none.<br>`badge?` string — The count on the corner. Empty draws none.<br>`badgeTone?` string — The badge tone. Empty keeps the badge default.<br>Values: `'neutral'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'accent'`<br>`tooltip?` string\|object — Hover content. Text is a tooltip. A template or an element is a hover card. Empty uses the name.<br>`href?` string — Makes the face a link. An address that could run script stays a plain face.<br>`target?` string — Where href opens. Empty is this page. _blank is a new tab.<br>`interactive?` boolean — A face with no href that still takes a press.<br>`icon?` string — A ui-icon name. It replaces the photo and the initials.<br>`phase?` string — A ring and corner mark. Presence stays on status.<br>`activityIcon?` string — The corner glyph. Empty uses the phase default.<br>`tintIcon?` boolean — Paints the icon face and the corner mark in the phase tone.<br>`tintBorder?` boolean — Paints the ring in the phase tone.<br>`aria?` object — Screen-reader attributes for the status dot. label overrides the status word. |
| `max` | number | `0` | Max faces to paint. 0 = unlimited. Remainder becomes the +N overflow chip. |
| `size` | string | `'md'` | xs, sm, md, lg, or xl. Reflected as data-size on the host. Sets --avatar-group-size and --avatar-group-font for the faces. Any other word is md.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'` |
| `overflow` | number | `0` | Derived count of hidden faces. Not a caller knob. |
| `visibleItems` | array | `[]` | Derived slice of items for list(). Same object references as items — not an enrichment.<br>`id?` string — Keys the face. An empty id uses the name, then the position.<br>`src?` string — The photo. Empty draws initials or the icon.<br>`name?` string — The person. It is the hover text when tooltip is empty, and the initials when initials is empty.<br>`initials?` string — The letters on a face with no photo. Empty derives them from the name.<br>`fill?` string — The initials disc colour. Empty keeps the colour hashed from the name.<br>`radius?` string — circle, rounded, or square. Empty is circle.<br>`ring?` boolean — A ring in the panel colour around the face.<br>`status?` string — A presence dot: online, away, busy, or offline. Empty draws none.<br>`badge?` string — The count on the corner. Empty draws none.<br>`badgeTone?` string — The badge tone. Empty keeps the badge default.<br>Values: `'neutral'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'accent'`<br>`tooltip?` string\|object — Hover content. Text is a tooltip. A template or an element is a hover card. Empty uses the name.<br>`href?` string — Makes the face a link. An address that could run script stays a plain face.<br>`target?` string — Where href opens. Empty is this page. _blank is a new tab.<br>`interactive?` boolean — A face with no href that still takes a press.<br>`icon?` string — A ui-icon name. It replaces the photo and the initials.<br>`phase?` string — A ring and corner mark. Presence stays on status.<br>`activityIcon?` string — The corner glyph. Empty uses the phase default.<br>`tintIcon?` boolean — Paints the icon face and the corner mark in the phase tone.<br>`tintBorder?` boolean — Paints the ring in the phase tone.<br>`aria?` object — Screen-reader attributes for the status dot. label overrides the status word. |

## Slots

| Name | Description |
| --- | --- |
| `default` | Composed ui-avatar children when items is empty. Faces past max are hidden on slotchange. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--avatar-group-size` |  | Face box size inherited by ui-avatar and the overflow chip. |
| `--avatar-group-font` |  | Face type size inherited by ui-avatar initials and the overflow chip. |
| `--avatar-group-overlap` | `0.28` | How far a face slides under the next one, as a share of the face size. xs is 0.12 and sm is 0.2, so the next face and its ring clear the second initial; md and up are 0.28. |
| `--avatar-ring` | `2px` | Ring width between overlapping faces. Each ui-avatar draws it on its own face, so a square face gets a square ring; the +N chip draws the same ring. |

## Scope

An overlapping stack of nested ui-avatar children, with max and a "+N" overflow. Size is one group-level CSS custom property: shared group styling inherits, it is not copied onto every item. Each ui-avatar keeps its own radius. RTL comes from logical CSS (margin-inline-start).

## Convergence

Composes existing ui-avatar via list('visibleItems', UIAvatar) and the default slot. REJECTED: a second avatar renderer, copying size onto each item, a dedicated overflow avatar with size written onto it (the +N chip is a span that reads the same custom properties).

</i0-component-readme>
