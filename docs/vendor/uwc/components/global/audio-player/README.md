<i0-component-readme name="audio-player" tag="ui-audio-player" version="1.2.6">

# audio-player — `ui-audio-player`

| Field | Value |
| --- | --- |
| **Tag** | `ui-audio-player` |
| **Class** | `UIAudioPlayer` |
| **Version** | 1.2.6 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-audio-player — a player for music and recordings: artwork, a title and an artist, a seek bar with the clock, play and pause, 10 second skips, mute, volume and speed. The cover and the banner are ui-gallery parts: a set slides under a drag, and a press opens the art in a lightbox unless the page takes the press. It extends the shared media player transport, so its keys and its events match ui-video-player.

## Installation / Usage

### Track

```html
<ui-audio-player
  .state.src=${this.state.src}
  .state.heading=${'Low Gravity'}
  .state.artist=${'The Helmets'}
  .state.artworkSrc=${this.state.artworkSrc}
  @audio-player:complete=${this.handleNextTrack}></ui-audio-player>
```

```js
// audio-player:complete detail.data is src. play, pause, change and error carry src too. error also carries message.
static state = {
  src: '/audio/low-gravity.mp3',
  artworkSrc: '/images/cover.jpg',
  played: '',
};
handleNextTrack(domEvent) {
  this.state.played = domEvent.detail.data.src;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `src` | string | `''` | The audio file. Empty shows the No audio source block in place of the transport. |
| `heading` | string | `''` | The track title. It also names the player region; with none the region is Audio player. |
| `artist` | string | `''` | A second line under the title. Empty hides it. |
| `artworkSrc` | string | `''` | The cover image. Empty, with no artworkGallery, shows a music glyph in its place. |
| `artworkGallery` | Array<string\|{src, alt?}> | `[]` | Two or more covers are a set: they slide under a drag, a dot per cover steps them, and the band takes the colour of the cover in view. One is the cover. disc art shows a set's first.<br>`src` string — The picture address. A string row is this address. An object with no src is dropped.<br>`alt?` string — The picture name. Empty is decorative. |
| `artwork` | string | `'cover'` | cover, disc, banner or hidden. Empty and any other word are cover.<br>Values: `'cover'`, `'disc'`, `'banner'`, `'hidden'` |
| `bannerSrc` | string | `''` | The band behind the cover. With no banner the band takes the cover's own colour; banner art with no banner lays the covers across the band. |
| `banners` | Array<string\|{src, alt?}> | `[]` | Two or more banners are a set that slides under a drag behind the cover, with its own dots.<br>`src` string — The picture address. A string row is this address. An object with no src is dropped.<br>`alt?` string — The picture name. Empty is decorative. |
| `lightbox` | boolean | `true` | A press on the cover or the banner opens that picture, or its set, in a fullscreen lightbox. false leaves the press to the page, which hears audio-player:artwork. |
| `layout` | string | `'card'` | card stacks the band over the controls. compact sets the band beside them. Any other word is card.<br>Values: `'card'`, `'compact'` |
| `likeLabel` | string | `''` | Names the like toggle, a ui-heart-button. An empty label leaves that button out, and with none of the action labels the row is not rendered. |
| `favoriteLabel` | string | `''` | Names the favorite toggle. Empty leaves that button out. |
| `bookmarkLabel` | string | `''` | Names the bookmark toggle. Empty leaves that button out. |
| `shareLabel` | string | `''` | Names the share button. Empty leaves that button out. |
| `liked` | boolean | `false` | The like toggle is pressed. The owner writes it back from the event, so a refused change never shows. |
| `favorite` | boolean | `false` | The favorite toggle is pressed. The owner writes it back from the event. |
| `bookmarked` | boolean | `false` | The bookmark toggle is pressed. The owner writes it back from the event. |
| `rateItems` | array | `PLAYBACK_RATE_ITEMS` | The speed menu's rows, from the shared media transport.<br>`label` string — The words in the speed menu.<br>`value` string — The rate as text, such as 1 or 1.25. |
| `loop` | boolean | `false` | Plays the track again when it ends. |
| `muted` | boolean | `false` | Silences the track. The mute button and M write it. |
| `volume` | number | `1` | 0 to 1. The volume slider and the Up and Down keys write it. |
| `playbackRate` | number | `1` | The playback speed. The menu offers 0.5, 0.75, 1, 1.25, 1.5 and 2. Any other number works. |
| `playing` | boolean | `false` | Recomputed from the audio element: its play and pause events write it. |
| `loading` | boolean | `false` | Recomputed from the audio element: true while the track loads or waits for data. |
| `failed` | boolean | `false` | Recomputed from the audio element: true when the src could not be loaded. failMessage holds the reason shown beside Retry. |

## Events

| Name | Data |
| --- | --- |
| `audio-player:play` |  |
| `audio-player:pause` |  |
| `audio-player:change` |  |
| `audio-player:complete` |  |
| `audio-player:error` |  |
| `audio-player:artwork` | `src: string, part: string, index: number, image: string` |
| `audio-player:like` | `src: string, liked: boolean` |
| `audio-player:favorite` | `src: string, favorite: boolean` |
| `audio-player:bookmark` | `src: string, bookmarked: boolean` |
| `audio-player:share` | `src: string` |

## Artwork

cover sets square art beside the transport. Its 1px border is the art edge's dark line, so the picture stops inside it and none of it shows past a curved corner. disc is the same art as a disc that turns while the track plays and stops under reduced motion. banner sets the art across the top. hidden leaves the art out, for a page that already shows the cover: beside a ui-hero-section the hero's cover is the one cover. In a narrow container cover and disc move the art above the transport.

Each part of the art is a ui-gallery that fills its box and is cut to it, with no thumbs, toolbar or arrows. A set slides under a drag, the picture beside coming in with the one in view, and steps by its dots. A press opens a lightbox on that picture and its set. With lightbox false the press is the page's: audio-player:artwork { src, part, index, image } names the part (cover or banner), the picture's place and its address, beside the track's src. The gallery's own events stop inside the player.

## Volume

The volume slider keeps half a thumb, and its hover ring, of room at each end, so the thumb at full volume clears the speed menu beside it.

## Actions

likeLabel, favoriteLabel, bookmarkLabel and shareLabel each add a button to the action row. Like, favorite and bookmark are toggles: a press asks for the other state through audio-player:like { liked }, audio-player:favorite { favorite } or audio-player:bookmark { bookmarked }, each with the track's src, and the owner writes the key back. Share sends audio-player:share { src }.

## Playing

The play button is the control. playing follows the audio element, so writing it does not start the track, and there is no play method to call from outside. To change the track, write src and heading: a row that picks a track writes them and the listener presses play. Every event carries { src }. error adds { message }.

## Phases

With no src the body is a No audio source note. A src that fails shows the reason and a Retry button. While a track loads the play button shows its spinner. Each phase is written to the shell as data-phase: empty, error, loading or ready.

## Keyboard

With focus in the player, Space or K plays and pauses. Left and Right seek 5 seconds, or 10 with Shift. Up and Down change the volume. Home and End jump to the start and the end. M mutes. A polite live region speaks the state changes.

## Related

- `ui-video-player`
- `ui-hero-section`
- `ui-media-row`
- `ui-track-section`
- `ui-gallery`
- `ui-media-lightbox`
- `ui-heart-button`

</i0-component-readme>
