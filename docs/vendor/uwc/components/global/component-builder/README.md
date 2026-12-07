<i0-component-readme name="component-builder" tag="ui-component-builder" version="3.6.0">

# component-builder — `ui-component-builder`

| Field | Value |
| --- | --- |
| **Tag** | `ui-component-builder` |
| **Class** | `UIComponentBuilder` |
| **Version** | 3.6.0 |
| **Author** | Universal Web |
| **Date** | 2026-12-05 |

A builder for any component on a demo page, driven by drop-downs, with one demo area and one code area that shows the HTML and the JS. With no controls it reads the component's manifest: each attribute row that names a key of the component's state becomes a control, a drop-down for a row with values, a switch for a boolean, a text field for a string and a number stepper for a number. A row typed number|null or string|number gets a text field that writes the number its words read as, null for an empty field, or the words, each where the type takes it. A stage shows the sample in its container on a plain, pattern or photo ground. A drop-down writes the value at its place, so a number stays a number and true stays a boolean. Each record in controls draws one labelled control, grouped by group. An off rule of when and reason disables a control, shows the reason, and makes it write its resting value. states lets one control write several keys. container true outlines the sample's container while that control is on. The code names only the keys that differ from the component's defaults, as .state bindings in the HTML and as the constructor state in the JS. The pencil emits component-builder:edit with the HTML, and a camera menu saves or copies a picture of the stage or of the component alone. A script or an agent can read and set every option, and take the code, through methods. A component that shows nothing until it opens marks the row that opens it with trigger true: an attribute row, whose key the stage writes true, or a method row, which it calls. The stage then draws an Open button. A component filed under overlays that has an open row and marks none, or a component with no controls, leaves the builder hidden. A part filed under overlays with no open row, such as a palette's row, shows as drawn. A list row with no sample starts empty.

## Installation / Usage

### Basic

```html
<ui-component-builder
  .state.tag=${this.state.tag}
  .state.sample=${this.state.sample}
  .state.controls=${this.state.controls}
  .state.picked=${this.state.picked}
  @component-builder:edit=${this.handleBuilderEdit}></ui-component-builder>
```

