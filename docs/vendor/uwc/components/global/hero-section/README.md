<i0-component-readme name="hero-section" tag="ui-hero-section" version="2.3.8">

# hero-section — `ui-hero-section`

| Field | Value |
| --- | --- |
| **Tag** | `ui-hero-section` |
| **Class** | `UIHeroSection` |
| **Version** | 2.3.8 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

ui-hero-section — the head of a work's page: a film, a series, an album, a person. Art beside one display title, facts, badges, a synopsis and the actions, over key art. artRatio and artSize shape the art; artGallery makes it a gallery, and backdrops a set of stills that give way one to the next behind it. With no key art the art is blurred into the ground. The frame is a ui-section: a card by default, or a page band, with its contentWidth and height. The rest of the page is the caller's. Presets set it for one kind of work: ui-hero-movie, ui-hero-show, ui-hero-episode, ui-hero-album, ui-hero-profile, ui-hero-book and ui-hero-game.

## Installation / Usage

### Film

```html
<ui-hero-section
  .state.eyebrow=${'Film'}
  .state.heading=${'Orbit Nine'}
  .state.text=${'A house cat in a borrowed cape crosses nine orbits.'}
  .state.art=${this.state.poster}
  .state.facts=${this.state.facts}
  .state.trailerLabel=${'Trailer'}
  .state.favorite=${this.state.favorite}
  @hero-section:play=${this.handlePlay}
  @hero-section:favorite=${this.handleFavorite}>
  <ui-badge slot="badges" .state.label=${'4K'}></ui-badge>
</ui-hero-section>
```

```js
// hero-section:play carries no fields. The parent starts playback.
// hero-section:favorite detail.data is favorite. The parent writes the flag.
// hero-section:trailer carries no fields. hero-section:watched detail.data is watched.
static state = {
  poster: '/images/orbit-nine.jpg',
  favorite: false,
  playing: false,
  facts: [
    {
      id: 'year',
      label: '2026',
    },
  ],
};
handlePlay() {
  this.state.playing = true;
}
handleFavorite(domEvent) {
  this.state.favorite = domEvent.detail.data.favorite;
}
```

## Examples

### A wide still

```html
<ui-hero-section
  .state.eyebrow=${'S2 · E4'}
  .state.heading=${'The Borrowed Cape'}
  .state.art=${this.state.still}
  .state.artRatio=${'16/9'}
  .state.artSize=${'xl'}
  .state.playLabel=${'Resume'}
  .state.favoriteLabel=${''}></ui-hero-section>
```

```js
static state = {
  still: '/images/borrowed-cape.jpg',
};
```

### A person with a photo gallery and a backdrop set

```html
<ui-hero-section
  .state.eyebrow=${'@ada'}
  .state.heading=${'Ada Lovelace'}
  .state.artGallery=${this.state.photos}
  .state.artRatio=${'4/5'}
  .state.artSize=${'lg'}
  .state.backdrops=${this.state.banners}
  .state.playLabel=${''}
  .state.favoriteLabel=${''}
  .state.watchedLabel=${''}></ui-hero-section>
```

