<i0-component-readme name="product-detail" tag="ui-product-detail" version="1.0.8">

# product-detail — `ui-product-detail`

| Field | Value |
| --- | --- |
| **Tag** | `ui-product-detail` |
| **Class** | `UIProductDetail` |
| **Version** | 1.0.8 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-product-detail — A full product page: a media stage, a buy column with price, options and quantity, and tabs with the specifications. The stage has a screenshot rail, the buy column also holds a rating, edition / size / colour options and purchase, and an optional key-art backdrop is an image or a muted video loop.

## Installation / Usage

### Basic

```html
  <ui-product-detail>
    <img slot="media" src="/cover.jpg" alt="Hunt">
  </ui-product-detail>
```

```js
  import { UIProductDetail } from './index.js';
  const host = new UIProductDetail();
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `description` | string | `''` | The overview copy. Hidden while empty, and while tabs are set and the open tab is not overview. |
| `ratingVariant` | string | `'stars'` | Passed to ui-rating. stars draws the row of stars and the number. medallion draws the number alone in a disc. Anything else is stars.<br>Values: `'stars'`, `'medallion'` |
| `showThumbs` | boolean | `true` | The screenshot rail on the stage. Off, and a stage with fewer than two shots, leaves the rail out. |
| `covers` | array | `[]` | Edition choices, a wrapping strip of ui-gallery-thumb ahead of sizes and swatches. Empty leaves the strip out. A press sets coverIndex and emits product-detail:cover. It does not change the stage.<br>`id?` string — The edition key. The press and the key fall back to src, then the index.<br>`src` string — The thumb image.<br>`alt?` string — The thumb's accessible name.<br>`label?` string — Words on the thumb. |
| `coverIndex` | number | `0` | The selected edition. The thumb draws its ring and aria-current. |
| `coversLabel` | string | `''` | The title of the edition strip, and the group's accessible name. Empty leaves the title out. |
| `backgroundImage` | string | `''` | Key art behind the hero. With a video it is the poster and the reduced-motion stand-in. |
| `backgroundVideo` | string | `''` | A looping muted video behind the hero. Pair it with backgroundImage. |
| `tabs` | array | `[]` | Passed to ui-tabs as its items, content remote. Empty leaves the strip out and shows the overview and the specifications in the column.<br>`id` string — The tab id. tab stores it. overview and specifications are the two panes this page draws.<br>`label` string — The words on the tab.<br>`icon?` string — Glyph name.<br>`badge?` number\|boolean\|string — A count above zero, true for a dot, or a word. 0, false and empty show none.<br>`badgeTone?` string — The badge tone. Empty is accent.<br>`badgeLabel?` string — What the tab's name says for the badge. Empty says the badge's own words. |
| `tab` | string | `''` | The open tab's id. Empty becomes the first tab's id once tabs has rows. |
| `tabVariant` | string | `'pill'` | Passed to ui-tabs.<br>Values: `'pill'`, `'generic'`, `'line'`, `'blocks'` |
| `specifications` | array | `[]` | Rows of a definition list. Hidden while empty, and while tabs are set and the open tab is not specifications.<br>`label` string — The term.<br>`value` string — The detail.<br>`id?` string — The row key. Empty uses the label, then the index. |

## Layout

Column stacks and action rows use the global util-layout contract (data-direction / data-gap / data-align / data-justify / data-wrap). The hero and specification rows stay display:grid with authored tracks — two-column templates are not a flex token. Padding, overflow rails, and the 48rem stack breakpoint stay authored.

The stage never sizes to the current image. ui-product-gallery's cover stage takes the box its column gives it, falling back to `--media-stage-aspect` (4 / 3), so switching between a square shot and a 16:10 one leaves the hero, the rail and the buy column where they were. Below 48rem, slotted art gets a 4:3 box of its own.

## Editions

`covers` is the edition chooser: a wrapping strip of ui-gallery-thumb in the buy column's options block, ahead of sizes and swatches, because an edition is a purchase choice like size or colour. `coversLabel` titles it and labels the group (`role="group"`, `aria-labelledby`). `coverIndex` marks the selection with the thumb's inset ring and `aria-current`; a click sets it and emits `product-detail:cover` `{ index, item }`. Choosing an edition does not change the stage — covers are not media.

## Backdrop

`backgroundImage` and / or `backgroundVideo` put key art behind the hero, following product-card's overlay recipe: absolute media, a scrim that is dark in every theme (`oklch(0 0 0 / 0.62)` to `0.82`), and light text tokens on the copy the hero owns (heading, price row, editions, rail captions). Controls keep their theme surfaces. The video is `autoplay muted loop playsinline` with the image as its poster. Its `<source>` carries `media="(prefers-reduced-motion: no-preference)"`, so a reduced-motion user loads no video and keeps the still; a CSS rule hides the video where `<source media>` is unsupported. Pair a video with an image.

## Key art

The backdrop layer and its scrim are core/media/keyArt.js and core/media/key-art.css, the painter ui-hero-section also uses. The class names are key-art, key-art-image and key-art-video. This sheet only flips the text tokens on the copy the hero owns.

</i0-component-readme>
