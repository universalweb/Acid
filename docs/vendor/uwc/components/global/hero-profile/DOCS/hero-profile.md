# ui-hero-profile

| Meta | Value |
| --- | --- |
| **Tag** | `ui-hero-profile` |
| **Class** | `UIHeroProfile` |
| **Version** | 1.0.0 |
| **Category** | base > media > titles |
| **Tags** | hero, profile, person, portrait, avatar, bio, header, detail-page |
| **Extends** | `ui-hero-section` |
| **Related** | `ui-hero-section`, `ui-avatar`, `ui-gallery`, `ui-credit` |
| **Files** | `index.js`, `manifest.js`, `README.md` |
| **Author** | Universal Web |
| **Date** | 2026-10-19 |

ui-hero-profile — ui-hero-section preset for a person's page: a 4/5 rounded portrait at the lg step, the heading's initials framed in its place when there is no photo, and no play, favorite or watched buttons.

A preset of `ui-hero-section`. Slots, CSS variables and events are the base's: `docs/components/global/hero-section/DOCS/hero-section.md`.

## Overrides

| State key | Preset value | What it does |
| --- | --- | --- |
| `artRatio` | `'4/5'` | A portrait. 1/1 makes the photo a rounded square. |
| `artSize` | `'lg'` | The lg step, so the photo leads the page. |
| `artFallback` | `'initials'` | With no photo and no gallery, the heading's initials fill the photo's place, framed like a photo. |
| `playLabel` | `''` | No play button. A label turns it on and it fires hero-section:play. |
| `favoriteLabel` | `''` | No heart. A label turns it on and it fires hero-section:favorite. |
| `watchedLabel` | `''` | No watched toggle. A label turns it on and it fires hero-section:watched. |

## Behaviour

### Preset

ui-hero-profile is ui-hero-section with static state only. The class has no methods. It sets a 4/5 portrait at the lg step, initials as the fallback, and no play, favorite or watched button, so with no buttons the actions row takes no room. Every other key, slot, css variable and event is ui-hero-section's: eyebrow is the handle, heading the name, text the bio, art the photo, artGallery a set of photos, backgroundImage or backdrops the banner, facts the joined date and the counts. The events keep the hero-section: prefix, and a profile fires one only when the page gives that button a label.

## Examples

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

## Related

ui-hero-section · ui-avatar · ui-gallery · ui-credit
