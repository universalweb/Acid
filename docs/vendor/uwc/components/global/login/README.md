<i0-component-readme name="login" tag="ui-login" version="1.6.2">

# login — `ui-login`

| Field | Value |
| --- | --- |
| **Tag** | `ui-login` |
| **Class** | `UILogin` |
| **Version** | 1.6.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-login — a light-DOM email and password form. The form, the inputs and a native submit button sit in the document so the browser can save the password. words sets any label, placeholder or hint, and the username type, each field's glyph and the submit are options. variant metro floats each field as a tile, and neon as a part cut at two corners with its rim lit in its hue. toggleMask adds an eye that shows the password. Blank-slate primitive; the caller owns auth.

## Installation / Usage

### Basic

```html
<ui-login
  .state.submitLabel=${'Sign in'}
  @login:submit=${this.handleLogin}></ui-login>
```

```js
// login:submit detail.data is username, password.
// signIn is the app's own method.
handleLogin(domEvent) {
  this.signIn(domEvent.detail.data);
}
```

## Examples

### Show password

```html
<ui-login
  .state.toggleMask=${true}
  @login:submit=${this.handleLogin}></ui-login>
```

```js
// The eye is the password field's own. The form masks the password
// again before login:submit and before complete().
handleLogin(domEvent) {
  this.signIn(domEvent.detail.data);
}
```

### Metro

```html
<ui-login
  .state.variant=${'metro'}
  .state.submitLabel=${'Sign in'}
  @login:submit=${this.handleLogin}></ui-login>
```

```js
// login:submit detail.data is username, password.
// signIn is the app's own method.
handleLogin(domEvent) {
  this.signIn(domEvent.detail.data);
}
```

### Neon

```html
<ui-login
  .state.variant=${'neon'}
  .state.submitLabel=${'Sign in'}
  @login:submit=${this.handleLogin}></ui-login>
```

```js
// login:submit detail.data is username, password.
// signIn is the app's own method.
handleLogin(domEvent) {
  this.signIn(domEvent.detail.data);
}
```

### Your words

```html
<ui-login
  .state.usernameType=${'text'}
  .state.usernameIcon=${'user'}
  .state.placeholderCase=${'none'}
  .state.words=${this.state.loginWords}
  @login:submit=${this.handleLogin}></ui-login>
```

```js
// login:submit detail.data is username, password.
// Each key of loginWords replaces one default. A key left out keeps its own.
static state = {
  loginWords: {
    usernameLabel: 'User name',
    usernamePlaceholder: 'admin',
    passwordHint: 'Ask an admin to reset it.',
  },
};
handleLogin(domEvent) {
  this.signIn(domEvent.detail.data);
}
```

### Submit

```html
<ui-login
  .state.submitLeadIcon=${'log-in'}
  .state.submitVariant=${'outline'}
  .state.submitTone=${'neutral'}
  .state.submitSize=${'lg'}
  .state.submitWidth=${'auto'}
  @login:submit=${this.handleLogin}></ui-login>
```

```js
// login:submit detail.data is username, password.
// signIn is the app's own method.
handleLogin(domEvent) {
  this.signIn(domEvent.detail.data);
}
```

### Busy, then an error

```html
<ui-login
  #login
  .state.variant=${'metro'}
  .state.busy=${this.state.signingIn}
  .state.submitBusyLabel=${'Signing in'}
  @login:submit=${this.handleLogin}></ui-login>
```

