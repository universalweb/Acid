<i0-component-readme name="signup" tag="ui-signup" version="1.5.2">

# signup — `ui-signup`

| Field | Value |
| --- | --- |
| **Tag** | `ui-signup` |
| **Class** | `UISignup` |
| **Version** | 1.5.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-signup — a light-DOM email, password and confirm form. Both password fields use autocomplete new-password. A mismatch sets a custom validity on the confirm input, and reportValidity blocks with that message. passwordMinLength sets the shortest new password, toggleMask puts an eye in both password fields, and the words, the glyphs and the submit take ui-login's options. variant metro floats each field as a tile, and neon as a part cut at two corners with its rim lit in its hue. Password saving matches ui-login.

## Installation / Usage

### Basic

```html
<ui-signup
  .state.submitLabel=${'Create account'}
  @signup:submit=${this.handleSignup}></ui-signup>
```

```js
// signup:submit detail.data is username, password.
// signUp is the app's own method.
handleSignup(domEvent) {
  this.signUp(domEvent.detail.data);
}
```

## Examples

### Metro

```html
<ui-signup
  .state.variant=${'metro'}
  .state.submitLabel=${'Create account'}
  @signup:submit=${this.handleSignup}></ui-signup>
```

```js
// signup:submit detail.data is username, password.
// signUp is the app's own method.
handleSignup(domEvent) {
  this.signUp(domEvent.detail.data);
}
```

### Neon

```html
<ui-signup
  .state.variant=${'neon'}
  .state.submitLabel=${'Create account'}
  @signup:submit=${this.handleSignup}></ui-signup>
```

```js
// signup:submit detail.data is username, password.
// signUp is the app's own method.
handleSignup(domEvent) {
  this.signUp(domEvent.detail.data);
}
```

### Password rules

```html
<ui-signup
  .state.toggleMask=${true}
  .state.passwordMinLength=${12}
  .state.words=${this.state.signupWords}
  @signup:submit=${this.handleSignup}></ui-signup>
```

