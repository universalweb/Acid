<i0-component-readme name="changelog" tag="ui-changelog" version="1.0.4">

# changelog — `ui-changelog`

| Field | Value |
| --- | --- |
| **Tag** | `ui-changelog` |
| **Class** | `UIChangelog` |
| **Version** | 1.0.4 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

A list of releases. Each item is one release article, and an empty list shows an empty state.

## Installation / Usage

### Basic

```html
<ui-changelog
  .state.heading=${'Atlas'}
  .state.items=${this.state.releases}></ui-changelog>
```

```js
// Each item is one release. The changelog holds the articles.
static state = {
  releases: [
    {
      id: 'r1',
      version: '1.4.0',
      date: '2026-10-13',
      groups: [
        {
          heading: 'Added',
          items: ['The quote exports.'],
        },
      ],
    },
  ],
};
```

## Examples

### Two releases

```html
<ui-changelog .state.items=${this.state.releases}></ui-changelog>
```

```js
static state = {
  releases: [
    {
      id: 'r2',
      version: '1.4.0',
      date: '2026-10-13',
    },
    {
      id: 'r1',
      version: '1.3.0',
      date: '2026-09-02',
    },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `heading` | string | `''` | Title above the releases. Empty hides it. |
| `items` | array | `[]` | Releases. Each object is one release article. Empty shows an empty state.<br>`id?` string — Keys the article. Empty uses version.<br>`version?` string — The version words, and the key when id is empty.<br>`date?` string — The date shown. Empty hides it.<br>`datetime?` string — The time element machine value. Empty uses date.<br>`heading?` string — The summary line. Empty hides it.<br>`badge?` string — A badge beside the version. Empty hides it.<br>`tone?` string — The badge tone. Empty is neutral.<br>`href?` string — The version links here when the address is a safe link.<br>`prerelease?` boolean — Shows the pre-release badge.<br>`notes?` string — The notes as text. Markdown shows as written.<br>`assets?` array — Downloads. Each is name, href, size, and downloads.<br>`groups?` array — Change lists. Each is id, heading, tone, and items.<br>`words?` object — Replacement words. Keys are prerelease, notes, downloads, downloadCount, and downloadCountOne. |

## Notes

Release entries need version + date + grouped lists, so this host lists ui-changelog-release articles (which list ui-changelog-group). Framework `this.list` is not a second copy of the timeline engine. REJECTED: extending UITimeline (converting light rows into a document row is a rewrite; interactive/heading/groups/orientation is a config matrix); composing `<ui-timeline>` as a child (groups cannot mount inside a light row; flattening them into `description` drops list semantics; the row stays a select target); a frozen Added/Changed/ Fixed/Removed enum — groups are caller-supplied `{ heading, items, tone? }`; copying the timeline rail (a second visual engine).

</i0-component-readme>
