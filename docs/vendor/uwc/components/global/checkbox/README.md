<i0-component-readme name="checkbox" tag="ui-checkbox" version="1.8.1">

# checkbox — `ui-checkbox`

| Field | Value |
| --- | --- |
| **Tag** | `ui-checkbox` |
| **Class** | `UICheckbox` |
| **Version** | 1.8.1 |
| **Author** | Universal Web |
| **Date** | 2026-12-03 |

Binary toggle engine on a native checkbox. variant:'switch' paints a track+thumb; ui-switch is that preset (role=switch, switch:change). cycle:'tri'|'quad' already walks a closed mark vocabulary — there is no missing arbitrary-state checkbox. A switch has two positions, so it is always binary: cycle, mark and indeterminate are the box's. layout tile floats the box as a metro part. A checked tile fills solid, and a switch in it draws in the tile's ink and hue. glideHover, which an owner sets when its glide ring draws the hover, takes effect only with tile.

## Installation / Usage

### Basic

```html
  <ui-checkbox .state.label=${'I agree'} .state.checked=${this.state.agree}
    @checkbox:change=${this.handleAgree}></ui-checkbox>
  <ui-checkbox .state.cycle=${'quad'} .state.mark=${'empty'} .state.label=${'Review'}></ui-checkbox>
  <ui-switch .state.checked=${this.state.darkMode} .state.label=${'Dark mode'}
    @switch:change=${this.handleToggle}></ui-switch>
```

