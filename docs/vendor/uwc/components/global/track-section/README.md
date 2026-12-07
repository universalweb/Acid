<i0-component-readme name="track-section" tag="ui-track-section" version="1.0.3">

# track-section — `ui-track-section`

| Field | Value |
| --- | --- |
| **Tag** | `ui-track-section` |
| **Class** | `UITrackSection` |
| **Version** | 1.0.3 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-track-section — the tracks of an album or a playlist with the player that plays them: press a track to play it, and the next one plays when it ends.

## Installation / Usage

### An album

```html
<ui-track-section
  .state.tracks=${this.state.tracks}
  .state.active=${this.state.active}
  .state.artist=${'The Helmets'}
  @track-section:select=${this.handleTrack}></ui-track-section>
```

```js
// track-section:select detail.data is id, index and item. play and pause carry the same.
static state = {
  active: 'launch',
  tracks: [
    {
      id: 'launch',
      heading: 'Launch Window',
      duration: '3:12',
      src: '/audio/launch-window.mp3',
    },
    {
      id: 'gravity',
      heading: 'Low Gravity',
      duration: '4:01',
      src: '/audio/low-gravity.mp3',
    },
  ],
};
handleTrack(domEvent) {
  this.state.active = domEvent.detail.data.id;
}
```

## Examples

### A playlist with its cover

```html
<ui-track-section
  .state.heading=${'Up next'}
  .state.caption=${'2 songs'}
  .state.tracks=${this.state.queue}
  .state.artwork=${'cover'}
  .state.artworkSrc=${'/images/low-gravity.jpg'}
  .state.continuous=${false}></ui-track-section>
```

```js
static state = {
  queue: [
    {
      id: 'orbits',
      heading: 'Nine Orbits',
      subheading: 'The Helmets, Ada Lovelace',
      duration: '2:48',
      src: '/audio/nine-orbits.mp3',
      badge: 'E',
    },
    {
      id: 'splashdown',
      heading: 'Splashdown',
      subheading: 'The Helmets',
      duration: '5:20',
      src: '/audio/splashdown.mp3',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `''` | The section's title. With no heading and no caption the head takes no room, as under an album's hero. |
| `caption` | string | `''` | A muted line beside the heading: the track count, the running time. |
| `tracks` | Array<object> | `[]` | { id, number?, heading, subheading?, duration?, src, badge?, progress? }. src is the audio file. number is the track's number; without one it is the row's place. subheading is the track's artist, shown on the row and under the player's title.<br>`id?` string — The track id. Empty keeps the row's place.<br>`number?` string\|number — The track number. Empty keeps the row's place.<br>`heading` string — The track title, on the row and in the player.<br>`subheading?` string — The artist, on the row and under the player's title.<br>`duration?` string — The length, painted on the row.<br>`src` string — The audio file.<br>`badge?` string — A badge on the row.<br>`progress?` number — How far the row's bar is filled. A value that is not a number counts as 0. |
| `active` | string | `''` | The id of the track in the player. Empty, or an id no track has, is the first. A press writes it. |
| `artist` | string | `''` | The player's second line for a track with no subheading: the album's artist. |
| `artwork` | string | `'hidden'` | The player's art: cover, disc, banner or hidden. Any other word is cover. hidden suits a page whose hero already shows the cover.<br>Values: `'cover'`, `'disc'`, `'banner'`, `'hidden'` |
| `artworkSrc` | string | `''` | The picture the player's art shows. |
| `continuous` | boolean | `true` | When a track ends, the next one plays. The last track ends the run. false leaves the player on the track that ended. |
| `emptyMessage` | string | `'No tracks yet.'` | Shown in place of the player and the rows while there are no tracks. |
| `surface` | string | `''` | The section's own frame, so the track list reads over a picture or a tinted page. glass is the popup frost, solid the panel colour; either pads the head, the player and the rows inside a hairline. Empty, and any other word, draw none. A track's words always take the legible drop.<br>Values: `''`, `'glass'`, `'solid'` |
| `rows` | Array<object> | `[]` | One plain row per track, written by the section. A page does not bind it.<br>`key` string\|number — The track id, or the row's place.<br>`id` string — The same key, as text.<br>`position` number — The row's place, from 0.<br>`number` string — The track number, padded. Empty on the track keeps the place.<br>`heading` string — The track title.<br>`subheading?` string — The artist.<br>`duration?` string — The length.<br>`progress` number — How far the bar is filled.<br>`badge?` string — The badge.<br>`active` boolean — True on the track the player is on. |

## Slots

| Name | Description |
| --- | --- |
| `actions` | Controls at the end of the head: Shuffle, Add to library. |

## Events

| Name | Data |
| --- | --- |
| `track-section:select` | `id: string or number, index: number, item: object` |
| `track-section:play` | `id: string or number, index: number, item: object` |
| `track-section:pause` | `id: string or number, index: number, item: object` |

## Press to play

Pressing a track moves it into the player and plays it; pressing the track that is in the player plays or pauses it. When a track ends the next one plays, unless continuous is off. Every change of the track in the player fires track-section:select with the source item, and the player's play and pause come out as track-section:play and track-section:pause with the same detail. The player's change (a seek) and error events pass through as ui-audio-player's own.

## Rows and player

Each track is a ui-media-row that leads with its two-digit number, which gives way to the play glyph under the pointer; the track in the player shows the playing glyph and the selected fill. The player is one ui-audio-player bound to the active track, with no art by default because an album's hero already shows the cover. The section hands the player its new track at the press, before its bindings patch, so playback always starts on the file that was pressed.

## From a page

playTrack(index) does what a press does, so a hero's Play can start the album: find the section and call it with the track's index in tracks.

## Related

- `ui-audio-player`
- `ui-media-row`
- `ui-section-header`
- `ui-hero-album`
- `ui-media-shelf`
- `ui-episode-section`
- `ui-review-section`

</i0-component-readme>
