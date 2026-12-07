<i0-component-readme name="video-short" tag="ui-video-short" version="2.1.5">

# video-short — `ui-video-short`

| Field | Value |
| --- | --- |
| **Tag** | `ui-video-short` |
| **Class** | `UIVideoShort` |
| **Version** | 2.1.5 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-video-short — A vertical playlist of short videos, each with a play button, a caption, and previous and next beside it. Each short is a 9/16 native video, and previous and next sit in a rail fixed to its inline-end edge. The rail is two ui-arrow-button, beside the picture or on it. A click on the picture plays or pauses. endAction says what an ended clip does: stop, step to the next one, or replay. A clip change moves the old frame out the way the playlist went while the new clip arrives. Shares UIMediaPlayer with ui-video-player and ui-audio-player.

## Installation / Usage

### Basic

```html
<ui-video-short
  .state.items=${this.state.clips}
  @video-short:step=${this.handleStep}></ui-video-short>
```

```js
// video-short:step detail.data is index, item.
static state = {
  picked: 0,
  clips: [
    {
      id: 'one',
      src: '/videos/one.mp4',
      heading: 'One',
      caption: 'First',
    },
    {
      id: 'two',
      src: '/videos/two.mp4',
      heading: 'Two',
      caption: 'Second',
    },
  ],
};
handleStep(domEvent) {
  this.state.picked = domEvent.detail.data.index;
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | array | `[]` | The clips: { id, src, heading?, caption?, poster? }. The active clip writes src, heading, caption and poster. Fewer than two clips draw no rail.<br>`id` string — The clip id.<br>`src` string — The video address.<br>`heading?` string — The clip title.<br>`caption?` string — The words under the clip.<br>`poster?` string — The picture shown before the clip plays. |
| `activeIndex` | number | `0` | The clip that is showing. Out-of-range values clamp to the first or last clip. |
| `wrap` | boolean | `true` | Next on the last clip goes to the first, and Previous on the first to the last. False gives the playlist two ends: Previous is disabled on the first clip and Next on the last. |
| `endAction` | string | `'stop'` | What a clip does when it ends. stop: it stays ended, back on its first frame with the play button showing. next: the short steps to the next clip and plays it. replay: the same clip starts again. Anything else is stop.<br>Values: `'stop'`, `'next'`, `'replay'` |
| `showNav` | boolean | `true` | Draw the previous and next rail. False leaves the keys and goPrev() / goNext(). |
| `navPlacement` | string | `'auto'` | Where the rail sits. beside: its own column at the short's inline-end, so the picture is the host's width less the rail. overlay: on the picture's inline-end edge. auto: beside, and overlay once the short is narrower than 24rem. Anything else is auto.<br>Values: `'auto'`, `'beside'`, `'overlay'` |
| `transition` | string | `'glide'` | The motion of a clip change, played on the vertical axis: glide, push, dissolve, zoom, stack, flip, wipe, reel, slide, blur, fade or none. Any other word fades.<br>Values: `'glide'`, `'push'`, `'dissolve'`, `'zoom'`, `'stack'`, `'flip'`, `'wipe'`, `'reel'`, `'slide'`, `'blur'`, `'fade'`, `'none'` |
| `transitionIn` | string | `''` | The arriving clip's half. Empty uses transition. Any other word fades that half.<br>Values: `''`, `'glide'`, `'push'`, `'dissolve'`, `'zoom'`, `'stack'`, `'flip'`, `'wipe'`, `'reel'`, `'slide'`, `'blur'`, `'fade'`, `'none'` |
| `transitionOut` | string | `''` | The leaving clip's half. Empty uses transition. Any other word fades that half.<br>Values: `''`, `'glide'`, `'push'`, `'dissolve'`, `'zoom'`, `'stack'`, `'flip'`, `'wipe'`, `'reel'`, `'slide'`, `'blur'`, `'fade'`, `'none'` |
| `ratio` | string | `'9/16'` | The picture's aspect ratio, forwarded to ui-aspect-ratio. |
| `lazy` | boolean | `true` | Withhold src until the short is visible. loaded records that it has been. |
| `muted` | boolean | `true` | Clips start muted, so a clip the short starts by itself is allowed to play. |
| `src` | string | `''` | The clip address. The active item writes it. |
| `heading` | string | `''` | The clip title. The active item writes it. Empty, the region is Video short when caption is empty too. |
| `caption` | string | `''` | The words under the clip. The active item writes them. |
| `poster` | string | `''` | The picture shown before the clip plays. The active item writes it. |
| `loaded` | boolean | `false` | True applies src. The short sets it when the host is on screen. |
| `loop` | boolean | `false` | Read as replay: the clip starts again when it ends. |
| `volume` | number | `1` | 0 to 1. The player writes it from the volume keys. |
| `playbackRate` | number | `1` | Any positive number. 1 is the clip's own speed. |
| `playing` | boolean | `false` | The video element's play and pause write it. Writing it does not start the clip. |
| `loading` | boolean | `false` | True while the clip loads or waits for data. The short writes it from the media element. |
| `failed` | boolean | `false` | True when the clip could not be loaded. The short writes it from the media element. |
| `failMessage` | string | `''` | The reason shown beside Retry. The short writes it from the media element. |
| `swipe` | boolean | `false` | A vertical drag on the picture, and the wheel over the short, step the clips. Off, both stay with the page's scroll. |
| `likeLabel` | string | `''` | Names the like control. Empty leaves it out. |
| `dislikeLabel` | string | `''` | Names the dislike control. Empty leaves it out. |
| `commentLabel` | string | `''` | Names the comment control. Empty leaves it out. |
| `shareLabel` | string | `''` | Names the share control. Empty leaves it out. |
| `subscribeLabel` | string | `''` | Names the subscribe toggle beside the author's name. Empty leaves it out. |
| `subscribedLabel` | string | `'Subscribed'` | The subscribe toggle's words once the viewer is subscribed. |
| `moreLabel` | string | `'More'` | The press under a caption cut at two lines. |
| `descriptionLabel` | string | `'Description'` | The name of the sheet that press opens. |

## Events

| Name | Data |
| --- | --- |
| `video-short:step` |  |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--video-short-nav-track` | `2` | The grid column the previous and next rail sits in. Overlay sets it to 1, on the picture. |
| `--video-short-nav-inset` | `0` | The rail's inline-end inset. Overlay sets a step of space. |

