# Z-index scale (canonical)

**Source of truth for values:** `styles/variables.css` (`:root` `--z-index-*` tokens).  
This file documents **when to use which layer**. Do not invent bare integers for fixed/sticky/app chrome.

## Ladder (low → high)

| Token | Typical value | Use |
|-------|---------------|-----|
| `--z-index-base` | 0 | Default flow / root surfaces |
| `--z-index-raised` | 10 | Slight lift inside a surface (badge chip, selected row chrome) |
| `--z-index-sticky-local` | 5 | **Sticky inside a scrollport** — section heads, table `thead`, in-page rails that stick *within* a column |
| `--z-index-dock` | 100 | Persistent edge chrome (dock, status strip) |
| `--z-index-floating-button` | 200 | Floating button / speed-dial |
| `--z-index-dropdown` | 1000 | Menus, selects, combobox panels (in-tree, not popover top-layer) |
| `--z-index-sticky` | 1100 | **App chrome sticky/fixed to the viewport** (global app-bar) — not section heads |
| `--z-index-floating` | 1200 | Morph / floating panels, drawers, expandable cards (in-tree fixed) |
| `--z-index-modal` | 1300 | Modal / dialog backdrops + sheets |
| `--z-index-popover` | 1400 | Anchored popovers when not using native top-layer |
| `--z-index-tooltip` | 1500 | Tooltips |
| `--z-index-toast` | 1600 | Toasts / notification stack |
| `--z-index-max` | 10000 | Escape hatch only (boot / full-screen lock) |

Local stacking **inside one component** (series under chart tip, badge on avatar): plain `1`–`9` is fine. Prefer tokens once the layer crosses a component boundary.

## Sticky: local vs app

| Need | Token | Why |
|------|-------|-----|
| Sticky category / table head **inside** a scrolling main column | `--z-index-sticky-local` | Must not paint over a sibling nav column or app chrome |
| Global top bar fixed to the viewport | `--z-index-sticky` | Sits above dock/FAB, below dropdowns/modals |

When a scroll column sits beside a rail, isolate the scroller:

```css
.stage {
	isolation: isolate;
	z-index: var(--z-index-base);
}
.rail {
	position: relative;
	z-index: var(--z-index-raised);
}
```

## Rules

1. **No magic numbers** for fixed/sticky/overlays — use `var(--z-index-*)`.
2. **Preview / docs chrome** uses the same tokens as the app (no parallel ladder).
3. **Native `popover` / top-layer** does not need z-index (UA top layer wins).
4. Themes may re-tint shadows, not re-order the ladder without updating this doc + `variables.css`.

## Related

- Elevation / shadows: `modules/util-elevation.css` (`--shadow-*`)
- View paint / lazy scroll: `core/dom/viewPort.js`
