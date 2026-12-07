<i0-component-readme name="switch" tag="ui-switch" version="1.3.5">

# switch — `ui-switch`

| Field | Value |
| --- | --- |
| **Tag** | `ui-switch` |
| **Class** | `UISwitch` |
| **Version** | 1.3.5 |
| **Author** | Universal Web |
| **Date** | 2026-12-01 |

ui-switch — An on and off switch. It is a ui-checkbox preset in the switch variant. Track + thumb paint, role="switch", emits `switch:change`. All state + native checkbox behaviour inherited from UICheckbox. There is no separate switch engine. A switch has two positions, so the checkbox's cycle, mark and indeterminate do not apply. PICK (visible N-options) is ui-tabs.

## Installation / Usage

### Basic

```html
<ui-switch .state=${this.state.dark}></ui-switch>
```

```js
// dark is { label: 'Dark mode', checked: false }.
// A click sets checked. The control's role is switch.
```

## Examples

### Pinch

```html
<ui-switch .state.shape=${'pinch'} .state.label=${'Wi-Fi'}></ui-switch>
```

```js
// Two lobes and a waist. The thumb squeezes through the waist to the other side.
```

### Floating label

```html
<ui-field .state.label=${'Notifications'} .state.variant=${'over'}>
  <ui-switch .state.shape=${'pinch'}></ui-switch>
</ui-field>
```

```js
// Off, the label rests beside the switch. On or focused, it floats above it.
// A click on the label flips the switch.
```

### Accent palette

```html
<ui-switch .state.palette=${'accent'} .state.label=${'Sync'}></ui-switch>
```

```js
// On, the track takes the accent and the thumb the ink that reads on it.
```

### Track words

```html
<ui-switch .state.offText=${'OFF'} .state.onText=${'ON'}></ui-switch>
```

```js
// The word for the current position shows in the free part of the track.
```

### Side words

```html
<ui-switch .state.offLabel=${'OFF'} .state.onLabel=${'ON'} .state.sidePlacement=${'above'}></ui-switch>
```

```js
// OFF over the start end and ON over the far end. A click on a word picks it.
```

### Vertical

```html
<ui-switch .state.orientation=${this.state.orientation} .state.label=${this.state.label}></ui-switch>
```

```js
static state = {
  orientation: 'vertical',
  label: 'Dark mode',
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | string | `'switch'` | The checkbox variant this preset is. The class sets switch, which paints the track and thumb.<br>Values: `'switch'` |

## Form

ui-switch is UICheckbox with variant switch. The form contract is the checkbox contract: value is the token, checked is the flag, and an unchecked switch submits nothing.

## Shape

shape pill (the default) is the stadium track. shape pinch is two round lobes joined by a narrow waist: switching stretches the thumb across, the waist pinches it, and it gathers back into a circle in the other lobe. It keeps the size's height and is 84/32 of it wide. The ui-checkbox manifest has the full contract.

## Orientation

orientation vertical turns the switch a quarter turn counter-clockwise: off at the bottom, on at the top. The travel does not flip in right-to-left. Track words read bottom to top, and a single character, such as I or O, stays upright. Beside puts the on word above the face and the off word below it; above and below sit at the inline-start and inline-end side.

## Colours

Both shapes share one palette. classic (the default) is a grey track off, the system green on, and a white thumb in both positions. emptyColor replaces the grey and checkedColor the green; thumbColor and checkedThumbColor give the thumb a colour per position, and it shifts from one to the other as it travels. palette accent paints the on track in the accent and the on thumb in the ink that reads on it, so the thumb changes colour too. palette mono paints the on track in the text colour and the on thumb in the page colour: white and black on a dark theme, black and white on a light one. An invalid switch that is on turns its track the danger colour. Four custom properties set any part directly: --checkbox-track-off, --checkbox-track-on, --checkbox-thumb and --checkbox-thumb-on.

## Labels

label paints the words beside the switch, and a click on them flips it. Inside ui-field the field's label names the switch instead: stacked above it, inline beside it, or floating with variant over. A floating label rests beside the switch while it is off and floats above it, a stacked label's gap clear of the track, when it is on or focused. Every float placement floats over a switch. A click on the field's label flips the switch too. Leave the switch's own label empty in a field.

## Track and side words

offText and onText write in the track: the word for the current position sits where the thumb is not, and swaps as the thumb crosses. A pill grows to hold the longer word; a pinch keeps its shape, so each word sits in the round end the thumb leaves free. A word that fits there with one padding either side centres in it, as I and O do at every size; a longer one, No and Yes included, keeps two paddings from the round end and reaches toward the waist, and one that would pass the middle is cut. offLabel and onLabel name what each position means and stay visible together: off at the start end, on at the far end, the current one in the text colour. sidePlacement puts them beside the switch (the default), above each end, or below each end. A click on a side word picks that position. With no label, the on word names the switch.

</i0-component-readme>
