<i0-component-readme name="card" tag="ui-card" version="1.4.7">

# card — `ui-card`

| Field | Value |
| --- | --- |
| **Tag** | `ui-card` |
| **Class** | `UICard` |
| **Version** | 1.4.7 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

ui-card — A content card: a media banner, a header with an avatar and a heading, a body, and a row of actions. The header also carries a subheading and a trailing action, and the card is composed on ui-surface for tone, elevation, border and radius.

## Installation / Usage

### Basic

```html
<ui-card .state.heading=${'North'} .state.subheading=${'Ridge'}>
  <p>A quiet trail.</p>
</ui-card>
```

## Examples

### Stacked

```html
<ui-card
  .state.heading=${'North'}
  .state.headerLayout=${'stacked'}>
  <p>A quiet trail.</p>
</ui-card>
```

### Hover border

```html
<ui-card .state.heading=${'North'} .state.hoverBorder=${true}>
  <p>The border takes the theme's hover colour under the pointer.</p>
</ui-card>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `''` | Title text, an h3. A filled header slot replaces it. |
| `subheading` | string | `''` | Line under the title. A filled header slot replaces it. |
| `headerLayout` | string | `'row'` | row keeps the avatar, titles and header action on one line. stacked puts the titles full width below. Any other word is row.<br>Values: `'row'`, `'stacked'` |
| `href` | string | `''` | The whole card's link. The heading becomes the anchor and its cover fills the card, which wears the interactive look. A blank or unsafe value leaves a plain card, and so does a card with no heading or with a filled header slot in its place: there is no anchor then. |
| `interactive` | boolean | `false` | Pointer cursor and the surface's interactive look. It adds no click handling. |
| `hoverBorder` | boolean | `false` | The border takes the theme's hover colour while the pointer is over the card or focus is inside it (ui-surface hoverBorder). A linked card always has it, in --card-link-border. |
| `surfaceState` | object | `{ tone: 'panel', padding: 'none', radius: 'lg', border: true, elevation: '1' }` | State for the composed ui-surface. Override any key. edge is a tone (accent, success, warning, danger, info, neutral): the surface paints that bar. The card has no edge key of its own.<br>`tone?` string — The surface tone. The card default is panel.<br>Values: `'transparent'`, `'neutral'`, `'subtle'`, `'panel'`, `'popup'`, `'inverse'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'accent'`, `'ink'`<br>`fill?` string — The surface fill. Empty keeps the surface default.<br>Values: `'wash'`, `'solid'`<br>`padding?` string — The surface padding. The card default is none, so each region pads itself.<br>Values: `'none'`, `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'`<br>`radius?` string — The corner radius. The card default is lg.<br>Values: `'none'`, `'sm'`, `'md'`, `'lg'`, `'xl'`, `'full'`<br>`elevation?` string — The shadow step. The card default is 1.<br>Values: `'0'`, `'1'`, `'2'`, `'3'`<br>`border?` boolean — A hairline around the surface. The card default is on.<br>`edge?` string — A tone bar: accent, success, warning, danger, info, or neutral. Empty draws none.<br>Values: `'accent'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'neutral'`<br>`edgeSide?` string — The side the bar sits on. The surface default is top.<br>Values: `'top'`, `'bottom'`, `'start'`, `'end'`<br>`flowBorder?` string — The flowing border: hover, always, auto, or beam. Empty draws none.<br>`interactive?` boolean — The card sets this from its own flag and from href, so a value here does not stick.<br>`hoverBorder?` boolean — The card sets this from its own flag and from href, so a value here does not stick. |
| `image` | string | `''` | A cover picture in the media region. It fills the region at its own shape and crops from the centre. The region opens for it with nothing slotted. Empty draws none. |
| `imageAlt` | string | `''` | The name of the cover picture. Empty marks it decorative. |
| `images` | array | `[]` | When set, the media region is a gallery, and it opens with nothing slotted. Each entry is { src, alt? }.<br>`src` string — The picture address.<br>`alt?` string — The picture name. Empty is decorative.<br>`id?` string — Names the picture for a lightbox selection. Empty matches on src. |
| `slideshow` | boolean | `false` | Forwarded to that gallery. |
| `headerSlotted` | boolean | `false` | Written when the avatar, header, or header-action slot has content. A page does not bind it. |
| `headingReplaced` | boolean | `false` | Written while the header slot has content, which replaces the text heading and its link. A page does not bind it. |

