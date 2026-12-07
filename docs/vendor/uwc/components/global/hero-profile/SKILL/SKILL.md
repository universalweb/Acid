---
name: ui-hero-profile
description: Use ui-hero-profile to head a person's page: a 4/5 rounded portrait at the lg step, the name's initials in its place when there is no photo, and no play, favorite or watched buttons. TRIGGER on "profile page", "person page", "artist page", "actor page", "profile header". SKIP for a byline (ui-credit), a small face (ui-avatar), or a work's page (the other ui-hero-section presets).
---

# ui-hero-profile

ui-hero-profile — ui-hero-section preset for a person's page: a 4/5 rounded portrait at the lg step, the heading's initials framed in its place when there is no photo, and no play, favorite or watched buttons.

A preset of `ui-hero-section`: the same class with state set, so its slots, CSS variables and `hero-section:*` events are the base's. Every option not below reads as in the base skill, `docs/components/global/hero-section/SKILL/SKILL.md`.

## Overrides

| State key | Preset value | What it does |
| --- | --- | --- |
| `artRatio` | `'4/5'` | A portrait. 1/1 makes the photo a rounded square. |
| `artSize` | `'lg'` | The lg step, so the photo leads the page. |
| `artFallback` | `'initials'` | With no photo and no gallery, the heading's initials fill the photo's place, framed like a photo. |
| `playLabel` | `''` | No play button. A label turns it on and it fires hero-section:play. |
| `favoriteLabel` | `''` | No heart. A label turns it on and it fires hero-section:favorite. |
| `watchedLabel` | `''` | No watched toggle. A label turns it on and it fires hero-section:watched. |

## Use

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

- **Preset.** ui-hero-profile is ui-hero-section with static state only. The class has no methods. It sets a 4/5 portrait at the lg step, initials as the fallback, and no play, favorite or watched button, so with no buttons the actions row takes no room. Every other key, slot, css variable and event is ui-hero-section's: eyebrow is the handle, heading the name, text the bio, art the photo, artGallery a set of photos, backgroundImage or backdrops the banner, facts the joined date and the counts. The events keep the hero-section: prefix, and a profile fires one only when the page gives that button a label.

## Related

ui-hero-section · ui-avatar · ui-gallery · ui-credit
