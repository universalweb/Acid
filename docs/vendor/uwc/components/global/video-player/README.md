<i0-component-readme name="video-player" tag="ui-video-player" version="1.2.7">

# video-player — `ui-video-player`

| Field | Value |
| --- | --- |
| **Tag** | `ui-video-player` |
| **Class** | `UIVideoPlayer` |
| **Version** | 1.2.7 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A video with play, seek, skip, mute, volume, speed, and fullscreen over the picture.

## Installation / Usage

### Basic

```html
<ui-video-player
  .state.src=${'/clip.mp4'}
  .state.poster=${'/images/poster.png'}
  .state.heading=${'Low gravity'}
  @video-player:complete=${this.handleEnded}></ui-video-player>
```

```js
// video-player:complete detail.data is src.
static state = {
  ended: '',
};
handleEnded(domEvent) {
  this.state.ended = domEvent.detail.data.src;
}
```

## Examples

### With captions

```html
<ui-video-player
  .state.src=${'/clip.mp4'}
  .state.poster=${'/images/poster.png'}
  .state.heading=${'Low gravity'}
  .state.captionsSrc=${'/captions.vtt'}
  .state.captionsLang=${'en'}
  .state.muted=${true}></ui-video-player>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `src` | string | `''` | The video file. Empty shows the No video source block. It is applied once loaded is true. |
| `poster` | string | `''` | The image shown before the clip plays. |
| `hoverPlay` | boolean | `false` | At rest the player is a poster card with the clip's length. A pointer resting on it, or keyboard focus, waits hoverDelay, then a muted preview plays. Leaving pauses it. A press commits: the clip continues with sound and the full controls. |
| `hoverDelay` | number | `350` | How long a pointer or focus rests before the muted preview starts, in milliseconds. |
| `hoverScale` | number | `0` | How far the card lifts while it previews, as a scale. 0 keeps the sheet's lift: 1.02, and 1.14 on ui-hover-video-player. A value above 0 sets --video-player-hover-scale. |
| `heading` | string | `''` | A title over the transport. It also names the player region. Empty, the region is Video player. |
| `ratio` | string | `'16/9'` | The frame ratio, passed to the aspect box. Empty uses 16/9. |
| `captionsSrc` | string | `''` | A captions track. Empty shows none. |
| `captionsLang` | string | `'en'` | The language of the captions track. |
| `lazy` | boolean | `true` | True withholds src until the player is on screen. |
| `loaded` | boolean | `false` | True applies src. The player sets it when the host is on screen. |
| `loop` | boolean | `false` | Plays the clip again when it ends. |
| `muted` | boolean | `false` | Silences the clip. The mute button and M write it. |
| `volume` | number | `1` | 0 to 1. The volume slider and the Up and Down keys write it. |
| `playbackRate` | number | `1` | The speed menu offers 0.5, 0.75, 1, 1.25, 1.5 and 2. Any positive number works. |
| `playing` | boolean | `false` | The video element's play and pause write it. Writing it does not start the clip. |
| `loading` | boolean | `false` | True while the clip loads or waits for data. The player writes it from the media element. |
| `failed` | boolean | `false` | True when src could not be loaded. The player writes it from the media element. |
| `failMessage` | string | `''` | The reason shown beside Retry. The player writes it from the media element. |
| `fullscreen` | boolean | `false` | Whether the player shell is fullscreen: on the platform's full screen, or on the page's own where the browser gives an element none. The fullscreen change writes it. Writing it does not enter fullscreen. |
| `rateItems` | array | `[{ label: '0.5×', value: '0.5' }, { label: '0.75×', value: '0.75' }, { label: '1×', value: '1' }, { label: '1.25×', value: '1.25' }, { label: '1.5×', value: '1.5' }, { label: '2×', value: '2' }]` | The speed menu's rows, { label, value }. A pick writes playbackRate.<br>`label` string — The row words, such as 1×.<br>`value` string — The rate the pick writes to playbackRate, as text, such as 1.5. |

## Events

| Name | Data |
| --- | --- |
| `video-player:play` | `src: string` |
| `video-player:pause` | `src: string` |
| `video-player:change` | `src: string, currentTime: number` |
| `video-player:complete` | `src: string` |
| `video-player:error` | `src: string, message: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--video-player-scrim` | `rgb(0 0 0 / 0.72)` | The dark end of the gradient the transport sits on. |
| `--video-player-ink` | `oklch(0.98 0 0)` | The transport's text and icon colour on the scrim. |
| `--video-player-played` | `0%` | Written from the playhead. A page does not bind it. |
| `--video-player-buffered` | `0%` | Written from the buffered range. A page does not bind it. |

## Transport

Seek is a native range painted with the buffered and played rails; it thickens and shows its thumb under a pointer or keyboard focus. Back and forward 10 seconds are ghost ui-icon-buttons around the play button, a solid primary ui-icon-button that spins while the first frames load. Mute is a pressed ui-icon-button, volume a 0 to 100 ui-slider with its value bubble, and speed a single-choice ui-menu. Each control's own event stops at the player, which reports video-player:play, pause, change, complete and error from the media element.

## Keyboard

On the player region: Space or K plays and pauses, Left and Right seek 5 seconds (10 with Shift), Up and Down set the volume, Home and End jump, M mutes. A key is read where it started, so Space on a focused button presses that button, the volume thumb keeps its arrows, and an open speed menu keeps its letters.

## Fullscreen

The fullscreen control is ui-maximize-button with kind fullscreen: the maximize glyph turns into minimize and the name changes from Fullscreen to Exit fullscreen. A press asks the shell to enter or leave fullscreen, and the control's own event stops at the player. Where the browser gives an element no full screen (Safari on iPhone), the shell covers the page's window over a black backdrop instead, and the control or Escape gives it back (core/dom/fullscreen.js). The change writes state.fullscreen back, so a refused request leaves the glyph as it was. The shell sits in the player's shadow tree, where document.fullscreenElement is retargeted to the outermost host, so the player reads its shadow root's fullscreenElement.

## Notes

REJECTED: adopting ui-media-stage (img-only figure, in-stage chevrons, no transport); adopting ui-hover-video-player (hover autoplay, no controls); adopting ui-youtube-video-player (embed wrapper); adopting ui-media-toolbar (image chrome); duplicating audio-player transport; extending UIAudioPlayer (artwork/artist chrome is audio policy).

## Related

- `ui-maximize-button`
- `ui-audio-player`
- `ui-icon-button`
- `ui-slider`
- `ui-menu`

</i0-component-readme>
