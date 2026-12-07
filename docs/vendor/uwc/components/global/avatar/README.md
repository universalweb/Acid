<i0-component-readme name="avatar" tag="ui-avatar" version="2.3.4">

# avatar — `ui-avatar`

| Field | Value |
| --- | --- |
| **Tag** | `ui-avatar` |
| **Class** | `UIAvatar` |
| **Version** | 2.3.4 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

A photo, initials, or icon face, with an optional status dot, badge, and phase ring.

## Installation / Usage

### Basic

```html
<ui-avatar
  .state.name=${'Ada'}
  .state.status=${'online'}></ui-avatar>
```

## Examples

### Initials fill

```html
<ui-avatar
  .state.initials=${'C'}
  .state.fill=${'#4285f4'}></ui-avatar>
```

### A face that links

```html
<ui-avatar
  .state.name=${'Ada'}
  .state.href=${'/people/ada'}></ui-avatar>
```

### A phase

```html
<ui-avatar
  .state.name=${'Ada'}
  .state.icon=${'user'}
  .state.phase=${'coding'}
  .state.tintIcon=${true}
  .state.tintBorder=${true}
  .state.size=${'lg'}></ui-avatar>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `src` | string | `''` | Photo address. The face keeps the size its token gives on both axes whatever the photo's shape, and the photo covers it at its own ratio (object-fit cover), cropped to the middle. Empty, or a photo that fails, shows initials or the icon. A new photo plays transition. |
| `transition` | string | `'glide'` | The motion of a photo change. Next and back each play their own half. Empty and any other word fade.<br>Values: `'glide'`, `'push'`, `'dissolve'`, `'zoom'`, `'stack'`, `'flip'`, `'wipe'`, `'reel'`, `'slide'`, `'blur'`, `'fade'`, `'none'` |
| `transitionIn` | string | `''` | The entering half. Empty uses transition. Any word outside this list fades.<br>Values: `''`, `'glide'`, `'push'`, `'dissolve'`, `'zoom'`, `'stack'`, `'flip'`, `'wipe'`, `'reel'`, `'slide'`, `'blur'`, `'fade'`, `'none'` |
| `transitionOut` | string | `''` | The leaving half. Empty uses transition. Any word outside this list fades.<br>Values: `''`, `'glide'`, `'push'`, `'dissolve'`, `'zoom'`, `'stack'`, `'flip'`, `'wipe'`, `'reel'`, `'slide'`, `'blur'`, `'fade'`, `'none'` |
| `name` | string | `''` | Person's name. Initials come from it when initials is empty. |
| `initials` | string | `''` | Letters on the face. Empty derives them from name. |
| `fill` | string | `''` | Initials disc colour. Empty keeps the hashed hue, so an unset fill paints the same disc as before. A string is used as the background. |
| `status` | string | `''` | Presence dot. online is success, away warning, busy danger and offline neutral. Empty and any other word draw none. This is separate from phase.<br>Values: `''`, `'online'`, `'away'`, `'busy'`, `'offline'` |
| `badge` | string | `''` | admin, mod and user bring a glyph, a tone and a label. Empty draws none. Any other word is an icon of that name, tone accent unless badgeTone is set.<br>Values: `''`, `'admin'`, `'mod'`, `'user'` |
| `badgeTone` | string | `''` | Overrides the badge tone. Empty keeps the preset tone, or accent for a free icon name.<br>Values: `'neutral'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'accent'` |
| `failedSrc` | string | `''` | The photo address that failed to load. The face writes it. A page does not bind it. |
| `size` | string | `'md'` | 1.5, 2, 2.5, 3.25 and 4.5rem. Empty and any other word are md. Inside ui-avatar-group the group's --avatar-group-size wins.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'`, `'xl'` |
| `radius` | string | `'circle'` | circle is a disc, rounded uses --radius-md and square is none. Empty and any other word are circle. The photo, the initials and the phase ring follow it.<br>Values: `'circle'`, `'rounded'`, `'square'` |
| `ring` | boolean | `false` | A ring in the panel colour around the face, following its radius. Use it when the face overlaps a banner or another face. |
| `icon` | string | `''` | A ui-icon name. When set, that glyph is the face instead of the photo and the initials. |
| `phase` | string | `''` | A ring and a tone on the face. Empty and any other word draw no ring. This is separate from status, the presence dot.<br>Values: `''`, `'idle'`, `'busy'`, `'dead'`, `'thinking'`, `'coding'`, `'starting'`, `'destroying'`, `'done'`, `'error'`, `'warning'`, `'closing'` |
| `activityIcon` | string | `''` | Corner ui-icon. Empty uses the activity default: dead x, coding code, done check, error circle-x, warning triangle-alert. Other activities have no mark unless this is set. |
| `tintIcon` | boolean | `false` | Paints an icon face and the corner mark in the phase's tone. Off, both are ink. A photo or initials face keeps its own colours. |
| `tintBorder` | boolean | `false` | Paints the phase ring in the phase's tone. Off, the ring is ink. Idle and closing are neutral and keep their faint ink ring. |
| `tooltip` | string | `''` | Hover content for the face. Plain text, or rich tooltip content. It sits on the face, so a photo, initials, and an icon all show it. |
| `href` | string | `''` | Where the face goes when pressed: a path in the site, or an http, https or mailto address. A link covers the whole face, corner marks included, so a press anywhere on it follows, a modified or a middle click opens a new tab, and an app router takes it like any link. The person's name names the link. The face rises a little under a pointer. Every press emits avatar:click. Empty keeps the face plain unless interactive is on. An address that could run script stays plain. |
| `target` | string | `''` | Where the link opens. Empty is this page. _blank opens a new tab and adds rel noopener noreferrer. Any other word is set on the link.<br>Values: `''`, `'_blank'` |
| `interactive` | boolean | `false` | A face with no href that still takes a press. A button covers the whole face, named by the person, and a press emits avatar:click. Off, and with no href, the face stays plain. An href stays a link either way. |
| `aria` | object | `{}` | Screen-reader attributes for the status dot. The dot is named by status. aria.label overrides that dot. The badge keeps its own label.<br>`label?` string — Names the status dot. It overrides the status word. |

