<i0-component-readme name="boot-screen" tag="boot-screen" version="1.1.9">

# boot-screen — `boot-screen`

| Field | Value |
| --- | --- |
| **Tag** | `boot-screen` |
| **Class** | `BootScreen` |
| **Version** | 1.1.9 |
| **Author** | Universal Web |
| **Date** | 2026-11-18 |

A full-screen splash shown while an app starts: a logo over a slow aurora, a status line, and a warp out when it is done. The logo is the caller's, else the mark as a gradient wordmark; titles settle their tracking in, a hairline glow line sits over the status line, and the warp-out plays on dismiss. track() hands it the boot's real work (promises, thunks, components, document.fonts): the bar counts what has settled and dismiss() waits for all of it. Accepts any ProgressLoader via slot=loader or state.loaderTag.

## Installation / Usage

### Basic

```html
  <boot-screen .state.heading=${'Universal Web Components'} .state.subheading=${'Starting…'}
    .state.status=${'Loading environment'}></boot-screen>
```

```js
  import { BootScreen } from './index.js';
  const host = new BootScreen({
    heading: 'Universal Web Components',
    status: 'Starting',
  });
  document.body.append(host);
  const modules = host.track(importApp, 'Loading components');
  const rendered = host.track(modules.then(createApp), 'Rendering');
  host.track(rendered.then(fontsReady), 'Loading fonts');
  await host.dismiss();
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `mark` | string | `I0` | With no logo, shown as a gradient wordmark with one sheen on arrival. Empty shows no emblem. |
| `logo` | string | `` | SVG markup for the emblem. An svg with class boot-screen-mark gets the static halo; paths with boot-screen-leg-left, boot-screen-leg-right and boot-screen-dash get the V entrance. |
| `status` | string | `` | The current step. With the default line the boot screen paints it under the bar. ui-progress-loader receives it as label. A ring, glow, or loading bar receives it as aria.label. setStatus(label) updates it. |
| `loaderTag` | string | `ui-progress-bar` | Fallback loader tag. ui-progress-bar (and ui-progress) is the line: a hairline glow bar, size xs. ui-progress-loader receives the status as label. ui-loading-bar, ui-progress-glow and ui-progress-ring receive it as aria.label. An unknown tag is the line. |
| `progress` | number | `0` | Forwarded to the active loader via setProgress. |
| `indeterminate` | boolean | `true` | True until setProgress or the first track(). Loaders still expose the same methods. |
| `minVisible` | number | `1800` | Floor in ms, counted from mount, so a fast boot plays the entrance (about that long) instead of flashing. The boot still ends only when the tracked work settles. |
| `maxWait` | number | `30000` | Ceiling in ms, counted from mount. A safety net, not the timing: past it dismiss() goes ahead and each piece of work still pending is reported through boot-screen:error. |
| `loaderSlotted` | boolean | `false` | Written while a caller's loader is assigned to slot=loader. That loader takes the status as its label, so the boot screen's own status line leaves the DOM. A page does not bind it. |

## Slots

| Name | Description |
| --- | --- |
| `loader` | Any ProgressLoader. Replaces the fallback loaderTag instance. A bar or unified loader receives the status as label. A ring, glow, or loading bar receives it as aria.label. |

## Events

| Name | Data |
| --- | --- |
| `boot-screen:error` | `label: string, error: Error` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `setStatus(label)` |  | Write the step onto the active loader. A bar or unified loader keeps it as a caption. A ring, glow, or loading bar takes it as its accessible name.<br>`label` string — Step text. An empty label is ignored. |
| `track(target, label?)` | `Promise` | Track boot work. The bar shows its progress and dismiss waits for it. Returns the work's own promise. Track every step up front so the total is known before anything settles.<br>`target` — A promise, a function called once, a component (its whenLive), or document.fonts (its ready).<br>`label?` string — Status line while this is the oldest pending work. |
| `settled()` | `Promise` | Resolve once every tracked piece of work has settled and a frame passes with nothing new tracked, or once maxWait runs out. A hidden document skips the frame. The promise is the labels of work that failed or never settled. |
| `dismiss()` | `Promise` | Let the tracked work settle, honor the minimum time on screen, fade out, remove, and set bootComplete. Concurrent callers share one promise. |

## Tracking

track(target, label) takes one piece of boot work: a promise, a thunk (called once; a synchronous throw counts as a failure), a component (its whenLive) or document.fonts (its ready). It returns the work itself, so later steps chain on it. Track every step before any of it settles, each chained on the one before, so the total is known from the start. The bar shows settled over tracked; work tracked late pulls it back rather than leave it full. The status names the oldest work still pending.

settled() resolves once all tracked work has settled and a frame passes with nothing new tracked, or once maxWait runs out. It returns the labels that failed or never settled. In a hidden document the frame wait is skipped and tracked work is still awaited. dismiss() waits for settled(), then the minVisible floor, then plays the exit; called straight after append it still gets the floor. In a hidden document the minVisible floor is skipped and the exit does not play. Failed work settles too, so a broken resource never holds the splash: each failure emits boot-screen:error { label, error }. closeNow() leaves at once. An image is not a target: pass img.decode() as a promise. A link element is not one either, because an error that already fired cannot be seen.

## Design

The screen was two steps back from its first design, which set the app's V over a breathing glow with a slim bar under it. The second swapped the bar for a ring of twelve dots around an I0 glow. This one keeps what worked in the first and goes past it:

- The backdrop is atmosphere only: two soft fields of the theme accent drifting on transform (composited, no blur filter), and a faint dot grid fading from the centre.
- The emblem is the caller's logo, or the mark set as a gradient wordmark with one light sheen passing through on arrival. It rises in from a blur and keeps the breathing halo.
- The heading's tracking settles in from wide to 0.28em. The subheading, the line and the footnote rise in after it, staggered.
- The line is a 3px glow bar, 18rem wide: an indeterminate sweep until setProgress, then a determinate fill with a glowing edge. The status sits under it in the same uppercase mono type and changes in place.
- On dismiss the stage warps forward (scale 1.045) and softens (blur 6px) while the splash fades on --duration-slower. That opacity is the longest exit transition, so dismiss resolves after the whole exit.

Reduced motion: everything arrives at rest and the exit is a 160ms fade.

## Loader contract

Any ProgressLoader works through slot=loader or loaderTag. The line takes no label; the boot screen paints the status itself so the step reads in the screen's own type. ui-progress-loader receives the status as label. A ring, glow, or loading bar receives it as aria.label. A slotted loader counts only when an element is assigned to the slot: a flattened slot with nothing assigned returns its own fallback, which made the default line look slotted and hid the status after the first setStatus.

## Consumer sync

An app that vendored the first version passes barState ({ indeterminate, label }). barState is gone: pass status for the step text. Its logo markup may use the older bs-* classes; rename them boot-screen-mark, boot-screen-leg-left, boot-screen-leg-right and boot-screen-dash for the halo and the V entrance.

</i0-component-readme>