## Slots

| Name | Description |
| --- | --- |
| `media` | Edge-to-edge banner above the header. A slotted img, video or picture covers the region. |
| `avatar` | Leading face in the header. |
| `header` | Replaces the heading and subheading, keeping the avatar and header action beside it. |
| `header-action` | Trailing control in the header. |
| `default` | Body content. An empty slot hides the body, so a header-only card keeps the gap under the header and above the actions without an empty box. |
| `actions` | Footer row of controls. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--card-image-aspect` | `16 / 9` | The cover picture's shape where the media region has no height of its own. |
| `--card-padding-inline` | `var(--surface-padding-inline)` | Inline padding of every text region, so the header, body and actions share one edge. |
| `--card-header-padding-block-start` | `var(--surface-padding-block)` | Space above the header. |
| `--card-body-padding-block` | `var(--surface-padding-block)` | Space above and below the body. |
| `--card-actions-padding-block-end` | `var(--surface-padding-block)` | Space below the actions row. |
| `--card-link-border` | `color-mix(in oklab, var(--cyan, var(--teal)) 55%, transparent)` | A linked card's hover border: the frame's border while the pointer is over the card or focus is inside it. The card sets it as the surface's --surface-hover-border. |

## Notes

This is the opposite of ui-surface (a blank Paper) and distinct from ui-panel (a titled section whose header joins a heading and subheading) and ui-expandable-card (a MorphSurface). Optional regions (media, avatar, header-action, actions) collapse when their slot is empty, so an empty slot adds no chrome. `heading`/`subheading` avoid the native `title`/`open` prop-name footgun.

## Header

The header shows when there is title text or when the avatar, header or header-action slot is filled. isSlotFilled is the check. A flattened read of an unassigned slot returns that slot's own fallback, so an unassigned slot never counts as filled: the header slot's fallback is the text titles, and those titles do not open the header by themselves. A composite that forwards its own slot into a card region (`<slot name="banner" slot="media">`) opens that region only when something is assigned through it.

## Height

A card is as tall as its content. When a grid or a flex row stretches the host, the surface fills that height: the body takes the spare room and the actions sit on the foot. Cards in one row share a height, and a card with a solid fill leaves no strip under it. In a row that shrinks, a card keeps the minimum width of its content.

## Shadow and clipping

The surface draws the card's shadow: surfaceState.elevation at rest, and the hover lift when interactive is set. The card never clips its surface, so both paint outside the card. Set surfaceState.elevation to '0' for a flat card. A box that clips and holds a card (a scroll area, a collapsed panel) cuts the shadow at its own edge, so give it padding as deep as the shadow. Content is clipped by the surface frame, and only while that frame has a radius or a border: a card with radius none and no border clips nothing, and its container bounds it.

## A card that is a link

href makes the heading the card's anchor, and its cover (the core .stretched-link rule) fills the card: a press anywhere that is not a control follows the link, a press on the heading does too, and a modified or a middle click opens a new tab. A linked card takes the surface's hover border in the link colour: under a pointer, or while focus is inside the card, the frame lights its border (--card-link-border), and the heading underlines under the pointer or while the link has keyboard focus; the surface also takes its interactive look. The avatar, the header action, the actions row and the image gallery sit above the cover and keep their own press. Body content sits under it, so a control in the body sets position: relative and a z-index of 2 from the page's sheet. With a slotted header, put an anchor with class stretched-link in it to get the same cover. A card that is a link needs no Open button.

## Parts and tokens

image, media, header, heads (the titles box), body and actions are exposed with part. image is the cover picture. The padding tokens are declared on the host, so slotted content inherits them: a composite can read --card-header-padding-block-start to pull an avatar up over the media. A container-driven layout styles the parts from outside, for example `ui-card::part(heads) { order: 0; flex-basis: auto; }` to undo stacked.

</i0-component-readme>