```js
// login:submit detail.data is username, password.
// signIn is the app's own request. It answers ok and, on a failure, a message.
static state = {
  signingIn: false,
};
async handleLogin(domEvent) {
  this.refs.login.state.error = '';
  this.state.signingIn = true;
  const answer = await this.signIn(domEvent.detail.data);
  this.state.signingIn = false;
  if (answer.ok) {
    this.refs.login.complete();
    return;
  }
  this.refs.login.fail(answer.message);
}
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `''` | The form's title. Empty draws none. |
| `description` | string | `''` | A line under the heading. Empty draws none. |
| `words` | object | `{}` | The host's words over the form's own, one key at a time: usernameLabel, usernamePlaceholder, usernameHint, passwordLabel, passwordPlaceholder, passwordHint, showPassword and hidePassword. A key left out keeps its default.<br>`usernameLabel?` string — The username field name. Empty keeps the default.<br>`usernamePlaceholder?` string — The username field placeholder. Empty keeps the default.<br>`usernameHint?` string — The username field hint. Empty keeps the default.<br>`passwordLabel?` string — The password field name. Empty keeps the default.<br>`passwordPlaceholder?` string — The password field placeholder. Empty keeps the default.<br>`passwordHint?` string — The password field hint. Empty keeps the default.<br>`showPassword?` string — The name of the control that shows the password. Empty keeps the default.<br>`hidePassword?` string — The name of the control that hides the password. Empty keeps the default. |
| `placeholderCase` | string | `''` | The case every placeholder is drawn in: none, first, lower or upper. Empty keeps each field's own: the email placeholder in capitals and the password's as written. Any other word is drawn in capitals.<br>Values: `''`, `'none'`, `'first'`, `'lower'`, `'upper'` |
| `usernameType` | string | `'email'` | email asks for an address. text takes any user name, such as admin. Any other word is email.<br>Values: `'email'`, `'text'` |
| `usernameIcon` | string | `'mail'` | The username field's leading glyph. Empty draws none. |
| `passwordIcon` | string | `'lock'` | The password field's leading glyph. Empty draws none. |
| `username` | string | `''` | The username field's value. |
| `password` | string | `''` | The password field's value. |
| `toggleMask` | boolean | `false` | True puts an eye in the password field. A press shows the password as plain text, and a second press masks it again. |
| `variant` | string | `''` | Empty is the plain form. metro floats each field as its own tile. neon floats each field as its own part, cut at two corners and lit at its rim in its hue. Any other word is the plain form.<br>Values: `''`, `'metro'`, `'neon'` |
| `hue` | string | `''` | Metro and neon: one palette hue for every field part. Empty gives each metro field its own by place, and every neon field teal. A name that is not a palette hue uses that place instead.<br>Values: `''`, `'violet'`, `'emerald'`, `'amber'`, `'sky'`, `'rose'`, `'blue'`, `'lime'`, `'magenta'`, `'coral'`, `'teal'`, `'gold'`, `'orchid'`, `'green'` |
| `submitLabel` | string | `'Sign in'` | The submit's words. |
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
| `complete()` |  | Build a PasswordCredential from the form while it is still in the tree, store it, and remove the form. An empty id or password stores nothing. The form is removed either way. |
| `fail(message)` |  | Show the message in the alert. Empty folds the alert away.<br>`message` string — The alert text. Empty folds the alert away. |

## Credential

Renders in light DOM (`useShadow = false`). The component must sit in the document tree. Inside another component's shadow root, Firefox cannot see the form. The preview nests demos in shadow roots, so it cannot show the save prompt. The manual check is `/examples/credential-forms.html`. The form is `method="post"`. Each face is a light `<input slot="input">` with its own id, `name` (`username` or `password`), `autocomplete` (`username`, `current-password`), and `required`. usernameType is the username input's type: `email` asks for an address, `text` takes any user name. The submit control is a native `<button type="submit">` with the house button attributes (`data-variant` / `data-tone` / `data-size`). Enter submits. `login:submit` carries `{ username, password }`. `complete()` builds a PasswordCredential while the form is still in the tree, then removes the form. Shown again (a host such as ifThen or a route outlet keeps the element), it builds a new, empty form. `fail(message)` folds the message in above the fields and keeps the form, and an empty `error` folds it away. `busy` disables the button.

## Words

words takes the host's words over the form's own, one key at a time: usernameLabel, usernamePlaceholder and usernameHint; passwordLabel, passwordPlaceholder and passwordHint; showPassword and hidePassword, the eye's two names. A key left out keeps its default (CREDENTIAL_WORDS in core/forms/credentialForm.js). A new words object replaces the last one whole, so it carries every key the host sets. placeholderCase draws every placeholder in one case: none, first, lower or upper. Empty keeps each field's own, so the email placeholder shows in capitals and the password's as written. usernameIcon and passwordIcon swap the leading glyphs, and empty draws none.

## Submit

The submit stays a native button in the form with the inputs, so a browser treats the press as a sign-in and offers to save the password. submitLabel is its words, and submitBusyLabel replaces them while busy. submitLeadIcon draws a glyph before the words and submitTrailIcon one after. While busy the button is disabled and a spinner turns in the trailing glyph's place, or before the words when there is none. The plain form's submit takes submitVariant and submitTone, a house button variant and tone. submitSize is sm, md or lg in both looks. submitWidth full spans the form, and auto sizes the button to its words at the start of the form.

## Show password

The password field is a ui-password with no strength meter, and the light password input is slotted through it, so the input is still the form's own and the one a password manager sees. With `toggleMask` the field shows ui-password's eye, named Show password and then Hide password (words showPassword and hidePassword rename it). The name says what a press does, so the eye carries no pressed state. The input keeps its name, its id and its autocomplete while its type goes from password to text and back, and what it holds never changes, including a value a password manager filled without an input event. A shown password is masked again in the same task as the submit, and again before `complete()` builds the credential: a browser offers to save from a password field, and nobody needs the password on screen while the request runs. Without `toggleMask` the field has no eye and behaves as a plain password field.

## Metro

variant metro floats each field as a tile (.metro-part) with its input bare inside: the field's shell is transparent and --input-pad-inline is 0, and the tile is the one frame. One ring (.metro-ring) is the keys' cursor: it glides to the field, or the submit, that has keyboard focus, and leaves when focus leaves the form. A field that is filled and valid takes a tint of its bold palette hue. An empty field, and a field that fails validity, stays unlit. The email tile takes the second palette slot and the password tile the third, and hue gives every field tile one hue by name. The heading is large and light in the display face, as a hub titles its tiles, with the description under it. The submit defaults to the ink button, the house solid primary: white with dark words on a dark ground, and ink with light words on paper, with the house hover and the field parts' corners. submitLook go is the go tile. At rest that tile is a metro part: its words read in the main ink, and a go arrow sits in a square of the deep hue at the far end, the first palette slot or submitHue. The deep hue is that hue pinned at lightness 0.52, so white reads on every hue. Under the pointer, the keys, a press or while busy, the fill sweeps across the tile inside the button's clip and the words turn white. The house state layer stands down. Its words start where the fields' words start, and the arrow steps forward under the pointer or the keys. While busy a spinner turns in the arrow's place. `fail(message)` folds in a tile tinted in the danger hue above the fields, with a glyph before the message, and it folds away when the error clears, keeping its words until it is gone. When the form first shows, the tiles rise into place, the fields and then the submit. A field whose error is set paints that error on the tile's rim. `complete()`, `fail(message)` and the password save are the same as the plain form.

## Neon

variant neon keeps metro's parts, ring and lit fields in a sci-fi look (core/forms/credentialNeon.css). Each field floats as its own part with its input bare inside, cut at its top-left and bottom-right corners (corner-shape bevel; an engine without corner-shape rounds those two corners), with a rim lit in its hue, a glow round it and faint scanlines across its face. The label burns in the hue, and the label, the typed text and the hint take the mono face. A field that is filled and valid burns at full, and a field whose error is set burns in the danger hue. The ring locks on: four corner arms just outside the field, or the submit, that has keyboard focus. A field taking focus is scanned once by a line of its light. Every field burns teal and the submit magenta, unless hue and submitHue name others. The heading is the mono face tracked wide, split into the field and submit hues, with a caret after it. The submit is a blade in its hue, cut like the fields, its words in the mono face at its start and a go arrow at its end. A light runs across it under the pointer or the keys and keeps running while busy, while a spinner turns in the arrow's place. `fail(message)` folds in an error part in the danger hue with a glyph before the message, and its words jump once as they come through. On a dark ground the rims burn light and glow; on paper they are inked and the glow is soft. When the form first shows, the heading, the fields and the submit power on one after another. Under reduced motion the busy light and the caret hold still. `complete()`, `fail(message)` and the password save are the same as the plain form.

## Related

- `ui-password`
- `ui-signup`
- `ui-field`
- `ui-input`

</i0-component-readme>
