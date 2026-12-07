<i0-component-readme name="media-shelf" tag="ui-media-shelf" version="1.0.4">

# media-shelf — `ui-media-shelf`

| Field | Value |
| --- | --- |
| **Tag** | `ui-media-shelf` |
| **Class** | `UIMediaShelf` |
| **Version** | 1.0.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-media-shelf — a titled horizontal row of works of one kind. kind shapes each card: a poster for a movie, show, season, episode, video, album, song, podcast, book or game, a credit for a person, a product card for a store item. Each item's href is its link; arrows step the row a pane at a time.

## Installation / Usage

### Continue watching

```html
<ui-media-shelf
  .state.heading=${'Continue watching'}
  .state.kind=${'episode'}
  .state.items=${this.state.resume}
  .state.actionLabel=${'See all'}
  .state.actionHref=${'/library/continue'}></ui-media-shelf>
```

```js
static state = {
  resume: [
    {
      id: 'cape',
      heading: 'The Borrowed Cape',
      subheading: 'Coin Runners · S2 E4',
      src: '/images/borrowed-cape.jpg',
      href: '/library/coin-runners/s2/e4',
      progress: 60,
    },
  ],
};
```

## Examples

### Films with hearts

```html
<ui-media-shelf
  .state.heading=${'Recently added'}
  .state.caption=${'12 titles'}
  .state.items=${this.state.films}
  .state.heart=${true}
  @media-shelf:favorite=${this.handleFavorite}></ui-media-shelf>
```

```js
// media-shelf:favorite detail.data is id, index, item and favorite. The parent writes the flag.
static state = {
  films: [
    {
      id: 'orbit',
      heading: 'Orbit Nine',
      subheading: '2026',
      src: '/images/orbit-nine.jpg',
      href: '/library/orbit-nine',
      badge: '4K',
      favorite: false,
    },
  ],
};
handleFavorite(domEvent) {
  this.state.films[domEvent.detail.data.index].favorite = domEvent.detail.data.favorite;
}
```

### Cast

```html
<ui-media-shelf
  .state.heading=${'Cast'}
  .state.kind=${'person'}
  .state.items=${this.state.cast}></ui-media-shelf>
```

```js
static state = {
  cast: [
    {
      id: 'ada',
      heading: 'Ada Lovelace',
      subheading: 'Captain Mira',
      href: '/people/ada',
    },
  ],
};
```

### Store items

```html
<ui-media-shelf
  .state.heading=${'From the shop'}
  .state.kind=${'item'}
  .state.items=${this.state.merch}
  @media-shelf:add=${this.handleAdd}></ui-media-shelf>
```

