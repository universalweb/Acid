<i0-component-readme name="profile-card" tag="ui-profile-card" version="1.8.6">

# profile-card — `ui-profile-card`

| Field | Value |
| --- | --- |
| **Tag** | `ui-profile-card` |
| **Class** | `UIProfileCard` |
| **Version** | 1.8.6 |
| **Author** | Universal Web |
| **Date** | 2026-11-21 |

ui-profile-card — A small social profile: a banner, an avatar, the name and handle, a bio, stats, and a Follow button. The avatar is ringed, the name carries a verified mark, and it also shows Follows you, location / link / joined, a More button beside Follow, and a Followed by line. Composes ui-card, ui-image, ui-avatar, ui-badge, ui-button, ui-menu, ui-avatar-group and ui-skeleton. The consumer owns following: the card asks through profile-card:follow. An empty bio, meta, stats and mutuals line hides the card body.

## Installation / Usage

### Basic

```html
<ui-profile-card
  .state.name=${this.state.name}
  .state.handle=${this.state.handle}
  .state.verified=${this.state.verified}
  .state.bio=${this.state.bio}
  .state.stats=${this.state.stats}
  .state.following=${this.state.following}
  @profile-card:follow=${this.handleFollow}></ui-profile-card>
```

```js
// profile-card:follow detail.data is following, the state the viewer asked for.
static state = {
  name: 'Ada Lovelace',
  handle: 'ada',
  verified: true,
  bio: 'Analyst of the Analytical Engine.',
  stats: [
    { id: 'following', label: 'Following', value: 128 },
    { id: 'followers', label: 'Followers', value: 45120 },
  ],
  following: false,
};
handleFollow(domEvent) {
  this.state.following = domEvent.detail.data.following;
}
```

## Examples

### Icon stats and a solid mark

```html
<ui-profile-card
  .state.name=${this.state.name}
  .state.handle=${this.state.handle}
  .state.verified=${true}
  .state.verifiedTone=${'gold'}
  .state.verifiedVariant=${'solid'}
  .state.statLabels=${false}
  .state.stats=${this.state.stats}></ui-profile-card>
```

```js
static state = {
  name: 'Analytical Engines',
  handle: 'engines',
  stats: [
    { id: 'following', label: 'Following', value: 12 },
    { id: 'followers', label: 'Followers', value: 98200 },
    { id: 'posts', label: 'Posts', value: 310, icon: 'file-text' },
  ],
};
```