```js
static state = {
  photos: [
    {
      src: '/images/ada-engine.jpg',
      alt: 'Ada at the engine',
    },
    {
      src: '/images/ada-garden.jpg',
      alt: 'Ada in the garden',
    },
  ],
  banners: [
    '/images/banner-orbit.jpg',
    '/images/banner-dawn.jpg',
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `frame` | string | `'card'` | card is a framed panel: a bordered ui-section with lg corners that keeps the hero's room on every side, at the top of a page and inside a section alike. band is a page band: square, with no border, padded with the section's own steps, so its copy lines up with the page's other bands. Any other value is card.<br>Values: `'card'`, `'band'` |
| `contentWidth` | string | `'fill'` | The frame's ui-section contentWidth. fill runs the copy across the hero; measure holds it to --section-measure, centred. |
| `height` | string | `'auto'` | The frame's ui-section height. auto is as tall as the content; screen is at least --section-screen, its content centred down it. |
| `heading` | string | `''` | The one title, in the display type. |
| `eyebrow` | string | `''` | A small line over the title: Film, Series, S2 · E4, @handle. Empty hides it. |
| `text` | string | `''` | The synopsis or bio, held to a reading measure. Empty hides it. |
| `art` | string | `''` | The image beside the title, drawn by ui-poster as art only: a poster, a cover, a still, a portrait. Empty leaves the copy full width. |
| `artRatio` | string | `'2/3'` | Width / height of the art: 2/3 a poster, 1/1 a cover or a square portrait, 4/5 a portrait, 3/4 a game box, 16/9 a still. Empty keeps the image's own shape. |
| `artSize` | string | `'md'` | sm, md, lg or xl: how wide the art column is, fluid with the hero. xl suits a wide still. Any other value is md. --hero-section-art-size sets an exact width.<br>Values: `'sm'`, `'md'`, `'lg'`, `'xl'` |
| `artGallery` | Array<{ src, alt, caption? }> | `[]` | Two or more stills are a gallery in the art's place: a ui-gallery viewer in the framed poster, cut to artRatio, with dots and arrows, and a press opens the lightbox. One still is the art. Beside a gallery, art only colours the ground.<br>`src` string — The still.<br>`alt` string — The still name.<br>`caption?` string — The gallery caption. |
| `artFallback` | string | `'none'` | initials: with no picture, the heading's initials fill the art's place, framed like a still. none, empty, and any other word leave the copy full width. |
| `backgroundImage` | string | `''` | The key art still, behind the hero. With no still and no loop the art is used, blurred. |
| `backgroundVideo` | string | `''` | A muted loop over the still. It never loads under reduced motion. It is not playback. |
| `backdrops` | Array<string \| { src }> | `[]` | Two or more stills give way one to the next behind the hero, under the scrim, by backdropTransition. The set holds still under the pointer, while focus is in the hero, and under reduced motion. One backdrop is the still when backgroundImage is empty. A set replaces the loop.<br>`src` string — The picture address. A string entry is that address and carries no fields. |
| `backdropInterval` | number | `8000` | Milliseconds each backdrop holds before the next takes its place. 0 keeps the first. |
| `backdropTransition` | string | `'fade'` | How one backdrop gives way to the next: glide, push, dissolve, zoom, stack, flip, wipe, reel, slide, blur, fade or none. slide moves one track sideways. fade cross-fades. none cuts. The others stack and play that motion. Anything else fades.<br>Values: `'glide'`, `'push'`, `'dissolve'`, `'zoom'`, `'stack'`, `'flip'`, `'wipe'`, `'reel'`, `'slide'`, `'blur'`, `'fade'`, `'none'` |
| `facts` | Array<{ id, label }> | `[]` | ui-meta-list items under the title: year, length, rating.<br>`id` string — The fact.<br>`label` string — The words, such as a year or a rating. |
| `playLabel` | string | `'Play'` | The primary button. Empty hides it. |
| `playIcon` | string | `'play'` | The ui-icon name that leads the primary button: book-open for Read, gamepad-2 for a game. |
| `trailerLabel` | string | `''` | The second button. Empty hides it. |
| `trailerIcon` | string | `'clapperboard'` | The ui-icon name that leads the second button. |
| `favoriteLabel` | string | `'Favorite'` | The name of the heart, shown as its tooltip. Empty leaves the heart out, as on a person's page. With every button left out the actions row takes no room. |
| `watchedLabel` | string | `'Watched'` | The name of the watched toggle, shown as its tooltip. Empty leaves the toggle out, as on an album. |
| `favorite` | boolean | `false` | Fills the heart. The owner writes it back from hero-section:favorite. |
| `watched` | boolean | `false` | Presses the watched toggle, a ui-check-button. The owner writes it back from hero-section:watched. |
| `artSlotted` | boolean | `false` | Written while the art slot holds content. A page does not bind it. |
| `backdropSlides` | Array<{ id, image }> | `[]` | The set's slides, written from backdrops. A page does not bind it.<br>`id` string — The slide key, written from the backdrop.<br>`image` string — The picture address, written from the backdrop. |
| `pointerInside` | boolean | `false` | Written while the pointer is over the hero. A page does not bind it. |
| `focusInside` | boolean | `false` | Written while focus is in the hero. A page does not bind it. |

## Slots

| Name | Description |
| --- | --- |
| `art` | Art in place of the image, at its own size: a logo, a bespoke cover. It takes the art column and rests on the foot with the copy. |
| `badges` | Format and status marks under the facts: ui-badge for 4K, HDR, New episode. |
| `default` | A detail row under the actions, such as a ui-credit for the creator or a page's own buttons. |

## Events

| Name | Data |
| --- | --- |
| `hero-section:play` |  |
| `hero-section:trailer` |  |
| `hero-section:favorite` |  |
| `hero-section:watched` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--key-art-scrim` | `(a dark gradient, densest at the foot)` | The scrim over the key art. It is dark in every theme, because the text over it is light in every theme. |
| `--hero-section-art-size` | `the artSize step` | An exact width for the art column. It wins over artSize at every container width. |