## Events

| Name | Data |
| --- | --- |
| `avatar:load-change` | `state: string, src: string` |
| `avatar:click` | `name: string, href: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--avatar-group-size` | `the size step` | Face size. ui-avatar-group sets it. A standalone face uses the size step: 1.5, 2, 2.5, 3.25, or 4.5rem. |
| `--avatar-group-font` | `the size step's type` | Initials size. ui-avatar-group sets it. A standalone face uses the type step for its size. |
| `--avatar-ring-width` | `0.1875rem` | Ring width while ring is on. |
| `--avatar-ring-color` | `var(--background-panel)` | Ring colour. Match it to the surface the face sits on. |
| `--avatar-activity-ring` | `unset` | Phase ring colour. Unset, the ring is ink, or the phase's tone under tintBorder. Set this on the host to override both. Idle and closing still draw it faint. |
| `--avatar-activity-mark` | `unset` | Phase corner-mark colour. Unset, the mark is ink, or the phase's tone under tintIcon. Set this on the host to override both. |
| `--avatar-ring` | `0` | Inherited ring width, drawn on the face. ui-avatar-group sets it for every face; ring sets it from --avatar-ring-width. |

## Phase tones

Each phase puts its tone on the face as data-tone, and the core [data-tone] map turns that into --tone-fill. busy, thinking, coding and starting are accent; dead, destroying and error are danger; done is success; warning is warning; idle and closing are neutral. The ring keeps a style per phase, so the phases stay apart in ink: faint for idle, a turning arc for busy, dashed for thinking, a pulse for starting, dotted for destroying, faded for closing, and solid with a corner mark for dead, coding, done, error and warning. On a rounded or square face busy walks its lit edge round the frame instead of turning. Reduced motion stops the arc, the walk and the pulse.

## Press

interactive gives a face with no href a press of its own, and a face with an href is a link. Every press of the face, the link or the button, emits avatar:click with the name and the href. The event is a notice, so it does not cancel the press. A face that only emits has no href. A path in the site goes through the app's router. A mail address opens mail.

## Related

- `ui-agent-icon`
- `ui-avatar-group`

</i0-component-readme>
