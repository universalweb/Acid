<i0-component-readme name="changelog-release" tag="ui-changelog-release" version="1.1.4">

# changelog-release — `ui-changelog-release`

| Field | Value |
| --- | --- |
| **Tag** | `ui-changelog-release` |
| **Class** | `UIChangelogRelease` |
| **Version** | 1.1.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

One release article: a version, a date, and change lists. A release may carry notes, downloads, a pre-release mark and a link to its page. The changelog holds this article.

## Installation / Usage

### Basic

```html
<ui-changelog-release
  .state.version=${'1.4.0'}
  .state.date=${'2026-10-13'}
  .state.groups=${this.state.groups}></ui-changelog-release>
```

```js
// The changelog holds this article. Each group is a change list.
static state = {
  groups: [
    {
      id: 'added',
      heading: 'Added',
      items: ['The quote exports.'],
    },
  ],
};
```

## Examples

### A badge

```html
<ui-changelog-release
  .state.version=${'1.4.0'}
  .state.date=${'2026-10-13'}
  .state.datetime=${'2026-10-13'}
  .state.heading=${'Quote export'}
  .state.badge=${'Latest'}
  .state.tone=${'accent'}
  .state.groups=${this.state.groups}></ui-changelog-release>
```

```js
static state = {
  groups: [
    {
      heading: 'Added',
      items: ['The quote exports.'],
    },
  ],
};
```

### Notes and downloads

```html
<ui-changelog-release
  .state.version=${'1.4.0'}
  .state.date=${'2026-10-13'}
  .state.href=${'https://example.com/releases/1.4.0'}
  .state.prerelease=${true}
  .state.notes=${'Ships the quote export, with a signed build.'}
  .state.assets=${this.state.assets}
  .state.groups=${this.state.groups}></ui-changelog-release>
```

```js
static state = {
  assets: [
    {
      name: 'quote-mac.dmg',
      href: 'https://example.com/quote-mac.dmg',
      size: 12900000,
      downloads: 1234,
    },
  ],
  groups: [
    {
      id: 'added',
      heading: 'Added',
      items: ['The quote exports.'],
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | string | `''` | Identity when a changelog lists this release. The list also accepts version. |
| `version` | string | `''` | Version heading. |
| `date` | string | `''` | Date text. Empty hides the time. |
| `datetime` | string | `''` | Machine date on the time element. Empty uses date.<br>Values: `''`, `'2026-10-13'`, `'2026-10-20'`, `'2026-11-21'` |
| `heading` | string | `''` | Summary under the version. Empty hides it. |
| `badge` | string | `''` | Short badge beside the date. Empty hides it. |
| `tone` | string | `''` | Badge tone. Empty is neutral. Any other word sets no tone on the badge.<br>Values: `'neutral'`, `'success'`, `'warning'`, `'danger'`, `'info'`, `'accent'` |
| `href` | string | `''` | The release's own page. A safe link makes the version open it in a new tab. Anything else leaves the version as text. |
| `prerelease` | boolean | `false` | A pre-release mark. True shows a warning badge. False shows none. |
| `notes` | string | `''` | Release notes, shown as written. Blank hides the fold. |
| `assets` | array | `[]` | Downloads { name, href, size, downloads }. size is bytes and downloads is a count. Each is a link under a Downloads fold.<br>`name` string — The file name. It is the link words.<br>`href?` string — The download address. An address that is not a safe link is plain words.<br>`size?` number — The size in bytes. Empty or zero shows no size.<br>`downloads?` number — How many times it was taken. Empty shows no count. |
| `words` | object | `{}` | Replacement words. Keys are prerelease, notes, downloads, downloadCount and downloadCountOne. A missing key keeps its default.<br>`prerelease?` string — The pre-release badge. Empty keeps Pre-release.<br>`notes?` string — The notes heading. Empty keeps Release notes.<br>`downloads?` string — The downloads heading. Empty keeps Downloads.<br>`downloadCount?` string — The count for two or more. {0} is the number. Empty keeps the default.<br>`downloadCountOne?` string — The count for one. {0} is the number. Empty keeps the default. |
| `groups` | array | `[]` | Change lists. Each object is one group's state. A heading of added, fixed, removed, deprecated, changed or security picks that kind's tone and glyph when the group names no tone.<br>`id?` string — Keys the tab. Empty uses the heading, then the position.<br>`heading` string — The tab words. added, fixed, removed, deprecated, changed, and security pick a tone and a glyph.<br>`tone?` string — The tab tone. Empty uses the heading kind, or neutral.<br>`items?` array — The lines. A string, or an object with text. |
| `activeGroup` | string | `''` | The release writes it. Empty, or an id the groups do not have, becomes the first list. A tab press writes it. |

## Notes

REJECTED: composing ui-timeline as the row (light rows, string description, click-to-select); extending UITimeline (event-stream policy: orientation, density, rail, select); a frozen change-type enum — groups are caller-supplied `{ heading, items, tone? }`.

</i0-component-readme>
