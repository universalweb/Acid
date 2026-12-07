<i0-component-readme name="hover-video-player" tag="ui-hover-video-player" version="1.0.2">

# hover-video-player — `ui-hover-video-player`

| Field | Value |
| --- | --- |
| **Tag** | `ui-hover-video-player` |
| **Class** | `UIHoverVideoPlayer` |
| **Version** | 1.0.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A still that plays a clip while the pointer is over it. The clip stays unloaded until the player is on screen.

## Installation / Usage

### Basic

```html
<ui-hover-video-player
  .state.src=${'/clip.mp4'}
  .state.poster=${'/images/poster.png'}></ui-hover-video-player>
```

## Examples

### A larger hover

```html
<ui-hover-video-player
  .state.src=${'/clip.mp4'}
  .state.hoverScale=${1.2}></ui-hover-video-player>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `hoverPlay` | boolean | `true` | On. A pointer or keyboard focus plays a muted preview. hoverDelay is 0, so it starts at once. A press commits the clip with sound and the full controls. |
| `hoverDelay` | number | `0` | How long a pointer or focus rests before the muted preview starts, in milliseconds. 0 plays at once. |
| `loop` | boolean | `true` | The clip repeats. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--hover-video-player-hover-scale` | `1.14` | Scale while hovered. hoverScale writes it when it is not 0. |

## Notes

Muted by default so the browser permits hover-autoplay; loops by default. Reduced-motion drops the fades and the expand. The hover pop size is configurable: set `hoverScale` (e.g. 1.2 for a bigger lift). 0 keeps the CSS default (--hover-video-player-hover-scale fallback), so a theme can also retune it globally via that custom property.

</i0-component-readme>