## Attributes

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | string | `''` | Display name, a heading. |
| `handle` | string | `''` | With or without the leading @; it shows with exactly one. |
| `href` | string | `''` | The person's own page. With one the name is a link and the whole card follows it. Only a safe href is used. Empty leaves the name as plain words. |
| `hoverBorder` | boolean | `false` | The border takes the theme's hover colour while the pointer is over the card or focus is inside it (ui-card hoverBorder). A card with href always has it, in --profile-link-border. |
| `avatarSrc` | string | `''` | Photo URL. Without one the avatar shows initials from name. |
| `bannerSrc` | string | `''` | Banner photo, cropped to 3:1. The avatar rides up over a banner. |
| `bio` | string | `''` | Plain text; line breaks are kept. The bio slot replaces it. |
| `verified` | boolean | `false` | A verified mark after the name, named by verifiedText. |
| `verifiedTone` | string | `''` | blue or gold. Empty and any other word are the accent. --profile-verified-color paints any colour and wins over a tone.<br>Values: `''`, `'blue'`, `'gold'` |
| `verifiedVariant` | string | `'outline'` | outline draws the badge and its check in the mark's colour. solid fills the badge and draws the check in --profile-verified-ink. Any other word is outline.<br>Values: `'outline'`, `'solid'` |
| `location` | string | `''` | Shown with a pin. |
| `url` | string | `''` | The person's site. Only an http(s) address shows, as a link opening in a new tab (rel noopener noreferrer nofollow), without its scheme. |
| `joined` | string\|number\|Date | `''` | Date, timestamp or ISO string: Joined March 2020 (an ISO date is read in UTC). Any other text is shown as given. |
| `stats` | Array<{ id, label, value, href?, icon? }> | `[]` | A number value reads compact (4.5K); when that shortens it, the exact count and the label are its tooltip. following and followers lead with user-check and users; icon names another, and icon '' takes it away. Each stat is a ui-button in the link variant: with href it renders a link, otherwise a button; both emit profile-card:stat.<br>`id?` string — Stat id. following and followers pick the default glyph.<br>`label` string — The word beside the count.<br>`value` number\|string — A number reads compact. Words are shown as given.<br>`href?` string — Makes the stat a link.<br>`icon?` string — Glyph. Empty string takes the default away. |
| `statLabels` | boolean | `true` | False shows each stat that has an icon as its icon and count. The label stays in the button for a screen reader and the tooltip names the stat. A stat with no icon keeps its words. |
| `following` | boolean | `false` | The consumer sets it. Follow becomes Following, which reads Unfollow under the pointer. |
| `followLoading` | boolean | `false` | The Follow button shows busy and ignores clicks while the request runs. |
| `followsYou` | boolean | `false` | A Follows you badge beside the handle. |
| `showFollow` | boolean | `true` | False leaves the Follow button out, and profile-card:follow is never sent. For the viewer's own profile, or an app with nobody to follow. |
| `mutuals` | Array<{ name, src? }> | `[]` | Faces and the first two names of the Followed by line.<br>`name` string — The person. The line shows the first two names.<br>`src?` string — Face picture. Empty keeps initials. |
| `mutualCount` | number | `0` | Every mutual, including those not passed in mutuals; the rest read as N others. |
| `moreItems` | array | `[]` | ui-menu items for the More menu. Empty shows no menu.<br>`label` string — The row label.<br>`value?` string — The value a pick writes.<br>`description?` string — A second line.<br>`icon?` string — The lead glyph.<br>`iconTone?` string — The lead glyph tone.<br>`activeIcon?` string — The lead glyph while the row is active.<br>`leadText?` string — Letters in place of the lead glyph.<br>`keyboard?` string — The shortcut text at the end of the row.<br>`endIcon?` string — A glyph at the end of the row.<br>`href?` string — An address. A pick navigates there.<br>`checkable?` boolean — The row can be checked.<br>`checked?` boolean — The row is checked.<br>`active?` boolean — The row is the active one.<br>`danger?` boolean — The row is a danger action.<br>`disabled?` boolean — The row does not pick.<br>`separator?` boolean — A rule, not a pick.<br>`heading?` boolean — A group label, not a pick. |
| `loading` | boolean | `false` | Skeletons in place of the avatar, identity and body. |
| `headingLevel` | number | `3` | aria-level of the name heading. |
| `followText` | string | `'Follow'` | The words, so a consumer can translate them: followText, followingText, unfollowText, followsYouText ('Follows you'), verifiedText ('Verified account'), joinedText ('Joined'), moreText ('More'), followedByText ('Followed by'), otherText ('other'), othersText ('others'). |
| `followFace` | string | `'auto'` | auto shows the glyph and the word, and the glyph alone while the card is under 18rem. label always shows both. icon always shows the glyph alone. Any other word is auto. The button's accessible name says whom it follows in every face.<br>Values: `'auto'`, `'label'`, `'icon'` |
| `followIcon` | string | `'user-plus'` | The glyph to follow. A spinner takes its place while followLoading is on. |
| `followingText` | string | `'Following'` | The word while following. |
| `unfollowText` | string | `'Unfollow'` | The word under the pointer while following. |
| `followingIcon` | string | `'user-check'` | The glyph while following. |
| `unfollowIcon` | string | `'user-minus'` | The glyph under the pointer while following. |
| `followsYouText` | string | `'Follows you'` | The badge when followsYou is on. |
| `verifiedText` | string | `'Verified account'` | The name of the verified mark. |
| `joinedText` | string | `'Joined'` | The word before the joined date. |
| `moreText` | string | `'More'` | The name of the More menu. |
| `followedByText` | string | `'Followed by'` | The words before the mutual faces. |
| `otherText` | string | `'other'` | The singular after a count of mutuals not shown. |
| `othersText` | string | `'others'` | The plural after a count of mutuals not shown. |
| `gallery` | array | `[]` | Pictures under the bio, { src, alt? }. Empty hides the gallery.<br>`src` string — The picture address.<br>`alt?` string — The picture name. Empty is decorative. |
| `slideshow` | boolean | `false` | The gallery advances its pictures. |

## Slots

| Name | Description |
| --- | --- |
| `banner` | Replaces the bannerSrc image, for a gradient, a video or art. The avatar still rides up over it. |
| `actions` | Extra controls before More and Follow, at the end of the header: a role chip, or Edit on a card with no banner. |
| `bio` | Rich bio content in place of the bio text. |
| `footer` | A row under the body. A card with href needs no View link there. |
| `corner` | One control over the card's top end, over the banner: Edit on a card the viewer owns or manages. It takes no room and has a frosted face of its own. |

## Events

| Name | Data |
| --- | --- |
| `profile-card:follow` | `following: boolean` |
| `profile-card:stat` | `id: string, item: object` |
| `profile-card:menu` | `value: string, item: object` |

## CSS Custom Properties

| Name | Default | Description |
| --- | --- | --- |
| `--profile-avatar-size` | `4.5rem` | Avatar size at full density; the overlap over the banner follows it. Compact uses 3rem. |
| `--profile-link-border` | `color-mix(in oklab, var(--cyan, var(--teal)) 55%, transparent)` | Hover border of a card with href, under the pointer or while focus is inside the card. The card sets it as the surface's --surface-hover-border. |
| `--profile-verified-color` | `var(--cyan, var(--teal)), or the verifiedTone preset` | The verified mark's colour. Set, it wins over verifiedTone; on a parent it colours every card inside. |
| `--profile-verified-ink` | `var(--background-body); white on blue; a dark ink on gold` | The check on a solid mark. Keep 3:1 against --profile-verified-color. |

## Follow

