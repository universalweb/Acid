<i0-component-readme name="youtube-video-player" tag="ui-youtube-video-player" version="2.0.7">

# youtube-video-player — `ui-youtube-video-player`

| Field | Value |
| --- | --- |
| **Tag** | `ui-youtube-video-player` |
| **Class** | `UIYoutubeVideoPlayer` |
| **Version** | 2.0.7 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-youtube-video-player — A YouTube video that shows a light preview and loads the full player only when pressed. It is a lite YouTube facade (zero-dep, no build). Shows the thumbnail + a play button and loads ZERO YouTube code until the user clicks; only then does the iframe mount (fast first paint, no tracker until intent). Accepts a bare video id or any youtube.com / youtu.be URL. An age or graphic confirmation is ui-content-gate wrapped around the player.

## Installation / Usage

### Basic

```html
  <ui-youtube-video-player .state.videoId=${'aqz-KE-bpKQ'} .state.videoTitle=${'Big Buck Bunny'}></ui-youtube-video-player>
  <ui-content-gate .state.ageConfirm=${true}>
    <ui-youtube-video-player .state.videoId=${'aqz-KE-bpKQ'}></ui-youtube-video-player>
  </ui-content-gate>
```

```js
  import { UIYoutubeVideoPlayer } from './index.js';
  const host = new UIYoutubeVideoPlayer();
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `aria` | object | `{}` | Screen-reader attributes. The play control is Play video: title, or Play video. The frame is the title, or YouTube video. aria.label overrides the face that is showing.<br>`label?` string — The accessible name of the face that is showing. It overrides the title-based name. |
| `videoId` | string | `''` | A bare video id, or a youtube.com or youtu.be address. |
| `videoTitle` | string | `''` | The title on the preview. Empty hides the line. The accessible name uses it. |
| `thumbnail` | string | `''` | A preview image. Empty uses the poster for videoId. |
| `playing` | boolean | `false` | On, the embed is showing. A press on the preview sets it, and a parent may set it to open the embed. |
| `lazy` | boolean | `true` | The preview waits until the player is on screen. |
| `loaded` | boolean | `false` | The preview has been on screen. The lazy latch sets it, and a parent may set it. |

## Confirmations

The player draws no age or graphic warning of its own. Wrap it in ui-content-gate (ageConfirm, minAge, graphicConfirm), which covers any player or embed the same way: the facade stays blurred and inert until the viewer confirms.

## Related

- `ui-content-gate`
- `ui-video-player`

</i0-component-readme>