```js
// signup:submit detail.data is username, password.
// Each key of signupWords replaces one default. A key left out keeps its own.
static state = {
  signupWords: {
    passwordHint: 'At least 12 characters.',
    confirmLabel: 'Repeat password',
    mismatch: 'The two passwords differ.',
  },
};
handleSignup(domEvent) {
  this.signUp(domEvent.detail.data);
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `''` | The form's title. Empty draws none. |
| `description` | string | `''` | A line under the heading. Empty draws none. |
| `words` | object | `{}` | The host's words over the form's own, one key at a time: ui-login's keys, and confirmLabel, confirmPlaceholder, confirmHint and mismatch, the confirm field's error. A key left out keeps its default.<br>`usernameLabel?` string — The email field name. Empty keeps the default.<br>`usernamePlaceholder?` string — The email field placeholder. Empty keeps the default.<br>`usernameHint?` string — The email field hint. Empty keeps the default.<br>`passwordLabel?` string — The password field name. Empty keeps the default.<br>`passwordPlaceholder?` string — The password field placeholder. Empty keeps the default.<br>`passwordHint?` string — The password field hint. Empty keeps the default.<br>`showPassword?` string — The name of the control that shows the password. Empty keeps the default.<br>`hidePassword?` string — The name of the control that hides the password. Empty keeps the default.<br>`confirmLabel?` string — The confirm field name. Empty keeps the default.<br>`confirmPlaceholder?` string — The confirm field placeholder. Empty keeps the default.<br>`confirmHint?` string — The confirm field hint. Empty keeps the default.<br>`mismatch?` string — The confirm field error when the two passwords differ. Empty keeps the default. |
| `placeholderCase` | string | `''` | The case every placeholder is drawn in: none, first, lower or upper. Empty keeps each field's own: the email placeholder in capitals and the passwords' as written. Any other word is drawn in capitals.<br>Values: `''`, `'none'`, `'first'`, `'lower'`, `'upper'` |
| `usernameType` | string | `'email'` | email asks for an address. text takes any user name. Any other word is email.<br>Values: `'email'`, `'text'` |
| `usernameIcon` | string | `'mail'` | The username field's leading glyph. Empty draws none. |
| `passwordIcon` | string | `'lock'` | The password field's leading glyph. Empty draws none. |
| `confirmIcon` | string | `'lock-keyhole'` | The confirm field's leading glyph. Empty draws none. |
| `username` | string | `''` | The username field's value. |
| `password` | string | `''` | The new password. |
| `confirmPassword` | string | `''` | The confirmation. Empty stays quiet. A value that differs from the password sets the mismatch message. |
| `toggleMask` | boolean | `false` | True puts an eye in both password fields that shows the password as plain text. |
| `passwordMinLength` | number | `0` | The fewest characters the new password may have, set as its minlength, so reportValidity blocks a shorter one. 0 sets no floor. |
| `variant` | string | `''` | Empty is the plain form. metro floats each field as its own tile. neon floats each field as its own part, cut at two corners and lit at its rim in its hue. Any other word is the plain form.<br>Values: `''`, `'metro'`, `'neon'` |
| `hue` | string | `''` | Metro and neon: one palette hue for every field part. Empty gives each metro field its own by place, and every neon field teal. A name that is not a palette hue uses that place instead.<br>Values: `''`, `'violet'`, `'emerald'`, `'amber'`, `'sky'`, `'rose'`, `'blue'`, `'lime'`, `'magenta'`, `'coral'`, `'teal'`, `'gold'`, `'orchid'`, `'green'` |
| `submitLabel` | string | `'Create account'` | The submit's words. |
| `submitBusyLabel` | string | `''` | The submit's words while busy. Empty keeps submitLabel. |
| `submitLeadIcon` | string | `''` | A glyph before the submit's words. Empty draws none. |
| `submitTrailIcon` | string\|null | `null` | A glyph after the submit's words. null, the unset value, draws a go arrow on metro and neon and none on the plain form. Empty draws none. Any other word is that glyph.<br>Values: `null`, `''`, `'arrow-right'` |
| `submitVariant` | string | `'solid'` | The plain form's submit: solid, outline, ghost, link or icon. Metro and neon paint their own submit and force solid on the button. submitLook go is the go tile.<br>Values: `'solid'`, `'outline'`, `'ghost'`, `'link'`, `'icon'` |
| `submitTone` | string | `'primary'` | The plain form's submit tone. Metro and neon paint their own submit. A tone the button sheet does not name keeps the untoned face.<br>Values: `'neutral'`, `'primary'`, `'success'`, `'danger'`, `'warning'`, `'subtle'`, `'muted'`, `'info'`, `'inherit'` |
| `submitSize` | string | `'md'` | xs, sm, md or lg, written onto the submit. Any other word has no size step.<br>Values: `'xs'`, `'sm'`, `'md'`, `'lg'` |
| `submitWidth` | string | `'full'` | full spans the form. auto is as wide as its words and sits at the start. Any other word spans the form.<br>Values: `'full'`, `'auto'` |
| `submitHue` | string | `''` | The palette hue of the go look's square and of neon's blade. Empty takes the palette's first in metro and magenta in neon. A name that is not a palette hue uses that place.<br>Values: `''`, `'violet'`, `'emerald'`, `'amber'`, `'sky'`, `'rose'`, `'blue'`, `'lime'`, `'magenta'`, `'coral'`, `'teal'`, `'gold'`, `'orchid'`, `'green'` |
| `submitLook` | string | `'ink'` | Metro only. ink is the house solid primary button: white with dark words on a dark ground, and ink with light words on paper, with the field parts' corners. go is the go tile. Any other word is ink.<br>Values: `'ink'`, `'go'` |
| `busy` | boolean | `false` | True while a request runs: the submit is disabled, shows submitBusyLabel, and a spinner turns in its glyph's place. |
| `error` | string | `''` | The message the alert shows. fail(message) sets it. Empty folds the alert away. |

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `submitLight()` |  | The submit's own light, under its words. Metro's go look draws the fill that rests in the go square and sweeps across the tile. Ink draws none. Neon draws the sheen. The plain form draws none. |

## Credential

Same light-DOM form as ui-login, and the same document-tree rule: inside another component's shadow root, Firefox cannot see the form. The preview cannot show the save prompt. The manual check is `/examples/credential-forms.html`. `signup:submit` carries `{ username, password }`. Both password inputs use `autocomplete="new-password"`. The password input is `name="password"`. The confirmation is `name="confirm"`, so it is not a second credential. Native `required` blocks an empty field. A mismatch calls `setCustomValidity` on the confirm input, and `reportValidity()` blocks with the native bubble. A match clears it. `complete()` and `fail(message)` match ui-login, and a form shown again after `complete()` comes back with all three fields empty.

## Password fields

Both password fields are ui-password with no strength meter, each with its light input slotted through, so the inputs stay the form's own. toggleMask puts the eye in each, and a shown password is masked again before `signup:submit` and before `complete()`. passwordMinLength sets `minlength` on the new password, so `reportValidity()` blocks a shorter one with the browser's message; 0 sets none. confirmIcon is the confirm field's glyph.

## Words and options

Every option of ui-login applies: words, placeholderCase, usernameType, the glyphs, hue and the submit's options. words adds confirmLabel, confirmPlaceholder and confirmHint, and mismatch, which is both the confirm field's error and its custom validity. A key left out keeps its default (SIGNUP_WORDS in signup/index.js, which spreads CREDENTIAL_WORDS).

## Metro

variant metro floats each field as a tile (.metro-part) with its input bare inside, and one ring (.metro-ring) glides to the field, or the submit, that has keyboard focus. A field that is filled and valid takes a tint of its bold palette hue. The confirm tile stays unlit while the passwords differ: that field's error is the mismatch words (Passwords do not match), and the error paints on the tile's rim. The email tile takes the second palette slot, the password the third and the confirm the fourth, and hue gives every field tile one hue by name. The submit defaults to the ink button, as ui-login's: the house solid primary, white with dark words on a dark ground and ink with light words on paper. submitLook go is the go tile: words in the main ink, and a go arrow in a square of the deep hue at the far end, the first slot or submitHue. Under the pointer, the keys, a press or while busy, the fill sweeps across and the words turn white. When the form first shows, the tiles rise into place, the fields and then the submit. Password saving is unchanged.

## Neon

variant neon is ui-login's neon look: each field is its own part with its input bare inside, cut at two corners and lit at its rim in its hue, and four corner arms lock on to the field, or the submit, that has keyboard focus. A field that is filled and valid burns at full, so the confirm field burns only once it matches, and a field whose error is set burns in the danger hue. Every field burns teal and the submit magenta, unless hue and submitHue name others. The submit is a blade a light runs across, and the heading, the fields and the submit power on one after another when the form first shows. Password saving is unchanged.

</i0-component-readme>