## Previous and next

The rail is a group named Clips holding two ui-arrow-button, Previous clip and Next clip. It is in flow inside the short's own frame, at the picture's inline-end edge and vertical centre, so it stays with the short wherever the short is laid out and scrolls with it. Beside the picture it takes its own column; on the picture it sits over a disc of the panel tint the caption uses. A press, Arrow Up or Arrow Down steps the playlist and reports video-short:step { index, item }; the buttons' own events stop at the short. With wrap off, a step onto an end disables the button that made it and moves focus to the other one. goPrev() and goNext() make the same step and return whether the clip changed.

The motion is ui-arrow-button's. Under a pointer that hovers, an arrow's chevron grows and leans the way it steps, and a press pushes the disc in. Every step, from a press, a key or the end of a clip, makes the arrow on that side hop that way while a ring leaves it, so the rail shows which way the playlist moved: the arrow answers its own press, and the short calls launch() on it for the other ways. The rail can sit flush with the short's edge, and nothing grows past an arrow's box, so it cannot widen a container the short touches.

## End of a clip

`endAction` is the one key. `stop`, the default, leaves the clip ended and reports video-short:complete. `next` reports it too, then steps as Next does and plays the clip it lands on; with `wrap` off the last clip has nowhere to step, so the short stops there, and so does a lone clip. `replay` sets the media's own loop, so the clip starts again with no gap; a looping clip never ends, so there is no video-short:complete per lap. `loop`, the flag every UIMediaPlayer carries, is read as replay.

## Clip change

A step changes `activeIndex`, the clip's src and words, and the event at once; the motion follows and holds nothing back. The frame that was on screen is drawn onto a canvas over the picture and leaves the way the playlist moved while the new clip arrives from the other side, and the caption follows a beat later. The motion is `transition` from the core panel switch on the vertical axis, transform and opacity only, clipped by the rounded frame, so nothing around the short moves. `glide`, the default: on Next the old frame recedes up and the new clip lands from below; on Previous the old frame lifts away down and the clip before comes forward out of depth. A step made mid-flight starts the motion over. What leaves is what was on screen: the poster while it covers a clip that has never played, the clip's frame after that, and the last frame of a clip that ended. With neither yet (a lazy short, a clip still loading with no poster) the new clip arrives alone. A host that writes `activeIndex` gets the same motion, toward the index it names. Under reduced motion the change is a short fade.

A step made while a clip plays keeps playing: the clip it lands on starts as soon as it can, and the play button stays away meanwhile. While a clip loads, a band of light crosses the picture; it waits a moment first, so a clip that loads at once shows none.

## Playback

The play button is a solid primary ui-icon-button at the picture's centre. It shows while the clip is paused and spins while the first frames load. A click on the picture plays or pauses. The picture's region is a tab stop: Space or K plays and pauses, Left and Right seek, M mutes. Playing hides the play button, and if it held focus the region takes it, so the same keys pause again. The short reports video-short:play, pause, change, complete and error from the media element. With no clip it says so; a clip that fails shows the reason and a Retry ui-button.

## Notes

Caller supplies `items` and the step policy (`wrap`, `endAction`); this class owns the chrome. REJECTED: a boolean beside `endAction` for stepping on (an unset true default cannot be told from one that was asked for); holding the src and the event until the old picture has left (state would lag the press); a second <video> for the leaving clip (two transports); a document view transition (a name inside a shadow root does not take part); the icon's animated recipes for the rail (they start on any hover and stay on after a tap); a ui-scroll-to pad for previous and next (it is position: fixed, so it parks on the viewport or on the nearest ancestor that contains fixed boxes, never on the short, and it counts toward the page's scroll-to clustering); a rail positioned outside the host's box (it overflows a short that touches its container's edge); the viewport width as the overlay signal (a short in a narrow column on a wide screen is still narrow); composing ui-video-player (full 16/9 chrome is a different surface); extending UIVideoPlayer (chrome is policy); adopting ui-media-stage (img-only figure, no transport); adopting ui-hover-video-player or ui-youtube-video-player; a third play/pause/seek implementation.

## Related

- `ui-arrow-button`
- `ui-icon-button`
- `ui-video-player`
- `ui-content-gate`
- `ui-aspect-ratio`

</i0-component-readme>