## The ground

Key art comes from core/media/keyArt.js and its sheet, the painter ui-product-detail also uses. backgroundImage and backgroundVideo are the still and the loop, and backdrops a set of stills. With none, the art is the still and the hero blurs it, so every title has a ground in its own colours. Over art the text tokens are light for the whole hero, its buttons mix their washes from those tokens, and play is the light pill, so the hero reads the same in a light theme. The whole hero is then a picture ground (data-picture-ground), so a status tone anywhere under the scrim, a badge, the pressed watched check or a solid button in the detail slot, takes its dark-ground step and ink in every theme.

## The art

artRatio is the art's shape and artSize its width step: a 2/3 poster at md, a 1/1 cover at lg, a 4/5 portrait at lg, a 16/9 still at xl. ui-poster draws it as art only, with the poster edge and a drop the hero sizes from the room around it, so the drop ends inside the hero's edge and the clip that rounds the key art never cuts it. The art slot takes anything else, at its own size.

## Galleries

artGallery puts a ui-gallery viewer in the art's place. The poster is framed, so its edge and drop surround the gallery as they do a still; the gallery's stage takes artRatio, dots and arrows step it, a drag slides the next photo in, and a press opens the lightbox with every photo. The hero turns the gallery's tools off, and its lightbox still keeps the fullscreen toggle and close, so a tap can always leave it. backdrops is a set of stills behind the hero: a fill ui-carousel in fade mode inside the key-art layer, dissolving over twice --duration-slower on --ease-in-out with its scale held at 1. The layer is aria-hidden and takes no pointer, so the set has no dots, arrows, drag or keys. The hero holds it still under the pointer and while focus is inside, and it never moves under reduced motion. The pause and the pace reach the carousel through method spots, so a pause patches the one carousel and the dissolve never starts over. artFallback initials frames the heading's initials, a ui-avatar filling the stage, for a person with no photo.

## One title, one favorite

The display line is the title, ui-heart-button is the favorite and ui-check-button is watched, two large circles: the heart on a solid face, the check on an outline. Both faces are see-through, so they blur the art behind them a little, as the Trailer outline does. Each owns its pressed look and its motion: the heart fills red with a beat, and the check lands on a solid face and writes itself. hero-section:favorite carries { favorite } and hero-section:watched carries { watched }. The owner writes both back. Play and trailer carry no data, and the hero does not navigate or play. playIcon and trailerIcon lead the two buttons, so Read or Install keep their own mark.

## Presets

Each preset is this class with static state only and no methods, so it keeps every key, slot, css variable and event, and the events keep the hero-section: prefix. ui-hero-movie and ui-hero-show: a 2/3 poster and Trailer. ui-hero-episode: a 16/9 still at xl and no heart. ui-hero-album: a 1/1 cover at lg and no watched toggle. ui-hero-profile: a 4/5 portrait at lg, initials with no photo, and no buttons. ui-hero-book: a 2/3 cover, Read with an open book, and Finished. ui-hero-game: 3/4 box art, a gamepad on Play, Trailer, and Completed. A page sets any of those keys back.

## Layout

The frame is one ui-section in the panel tone. A card pads md, which the hero's sheet sets to its room (--space-8, --space-6 under 34rem), in its gutter too, so the room is counted once and the art's drop ends inside the edge. A band takes the section's own padding and drops the border and the corners. The key art clips its picture to its own box, so where the layer ends part way into a pixel the scrim still covers the picture's edge. The art and the copy rest on the foot of the hero. The host is the size container: under 34rem the art stacks above the copy, and an xl still takes the full width there. Seasons, tracks, reviews and the player are sections of the page around the hero, built from ui-tabs, ui-media-row, ui-card and ui-audio-player. REJECTED: a film template and an album template in one class; a second copy of the key-art rules; ui-toggle with a heart icon for the favorite.

## Related

- `ui-hero-movie`
- `ui-hero-show`
- `ui-hero-episode`
- `ui-hero-album`
- `ui-hero-profile`
- `ui-hero-book`
- `ui-hero-game`
- `ui-poster`
- `ui-gallery`
- `ui-carousel`
- `ui-avatar`
- `ui-media-row`
- `ui-heart-button`
- `ui-check-button`
- `ui-meta-list`
- `ui-product-detail`
- `ui-section`

</i0-component-readme>