```js
// detail.data carries { code }. With no controls the builder reads
// them from the manifest of the component named by tag.
static state = {
  tag: 'ui-button',
  sample: {
    text: 'Save',
  },
  picked: {
    tone: 'primary',
  },
  controls: [
    {
      key: 'variant',
      label: 'Variant',
      group: 'Look',
      values: [
        'solid',
        'outline',
        'ghost',
        'link',
      ],
    },
    {
      key: 'tone',
      label: 'Tone',
      group: 'Look',
      values: [
        'neutral',
        'primary',
      ],
    },
    {
      key: 'blur',
      label: 'Blur',
      group: 'Effects',
      values: [
        false,
        true,
        6,
        12,
      ],
    },
  ],
};
handleBuilderEdit(domEvent) {
  this.state.liveCode = domEvent.detail?.data?.code ?? '';
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `'Builder'` | The panel heading. |
| `description` | string | `''` | The panel description under the heading. Empty shows none. |
| `tag` | string | `''` | The tag of the component the builder builds. Its class must be defined before the sample's defaults can be read. |
| `sample` | Record<string, unknown> | `{}` | The state the sample starts from, passed on to the component named by tag. A control with no picked value rests on this, then on that component's default. |
| `controls` | array | `[]` | One record per control, in order. select is a drop-down, text a field, number a stepper and switch a switch. A record with no control, or another one, is a select. Empty reads the controls from the manifest of the component named by tag.<br>`key` string — The state key this control writes, unless states writes several.<br>`label?` string — The words on the control. Empty uses the key.<br>`group?` string — The group this control sits in. Controls keep the order their groups first appear.<br>`control?` string — select, text, number or switch. Empty is select.<br>Values: `'select'`, `'text'`, `'number'`, `'switch'`<br>`values?` Array<string\|number\|boolean\|null> — The values a drop-down lists, in order. A pick writes the value itself, so 6 stays a number and true a boolean. A drop-down whose resting value is not listed leads with it.<br>`blank?` string — The word a drop-down shows for the empty value. Empty shows none.<br>`states?` Record<string, Record<string, unknown>> — Maps one of the control's values to the keys that value writes. Every other key any value writes goes back to the component's default.<br>`placeholder?` string — The placeholder on a text control.<br>`accepts?` string[] — A text control's members when its row's type joins a number or text with null: string, number and null. Words that read as a number write the number, an empty field null, and other words the words, each where a member takes it. Empty writes the words.<br>`hint?` string — The note under the control while it is on.<br>`min?` number — The low end of a number stepper. Empty has none.<br>`max?` number — The high end of a number stepper. Empty has none.<br>`step?` number — The step of a number stepper. Empty is 1.<br>`container?` boolean — True outlines the sample's container while this control's value is true.<br>`off?` array — Rules of when and reason. While every key of when holds one of its values, or none of them under not, the control is off, shows the reason, and writes its resting value. |
| `picked` | Record<string, unknown> | `{}` | The value of each control, by its key. A missing key rests on the sample, then on the component's default. An off control writes its resting value instead. |
| `ground` | string | `'plain'` | The stage's ground: plain, pattern or photo.<br>Values: `'plain'`, `'pattern'`, `'photo'` |
| `laneSize` | string | `''` | The width the sample's lane takes when the stage has room, as a CSS length. Empty is 18rem, a page column. A sample laid out across a page, such as a composer, takes a wider lane. |
| `words` | object | `{}` | The words the builder paints, key by key over its defaults: backdrop, plain, pattern, photo, container, edit, open, picture, saveStage, copyStage, saveSample, copySample, copied, copyFailed and pictureFailed. A new object replaces the last whole, so pass every key you set. |

## Events

| Name | Data |
| --- | --- |
| `component-builder:edit` | `code: string` |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `options()` | `Array<object>` | Every option the builder shows, in order, as it holds now: { key, label, group, control, values, accepts, value, off, reason, hint, min, max, step }. |
| `pick(key, value)` | `object` | Set one option the way its control does: a select takes a value it lists, a text field a string, or the number or null its accepts list names, a stepper a number inside its bounds and a switch a boolean. The answer is { ok: true, key, value, off, reason }, where value is what the option holds once the rules settle, so an option another one turns off keeps its resting value and says why. An unknown key or a value the control could not hand over answers { ok: false, key, error, message }.<br>`key` string — The option's key, from options().<br>`value` unknown — The value. |
| `reset()` |  | Clear every pick, so each option goes back to its resting value. |
| `code(kind?)` | `string` | The sample as code from the picks as they are now, so a pick made a moment ago is already in it. Empty before the component is defined.<br>`kind?` string — html (the default) or js. |
| `savePicture(subject)` | `Promise<object>` | Save a picture of the stage or of the component alone as a PNG file named for the tag. The stage picture waits for the ground to finish its cross-fade. A failure shows a toast and answers { ok: false, error, message }.<br>`subject` string — stage, the stage on its ground, or sample, the component alone on clear with room round it. |
| `copyPicture(subject)` | `Promise<boolean>` | Copy a picture of the stage or of the component alone to the clipboard. The clipboard write starts in the press, before the picture is drawn, so call it from one; a script or an agent takes the picture instead. A toast reports the copy or its failure.<br>`subject` string — stage or sample. |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--component-builder-stage-size` | `15rem` | The least height of the stage. A fixed sample, such as a docked rail, fills the stage and adds no height of its own, so its page sets a taller one on ui-demo-page. |

## Options from a script

options() lists the options and pick(key, value) sets one through the same path as its control, so a script and a press never disagree. reset() clears the picks and code('html' or 'js') reads the sample as code. static aiTools lists builderOptions, builderPick, builderReset, builderCode and builderPicture, so an agent drives the builder without the debug tools. Each tool calls the method of the same name, and builderPicture answers with the picture as a data URL, since an agent has no press to copy with.

## Pictures

The camera menu in the strip saves or copies the stage on its ground, or the component alone on clear with 16px of room. A save writes <tag>-stage.png or <tag>.png. A toast reports a copy and a failed save or copy. The words of the menu and of the toasts are words.

## Demo page

A component page shows its own builder in the lead slot unless the page sets showBuilder false. This component's own page sets it false and shows the builder on its own.

## Related

- `ui-demo-page`
- `ui-demo-section`

</i0-component-readme>