```js
  import { UICheckbox } from './index.js';
  const host = new UICheckbox({ label: 'I agree', checked: false });
  document.body.append(host);
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `checked` | boolean | `false` | On or off. The checked attribute is the reset default. checked and defaultChecked are the native properties, and checked coerces with Boolean. |
| `indeterminate` | boolean | `false` | Native input PROPERTY (there is no such attribute). Binary maps this to mark=partial. A switch ignores it: it has no mixed position. |
| `cycle` | string | `'binary'` | binary (empty↔positive, native toggle) \| tri (empty→partial→positive) \| quad (empty→partial→negative→positive). Aliases: 3/ternary, 4/four. Anything else is binary. A switch is always binary.<br>Values: `'binary'`, `'tri'`, `'quad'` |
| `mark` | string | `'empty'` | empty, partial, negative or positive. mixed and indeterminate are partial. no and reject are negative. yes, on and true are positive. Anything else is empty. Source of truth for tri and quad. Binary derives it from checked and indeterminate.<br>Values: `'empty'`, `'partial'`, `'negative'`, `'positive'` |
| `variant` | string | `'checkbox'` | checkbox or switch. ui-switch sets this to switch. A switch has a thumb, not marks, so it shows no slot.<br>Values: `'checkbox'`, `'switch'` |
| `shape` | string | `'pill'` | Switch track. pill is the stadium. pinch is two round lobes joined by a narrow waist, and the thumb squeezes through it. Rendered as data-shape. A checkbox ignores it.<br>Values: `'pill'`, `'pinch'` |
| `orientation` | string | `'horizontal'` | Switch direction. vertical turns the track a quarter turn counter-clockwise: off at the bottom, on at the top. The travel does not flip in right-to-left. Rendered as data-orientation. A checkbox ignores it. Track words turn with the track and read bottom to top. A single character, such as I or O, stays upright.<br>Values: `'horizontal'`, `'vertical'` |
| `palette` | string | `'classic'` | Switch colours. classic: a grey track off, the system green on, a white thumb in both positions. accent: the on track takes the accent and the on thumb the ink that reads on it. mono: the on track takes the text colour and the on thumb the page colour, so a dark theme turns the track white and the thumb black. Rendered as data-palette.<br>Values: `'classic'`, `'accent'`, `'mono'` |
| `offText` | string | `''` | Word in a switch track while it is off, in the part the thumb leaves free. |
| `onText` | string | `''` | Word in a switch track while it is on. |
| `offLabel` | string | `''` | What a switch's off position means, shown at its start end. A click on it turns the switch off. |
| `onLabel` | string | `''` | What a switch's on position means, shown at its far end. A click on it turns the switch on. With no label, it names the switch. |
| `sidePlacement` | string | `'beside'` | beside: offLabel before the switch and onLabel after it. above or below: each centred over or under its end. Empty is beside. Rendered as data-sides.<br>Values: `'beside'`, `'above'`, `'below'` |
| `label` | string | `''` | Primary copy. One label for the control, not per-mark. |
| `layout` | string | `''` | Empty is the row. item is that row stretched across its line, with a border. tile floats the box as a metro part. A checked tile fills solid with --metro-hue and draws in --metro-ink.<br>Values: `''`, `'item'`, `'tile'` |
| `glideHover` | boolean | `false` | Set by an owner whose glide ring draws the hover, so the tile paints none of its own. Only with layout tile: data-glide-hover is on the label only while layout is tile and glideHover is true. |
| `emptyColor` | string | `''` | Writes --checkbox-empty-color (empty fill/border/glyph). On a switch, the off track. |
| `checkedColor` | string | `''` | Writes --checkbox-positive-color (positive fill and border; the glyph takes a contrasting ink). On a switch, the on track. |
| `indeterminateColor` | string | `''` | Writes --checkbox-partial-color (partial fill and border; the glyph takes a contrasting ink). |
| `negativeColor` | string | `''` | Writes --checkbox-negative-color (negative fill and border; the glyph takes a contrasting ink). |
| `thumbColor` | string | `''` | Writes --checkbox-thumb, a switch thumb while it is off, and while it is on unless checkedThumbColor is set. |
| `checkedThumbColor` | string | `''` | Writes --checkbox-thumb-on, a switch thumb while it is on. The thumb shifts between the two as it travels. |
| `size` | string | `'md'` | sm, md or lg. sm and lg change the box. md is the size the sheet rests at.<br>Values: `'sm'`, `'md'`, `'lg'` |
| `name` | string | `''` | Form name. |
| `value` | string | `'on'` | The value attribute is the submitted token, on when it is absent. Empty submits on. |
| `required` | boolean | `false` | The form rejects an unchecked box. |
| `filledSlots` | string[] | `[]` | Written with the names of the mark slots that hold content (icon, checked, indeterminate, negative). A default mark a filled slot replaces leaves the DOM, and a filled checked slot draws no check. A page does not bind it. |

## Slots

| Name | Description |
| --- | --- |
| `icon` | Empty-mark face. |
| `checked` | Positive-mark face. |
| `indeterminate` | Partial-mark face. |
| `negative` | Negative-mark face. |

## Events

| Name | Data |
| --- | --- |
| `checkbox:change` | `checked: boolean, indeterminate: boolean, mark: string, value: string` |
| `switch:change` | `checked: boolean, indeterminate: boolean, mark: string, value: string` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--checkbox-empty-color` |  | Empty-mark fill mix, border, and glyph. |
| `--checkbox-positive-color` |  | Positive-mark fill and border. The glyph ink is derived from its lightness: deep same-hue ink on a light fill, near-white on a dark one. |
| `--checkbox-partial-color` |  | Partial-mark fill and border. The glyph ink is derived from its lightness. |
| `--checkbox-negative-color` |  | Negative-mark fill and border. The glyph ink is derived from its lightness. |
| `--checkbox-track-off` |  | Switch track while off. Wins over emptyColor and the palette's grey. |
| `--checkbox-track-on` |  | Switch track while on. Wins over checkedColor and the palette's green or accent. |
| `--checkbox-thumb` | `#fff` | Switch thumb while off, and while on unless --checkbox-thumb-on is set. thumbColor writes it. |
| `--checkbox-thumb-on` |  | Switch thumb while on. Wins over the palette (white in classic, the track's ink in accent). checkedThumbColor writes it. |

## Tile

layout tile floats the box as a metro part. A checked tile fills solid with --metro-hue and draws in --metro-ink. glideHover, only together with tile, puts data-glide-hover on the label so the owner's glide ring draws the hover. A press scales the tile.

## Naming

The painted `label` names the control. `aria.label` names a checkbox or switch that has no painted label, and replaces the painted name when both are set. `ui-switch` uses the same binding.

## Form

Extends CheckableControl. value is the submit token, default on. checked is the flag: unchecked submits nothing and is not filled, and required then sets valueMissing. The checked attribute is the reset default, checked and defaultChecked are the native properties, and the value attribute is the submitted token, on when it is absent. Reset and restore return checked. The native input is the anchor. indeterminate stays, because a native checkbox has it.

## Pinch switch

shape pinch, on a switch, draws the track as two round lobes joined by a waist about two thirds as tall. The track is 84 by 32 units at every size: --checkbox-height sets the scale, the width is 84/32 of it and the padding 3.5/32. One path draws the shape, and three mask images use it. The track fill is the face's ::before. A ring 2.5 to 5 units outside the path is ::after, shown for focus-visible and for invalid. The lane, the path inset by the padding, is the thumb, so the face itself is never masked and the ring can paint outside it. The thumb's ::before is the blob: a stadium as tall as the lane. At rest it is a circle in one lobe, clear of the waist. A switch moves its leading edge first and its trailing edge a moment later, on a curve that runs a little past the mark. The blob stretches across, the lane pinches it at the waist, and it lands slightly squashed before it rounds. Each direction leads with the edge it travels toward. A press leans the blob toward where it is about to go. The pinch takes the switch colours like the pill. The track's colour follows the blob's on the trailing edge's clock. The two edges run on the shared stretch tokens (--stretch-lead and --stretch-trail in animations.css), the same clock as the ui-tabs and ui-toggle-group indicator with indicatorMotion stretch. They are built on the duration tokens, so reduced motion settles at once.

## Switch colours

Four tokens paint a switch on either shape: --checkbox-track-off and --checkbox-track-on for the track, --checkbox-thumb and --checkbox-thumb-on for the thumb. Unset, palette classic paints a grey track off (--text-muted at 55%), the system green on, and a white thumb in both positions. emptyColor replaces the grey, checkedColor the green, and thumbColor and checkedThumbColor write the thumb tokens. palette accent moves the on track to the accent and the on thumb to --checkbox-state-ink, the ink that reads on the on colour: deep on a light fill, near-white on a dark one. palette mono takes the pair a checked box uses: --checkbox-checked-bg (the text colour) for the on track and --checkbox-checked-foreground (the page colour) for the on thumb. An invalid switch that is on takes the danger colour as its on track, on either shape. Track and thumb shift colour over the travel, so a thumb with two colours turns from one to the other as it crosses.

## Track and side words

offText and onText write in a switch track. The word for the current position sits in the part the thumb leaves free; the other waits there faded and small, and grows in once the thumb has left. A pill grows to hold the longer word. The thumb travels by translate across a lane that fills the face and is a size container, so 100cqi is the face's width however long the words are: the thumb still lands one padding from the far end, and the move runs on the GPU. A right-to-left page turns that travel the other way. A pinch keeps its shape, so each word sits in the round end the thumb leaves free: a word that fits there with one padding either side centres in it, and a longer one keeps two paddings from the round end and reaches toward the waist; one that would pass the middle is cut. An upright character in a vertical pinch always centres. The off word takes the text colour and the on word --checkbox-state-ink. offLabel and onLabel name what each position means and both stay visible, the current one in the text colour and the other muted. sidePlacement beside puts off before the switch and on after it; above and below lay two equal columns over or under the face, so each word centres on its end. A click on a side word picks its position: the word for the position already shown does nothing. The side words are hidden from a screen reader; with no label and no aria.label, onLabel names the switch.

## In a field

floatLabelInset() returns the inline size of the face and any side words. ui-field reads it to rest a float label beside them instead of on them. The field's label also names the control through aria.label, which replaces the painted label, so a checkbox or switch inside a ui-field leaves its own label empty.

## Mark motion

Each mark arrives its own way, through the ui-icon entrance made for its glyph. The check is ticked from its short arm as the face takes its colour. A binary box with the default check (data-draw) keeps its check and draws it with its dash, on the clock of ui-icon's tick: checking writes it in from the short arm, clearing takes it back, and a pointer over an empty box previews it in the colour the box fills with. A press keeps the stroke it drew. A named icon or a checked slot keeps its own glyph and gets no preview. The dash of a partial pick grows out from its centre. The cross grows out from where its strokes meet and settles. A named mark (icon, checkedIcon, indeterminateIcon, negativeIcon) takes the entrance for its glyph: star twinkles, heart beats, ban lands like a stamp, circle draws round, and any other glyph wipes in. An animation- name keeps its own recipe. A slotted mark brings its own: give the slotted ui-icon an animation- name, such as animation-beat. Every mark is a 24-unit sprite glyph drawn at --icon-stroke-width 2.5. Reduced motion shows each mark finished.

## Cycle marks

`cycle` already walks an ordered mark set. Binary lets the native input toggle. Tri and quad intercept click and advance `mark`.

| cycle | sequence |
| --- | --- |
| `binary` | empty ↔ positive |
| `tri` | empty → partial → positive |
| `quad` | empty → partial → negative → positive |

`ui-switch` is `UICheckbox` with `variant:'switch'` (track+thumb, `role=switch`, `switch:change`). Do not add a second engine.

`cycle:'tri'` is **not** `ui-tri-state-checkbox`. That tag cycles `null → false (X) → true` — a different 3-set than empty/partial/positive.

## CYCLE vs PICK

These controls look similar (a box or a chip that holds a value) and are not the same machine.

- **CYCLE** — one control; click advances an ordered pointer. The other states are hidden. `ui-checkbox` (`cycle: 'binary' | 'tri' | 'quad'`) is this machine. `ui-switch` is a paint/role preset of it. `ui-tri-state-checkbox` is a second cycle with a different 3-set (`null → false → true`), not `cycle:'tri'`.
- **PICK** — N options stay visible; click selects one. `ui-tabs` is this machine for arbitrary N. `ui-ternary-state` is the 3-key preset on `ui-tabs` (pill, `toggleActive`). `ui-radio-group` / `ui-toggle-group` are also pick, with different ARIA hosts.

There is no shared root component. An undocumented equivalence reads as a missing tag — it is not. Anyone wanting "an arbitrary-state component like ternary" wants `ui-tabs`.

N caller-defined named statuses are not this tag: ARIA checkbox is boolean+mixed only. Visible N is `ui-tabs`. A compact cycle that hides the other states is a button, not a checkbox.

</i0-component-readme>