profile-card:follow carries the requested state, following: true to follow and false to unfollow. The card never flips following itself; set followLoading while the request runs, then following from the answer, so a refused request never shows the wrong state. The label carries the state (Follow, Following, and Unfollow under the pointer where hover is real), so the button is not an aria-pressed toggle, whose label must not change. Its accessible name names the person: Follow @ada, Following @ada. With showFollow false the card has no Follow button at all: use it for the viewer's own profile, and where the app has nobody to follow.

## A card that is a link

href is the person's own page. The name becomes a real link, and the link covers the whole card (the core .stretched-link rule ui-card's href uses too), so a press on the face, the bio or any empty part opens the profile, and a modified or a middle click opens it in a new tab. A card with href needs no View button. Under the pointer and while focus is inside the card, the card's border takes --profile-link-border, through ui-card's hover border; a card with no href keeps its border unless hoverBorder asks for the theme's hover colour. Every control keeps its own press and sits above the cover: the corner slot, the actions slot, More, Follow, the stats, the site link, the gallery, the verified mark, and whatever is slotted as bio or footer. Text under the cover cannot be selected with the pointer. A script address is no link: the name stays plain words.

## The corner

The corner slot holds one control over the card's top end: Edit, for the viewer's own card or one they manage, and nothing for everyone else. It lies over the banner, inside the card's padding, and takes no room: no name, chip or footer moves for it, and it cannot run off the card however narrow the card is. Behind the control is a frosted face, so a ghost or an outline button reads over any picture. A hidden control leaves the corner empty. With no banner, and in the compact density, the corner lies over the end of the header, where the actions slot is: use one or the other there. The corner is hidden while the card is loading. part name: corner.

## Density

The card is a size container and picks its density from its own width. From 18rem: the avatar stacks above the name and, with a banner, is centred on the banner's bottom edge. Below 18rem: no banner, a 3rem avatar beside the name, everything on one header line. A shrink-to-fit parent, such as a ui-hover-card surface, must give the card a width; with none, a size container contributes no width of its own.

## In a grid

A grid or a flex row stretches the card to the height of its row, so cards with a longer and a shorter bio end on one line. The footer stays at the foot of each. A card on its own is as tall as its content.

## Stat icons

A stat leads with its icon: following and followers take user-check and users, any stat can name one with icon, and icon '' removes the default. statLabels false hides the words of every stat that has an icon. The words stay in the button through the core visually-hidden class, so a screen reader still hears 45.1K Followers, and the tooltip names the stat. A stat with no icon keeps its words, because a bare count would name nothing. The tooltip never repeats the words under the pointer: a compact count (45.1K) gives the exact one and the label (45,120 Followers), a hidden label is the tooltip, and a shown label over an exact count needs none. statLabels belongs to the card, so it reaches the stat rows as row state and a flip repaints them in place.

## Verified mark

The mark is the badge shape with the check drawn over it in one box, and one image named verifiedText. It follows the name's last word however the name wraps, centred on that line, and a word that wraps takes the mark with it, so the mark never starts a line alone. verifiedTone colours it: the accent by default, blue, or gold. verifiedVariant solid fills the badge and draws the check in the ink: white on blue, a dark ink on gold, the page colour on the accent. --profile-verified-color paints any colour and wins over a tone; --profile-verified-ink sets the check. Switching the variant cross-fades the fill, and the check turns with it.

## Stats and events

profile-card:stat is cancelable. On a linked stat, preventDefault on the event keeps the browser off the href, so an app router can take it. profile-card:menu re-emits the More menu's menu:select, which stops at the card.

## In a hover card

Put the card in a ui-hover-card's default slot with --hover-card-padding: 0 on the hover card and an inline size on the card. The hover card is a non-modal dialog that stays open while focus is inside, so the Follow button and links are reachable by keyboard; give it aria.label.

## Convergence

Composes ui-card (stacked header, header slot, parts and the flattened slot presence), ui-image (aspect 3/1), ui-avatar (xl, ring), ui-badge, ui-button, ui-menu (its icon trigger is the More button), ui-avatar-group and ui-skeleton. REJECTED: ui-chip for Follows you (a chip is interactive; a badge is the passive pill); a separate ui-icon-button beside ui-menu (the menu has an icon trigger); ui-meta-list for the location / link / joined line (its items are label-only, so the URL could not be a link, and an icon or link per item would multiply its per-separator row literals); an aria-pressed Follow toggle (see Follow); a click listener on the card for href (not a link: no new tab, no address on hover, nothing for a keyboard); an anchor around the whole card (a link may not hold buttons or other links); Edit in the footer or among the header's actions of a card in a grid (a row of chips and buttons runs off a narrow card; the corner takes no room); a second ui-icon inside each stat (ui-button's leadicon draws it); one badge-check icon with a fill (it fills the shape but strokes the check in the same colour, so a solid mark loses its check); semantic tones for the mark (--color-info is warm grey in the light theme, and blue and gold are identity colours); a verifiedColor state string (the custom property is one line and reaches a whole list).

## Related

- `ui-card`
- `ui-hover-card`
- `ui-avatar`

</i0-component-readme>