```js
// media-shelf:add detail.data is id, index, item and quantity.
static state = {
  merch: [
    {
      id: 'tee',
      heading: 'Orbit Nine Tee',
      src: '/images/orbit-tee.jpg',
      amount: 28,
      currency: 'USD',
    },
  ],
  cart: [],
};
handleAdd(domEvent) {
  this.state.cart = [
    ...this.state.cart,
    domEvent.detail.data.id,
  ];
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `''` | The row's title. With no heading, caption or action the head takes no room. |
| `caption` | string | `''` | A muted line beside the heading: a count, a hint. |
| `kind` | string | `'movie'` | What every item is. movie, show, season and book: a 2/3 poster. game: 3/4 box art. episode and video: a 16/9 still. album, song and podcast: a 1/1 cover. person: a ui-credit face. item: a ui-product-card. Any other value is movie.<br>Values: `'movie'`, `'show'`, `'season'`, `'episode'`, `'video'`, `'album'`, `'song'`, `'podcast'`, `'book'`, `'game'`, `'person'`, `'item'` |
| `items` | Array<object> | `[]` | { id, heading, subheading?, src, href?, progress?, badge?, badgeTone?, favorite?, ratio? }. A person's subheading is the role. A store item adds amount, original and currency.<br>`id?` string — The card key. The index is used when it is absent.<br>`heading?` string — The card title.<br>`subheading?` string — A second line. A person uses it for the role.<br>`src?` string — The picture address.<br>`href?` string — The card address.<br>`progress?` number — How far the item has been watched.<br>`badge?` string — A short flag.<br>`badgeTone?` string — The flag tone. Empty is neutral.<br>`favorite?` boolean — The heart is on.<br>`ratio?` string — The picture shape. Empty keeps the shelf ratio.<br>`amount?` number — A store price.<br>`original?` number — A store price before the discount.<br>`currency?` string — The price currency. Empty is USD. |
| `size` | string | `'md'` | sm, md or lg: the width of one card, by the shape of its art. Any other word is md. --media-shelf-item-size sets an exact width.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `ratio` | string | `''` | Width / height of every poster's art. Empty takes the kind's. An item's own ratio wins for that item. |
| `heart` | boolean | `false` | A heart beside each poster's caption. A press fires media-shelf:favorite, and the owner writes favorite back onto the item. |
| `heartButton` | object | `{}` | Every poster heart's options, any ui-heart-button state: variant, tone, size, circle, tooltip, icon. Each heart is sm unless this names a size, and an item's favorite still sets pressed.<br>`variant?` string — The face. Unset is ghost, and link is the heart alone.<br>Values: `'ghost'`, `'solid'`, `'outline'`, `'link'`<br>`tone?` string — The face's tone. Unset is neutral.<br>Values: `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'`<br>`size?` string — The button's size. Unset is sm.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'`<br>`circle?` boolean — A round face.<br>`tooltip?` string — The hover text, which is also the button's name.<br>`icon?` string — The glyph. Another closed shape (star, bookmark) fills the same way. |
| `actionLabel` | string | `''` | A link button at the end of the head: See all. Empty leaves it out. A press fires media-shelf:more. |
| `actionHref` | string | `''` | Where the head's link goes. Empty keeps it a button. |
| `arrows` | string | `'auto'` | auto shows an arrow while that side can scroll, always keeps both and disables the one at an end, none draws none. Any other word is auto. A press steps one pane.<br>Values: `'auto'`, `'always'`, `'none'` |
| `surface` | string | `''` | The shelf's own frame, so its words read over a picture or a tinted page. glass is the popup frost, solid the panel colour; either pads the head and the row inside a hairline. Empty, and any other word, draw none. The words under a poster and beside a face always take the legible drop.<br>Values: `''`, `'glass'`, `'solid'` |
| `emptyMessage` | string | `'Nothing here yet.'` | Shown in place of the row while there are no items. |
| `rows` | Array<object> | `[]` | One plain row per item with the shelf's options folded in, written by the shelf. A page does not bind it.<br>`key` string — The row key.<br>`id` string — The card id.<br>`index` number — The source index.<br>`card` string — The card kind the shelf folded in.<br>`heading` string — The card title.<br>`subheading` string — The second line.<br>`src` string — The picture address.<br>`href` string — The card address.<br>`ratio` string — The picture shape.<br>`mediaStyle` string — The picture aspect ratio.<br>`progress` number — How far the item has been watched.<br>`favorite` boolean — The heart is on.<br>`heart` boolean — The shelf shows hearts.<br>`badge` string — The flag.<br>`badgeTone` string — The flag tone.<br>`amount` number — The store price.<br>`original` number — The price before the discount. Null when the item sets none.<br>`currency` string — The price currency. |

## Events

| Name | Data |
| --- | --- |
| `media-shelf:favorite` | `id: string or number, index: number, item: object, favorite: boolean` |
| `media-shelf:add` | `id: string or number, index: number, item: object, quantity: number` |
| `media-shelf:more` | `href: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--media-shelf-item-size` | `the size step for the card's shape` | An exact width for every card. |

## One row, any kind

kind picks the card and the shape of its art, so one tag is every row of a library home: films and books on 2/3 posters, games on 3/4 box art, episodes and videos on 16/9 stills with their progress rail, albums, songs and podcasts on square covers, people as ui-credit faces and store items as ui-product-card tiles. ratio reshapes every poster, and an item's own ratio reshapes that one. A poster's caption is detached, so the card is the art alone and the title and subheading sit under it.

## Links and events

An item's href is its link: a poster's heading and a credit's face become an anchor whose cover fills the card, so a press anywhere follows it and a modified or middle click opens a new tab. A store item has no link; its add button fires media-shelf:add with the quantity. With heart on, a poster's heart fires media-shelf:favorite. Both carry the source item and its index, and the inner poster:favorite and product-card:add stop at the shelf. The head's link button goes to actionHref and fires media-shelf:more.

## Layout

The head is ui-section-header: the heading, the caption beside it and the link at the end, its heading, caption and action parts exported as the shelf's own. The row is a horizontal ui-scroll-area whose track is one grid row of fixed columns, one card wide. A poster paints a ring and a drop outside its box and a scroll area clips, so the area pads its inline edges one step and the shelf pulls it back by that step: the first card starts on the shelf's edge and an arrow's step lands a card there. The track keeps room above and below for a ring or a lift. Card widths by shape and size: portrait 7.5, 9 and 11rem; square 8, 10 and 12.5rem; wide 12, 16 and 20rem; person 6.5, 8.5 and 10rem; store item 11, 13 and 15rem.

## Rows

The shelf folds kind, ratio and heart into one plain row per item whenever items or an option changes, and paints the rows with list. A card is a pure function of its row, so changing an option after mount repaints every card, and a deep write to one item (items.3.favorite) rebuilds the rows.

## Related

- `ui-poster`
- `ui-credit`
- `ui-product-card`
- `ui-scroll-area`
- `ui-section-header`
- `ui-hero-section`
- `ui-media-row`

</i0-component-readme>
