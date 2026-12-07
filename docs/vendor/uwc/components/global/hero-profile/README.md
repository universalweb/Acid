<i0-component-readme name="hero-profile" tag="ui-hero-profile" version="1.0.2">

# hero-profile — `ui-hero-profile`

| Field | Value |
| --- | --- |
| **Tag** | `ui-hero-profile` |
| **Class** | `UIHeroProfile` |
| **Version** | 1.0.2 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-hero-profile — ui-hero-section preset for a person's page: a rounded portrait, or the initials when there is no photo, and no play, favorite or watched buttons. The portrait is 4/5 at the lg step, and the initials come from the heading, framed in the portrait's place.

## Installation / Usage

### A person

```html
<ui-hero-profile
  .state.eyebrow=${'@ada'}
  .state.heading=${'Ada Lovelace'}
  .state.text=${'Analyst of the Analytical Engine. Wrote the first program.'}
  .state.art=${this.state.portrait}
  .state.facts=${this.state.facts}>
  <ui-badge slot="badges" .state.label=${'Admin'} .state.tone=${'info'}></ui-badge>
  <div data-direction="row" data-gap="sm">
    <ui-button .state.text=${'Edit'} .state.variant=${'outline'}></ui-button>
  </div>
</ui-hero-profile>
```

```js
static state = {
  portrait: '/images/robot-frien.jpg',
  facts: [
    {
      id: 'joined',
      label: 'Joined March 2020',
    },
  ],
};
```

## Examples

### Photo and backdrop galleries

```html
<ui-hero-profile
  .state.eyebrow=${'@ada'}
  .state.heading=${'Ada Lovelace'}
  .state.artGallery=${this.state.photos}
  .state.backdrops=${this.state.banners}></ui-hero-profile>
```

```js
static state = {
  photos: [
    {
      src: '/images/ada-engine.jpg',
      alt: 'Ada at the engine',
    },
    {
      src: '/images/ada-garden.jpg',
      alt: 'Ada in the garden',
    },
  ],
  banners: [
    '/images/banner-orbit.jpg',
    '/images/banner-dawn.jpg',
  ],
};
```

### No photo

```html
<ui-hero-profile
  .state.eyebrow=${'@alan'}
  .state.heading=${'Alan Turing'}></ui-hero-profile>
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `artRatio` | string | `'4/5'` | A portrait. 1/1 makes the photo a rounded square. |
| `artSize` | string | `'lg'` | The lg step, so the photo leads the page. Any other word is md.<br>Values: `'sm'`, `'md'`, `'lg'`, `'xl'` |
| `artFallback` | string | `'initials'` | With no photo and no gallery, the heading's initials fill the photo's place, framed like a photo. |
| `playLabel` | string | `''` | No play button. A label turns it on and it fires hero-section:play. |
| `favoriteLabel` | string | `''` | No heart. A label turns it on and it fires hero-section:favorite. |
| `watchedLabel` | string | `''` | No watched toggle. A label turns it on and it fires hero-section:watched. |

## Slots

| Name | Description |
| --- | --- |
| `art` | Art in place of the photo, at its own size. Inherited from ui-hero-section. |
| `badges` | Marks under the facts: a role, a status. Inherited from ui-hero-section. |
| `default` | The page's own actions under the bio: Edit, Follow, Share. Inherited from ui-hero-section. |

## Events

| Name | Data |
| --- | --- |
| `hero-section:play` |  |
| `hero-section:trailer` |  |
| `hero-section:favorite` |  |
| `hero-section:watched` |  |

## Preset

ui-hero-profile is ui-hero-section with static state only. The class has no methods. It sets a 4/5 portrait at the lg step, initials as the fallback, and no play, favorite or watched button, so with no buttons the actions row takes no room. Every other key, slot, css variable and event is ui-hero-section's: eyebrow is the handle, heading the name, text the bio, art the photo, artGallery a set of photos, backgroundImage or backdrops the banner, facts the joined date and the counts. The events keep the hero-section: prefix, and a profile fires one only when the page gives that button a label.

## Related

- `ui-hero-section`
- `ui-avatar`
- `ui-gallery`
- `ui-credit`

</i0-component-readme>
