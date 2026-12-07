# UWC Component Catalogue

**GENERATED FILE — do not hand-edit.** Regenerate with `node ./generateComponentCatalog.js`.
Every column below is derived from the tree, so this file cannot drift from reality
the way the hand-written manifest did (it claimed 113 components against a tree of
389). Priorities and roadmap live on the engram task board, not here.

Scope: the **framework** surface only — `components/global/` plus the built-ins
registered inside `components/core/`. App components under `components/user/` are
out of scope, as are test probes and the perf/shootout harnesses.

Generated 2026-11-16.

| Count | |
| --- | --- |
| Registered tags | **390** (389 in `global/` · 1 core built-in) |
| — alias presets | 8 (a second tag on an existing engine — see `CATALOG_ALIASES`) |
| **Distinct components** | **382** |

## Coverage

| Signal | Covered | Share |
| --- | --- | --- |
| Has a test | 335 / 390 | 86% |
| In the preview catalog | 389 / 390 | 100% |
| Has a description | 384 / 390 | 98% |
| Has a stylesheet | 373 / 390 | 96% |

## Work queue — 61 components with gaps

Ordered by number of gaps, then by size (bigger components carry more risk).
A component is "done" when it has a test, a preview entry, and a description: a manifest description that is not the scaffold default, or a description comment where there is no manifest.

| Component | Lines | Missing |
| --- | --- | --- |
| `<ui-task-note-byline>` | 62 | preview · docs |
| `<ui-line-chart>` | 714 | tests |
| `<ui-map-opensky>` | 426 | tests |
| `<ui-tooltip>` | 425 | docs |
| `<ui-bullet-chart>` | 395 | tests |
| `<ui-mekko-chart>` | 367 | tests |
| `<ui-funnel-chart>` | 305 | tests |
| `<ui-task-row>` | 295 | tests |
| `<ui-launcher-tile>` | 246 | tests |
| `<ui-scheduler-event>` | 223 | tests |
| `<ui-launcher-row>` | 210 | tests |
| `<ui-task-scheduler>` | 207 | tests |
| `<ui-control-center-tile>` | 199 | tests |
| `<ui-ai-session-entry>` | 193 | docs |
| `<ui-poll>` | 183 | tests |
| `<ui-message>` | 174 | tests |
| `<ui-notification-item>` | 162 | tests |
| `<ui-json-row>` | 158 | tests |
| `<ui-code-line>` | 144 | docs |
| `<ui-speed-dial-action>` | 142 | tests |
| `<ui-toolbar-tile>` | 135 | tests |
| `<ui-sort-button>` | 129 | tests |
| `<ui-filter-grid>` | 113 | tests |
| `<ui-filter-toggle-bar>` | 109 | tests |
| `<ui-mega-menu>` | 109 | tests |
| `<ui-swatch>` | 109 | tests |
| `<ui-table-row>` | 103 | tests |
| `<ui-image-list>` | 102 | tests |
| `<ui-metric-delta>` | 98 | tests |
| `<ui-hero-game>` | 95 | tests |
| `<ui-hero-movie>` | 94 | tests |
| `<ui-carousel-slide>` | 92 | tests |
| `<ui-toggle-option>` | 91 | tests |
| `<ui-hero-album>` | 90 | tests |
| `<ui-status-indicator>` | 89 | tests |
| `<ui-checkout-summary>` | 88 | tests |
| `<ui-hero-book>` | 88 | tests |
| `<ui-hero-show>` | 88 | tests |
| `<ui-table-cell>` | 88 | tests |
| `<ui-ai-new-messages>` | 87 | tests |
| `<ui-text-message>` | 87 | tests |
| `<ui-hero-profile>` | 84 | tests |
| `<ui-image-cell>` | 83 | tests |
| `<ui-accordion>` | 81 | tests |
| `<ui-hero-episode>` | 78 | tests |
| `<ui-aspect-ratio>` | 71 | tests |
| `<ui-area-chart>` | 70 | tests |
| `<ui-label>` | 69 | tests |
| `<ui-field-group>` | 68 | tests |
| `<ui-feature-carousel>` | 67 | tests |
| `<ui-loading-carousel>` | 66 | tests |
| `<ui-feature-poll>` | 62 | tests |
| `<ui-choice-poll>` | 60 | tests |
| `<ui-poll-widget>` | 60 | tests |
| `<ui-menu-pane>` | 57 | docs |
| `<ui-hover-video-player>` | 53 | tests |
| `<ui-feature-voting>` | 52 | tests |
| `<ui-range-calendar>` | 52 | tests |
| `<ui-event-calendar>` | 50 | tests |
| `<ui-mini-calendar>` | 50 | tests |
| `<ui-code-note>` | 49 | docs |

## Built-in components

Registered inside the core runtime rather than the component tree — always present,
no import required.

| Tag | Class | Category | Test | Preview | Docs | Lines | File |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `<ui-tooltip>` | UITooltip | overlays | ✅ | ✅ | — | 425 | core/tooltips/tooltip.js |

## Full inventory

| Tag | Class | Category | Test | Preview | Docs | Lines | File |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `<app-shell>` | AppShell | — | ✅ | ✅ | ✅ | 206 | global/app-shell/index.js |
| `<boot-screen>` | BootScreen | overlays | ✅ | ✅ | ✅ | 627 | global/boot-screen/index.js |
| `<ui-accordion>` | UIAccordion | layout | — | ✅ | ✅ | 81 | global/accordion/index.js |
| `<ui-account-menu>` | UIAccountMenu | shell | ✅ | ✅ | ✅ | 158 | global/account-menu/index.js |
| `<ui-agent-icon>` | UIAgentIcon | ai | ✅ | ✅ | ✅ | 127 | global/agent-icon/index.js |
| `<ui-ai-approval>` | UIAiApproval | ai | ✅ | ✅ | ✅ | 202 | global/ai-approval/index.js |
| `<ui-ai-artifact>` | UIAiArtifact | ai | ✅ | ✅ | ✅ | 153 | global/ai-artifact/index.js |
| `<ui-ai-benchmark-chart>` | UIAiBenchmarkChart | ai | ✅ | ✅ | ✅ | 295 | global/ai-benchmark-chart/index.js |
| `<ui-ai-branch>` | UIAiBranch | ai | ✅ | ✅ | ✅ | 122 | global/ai-branch/index.js |
| `<ui-ai-chat>` | UIAiChat | ai | ✅ | ✅ | ✅ | 689 | global/ai-chat/index.js |
| `<ui-ai-context>` | UIAiContext | ai | ✅ | ✅ | ✅ | 376 | global/ai-context/index.js |
| `<ui-ai-context-item>` | UIAiContextItem | ai | ✅ | ✅ | ✅ | 376 | global/ai-context/index.js |
| `<ui-ai-edit>` | UIAiEdit | ai | ✅ | ✅ | ✅ | 186 | global/ai-edit/index.js |
| `<ui-ai-effort-slider>` | UIAiEffortSlider | ai | ✅ | ✅ | ✅ | 86 | global/ai-effort-slider/index.js |
| `<ui-ai-error>` | UIAiError | ai | ✅ | ✅ | ✅ | 160 | global/ai-error/index.js |
| `<ui-ai-export>` | UIAiExport | ai | ✅ | ✅ | ✅ | 188 | global/ai-export/index.js |
| `<ui-ai-feedback>` | UIAiFeedback | ai | ✅ | ✅ | ✅ | 103 | global/ai-feedback/index.js |
| `<ui-ai-identity>` | UIAiIdentity | ai | ✅ | ✅ | ✅ | 114 | global/ai-identity/index.js |
| `<ui-ai-inquire>` | UIAiInquire | ai | ✅ | ✅ | ✅ | 138 | global/ai-inquire/index.js |
| `<ui-ai-memory>` | UIAiMemory | ai | ✅ | ✅ | ✅ | 631 | global/ai-memory/index.js |
| `<ui-ai-message>` | UIAiMessage | ai | ✅ | ✅ | ✅ | 160 | global/ai-message/index.js |
| `<ui-ai-message-actions>` | UIAiMessageActions | ai | ✅ | ✅ | ✅ | 221 | global/ai-message-actions/index.js |
| `<ui-ai-model-select>` | UIAiModelSelect | ai | ✅ | ✅ | ✅ | 53 | global/ai-model-select/index.js |
| `<ui-ai-new-messages>` | UIAiNewMessages | ai | — | ✅ | ✅ | 87 | global/ai-new-messages/index.js |
| `<ui-ai-plan>` | UIAiPlan | ai | ✅ | ✅ | ✅ | 285 | global/ai-plan/index.js |
| `<ui-ai-prompt>` | UIAiPrompt | ai | ✅ | ✅ | ✅ | 1498 | global/ai-prompt/index.js |
| `<ui-ai-reasoning>` | UIAiReasoning | ai | ✅ | ✅ | ✅ | 265 | global/ai-reasoning/index.js |
| `<ui-ai-scroll-bottom>` | UIAiScrollBottom | ai | ✅ | ✅ | ✅ | 130 | global/ai-scroll-bottom/index.js |
| `<ui-ai-search>` | UIAiSearch | ai | ✅ | ✅ | ✅ | 101 | global/ai-search/index.js |
| `<ui-ai-session-entry>` | UIAiSessionEntry | ai | ✅ | ✅ | — | 193 | global/ai-session-history/entry.js |
| `<ui-ai-session-history>` | UIAiSessionHistory | ai | ✅ | ✅ | ✅ | 166 | global/ai-session-history/index.js |
| `<ui-ai-session-item>` | UIAiSessionItem | ai | ✅ | ✅ | ✅ | 789 | global/ai-session-list/index.js |
| `<ui-ai-session-list>` | UIAiSessionList | ai | ✅ | ✅ | ✅ | 789 | global/ai-session-list/index.js |
| `<ui-ai-settings>` | UIAiSettings | ai | ✅ | ✅ | ✅ | 149 | global/ai-settings/index.js |
| `<ui-ai-sources>` | UIAiSources | ai | ✅ | ✅ | ✅ | 126 | global/ai-sources/index.js |
| `<ui-ai-suggestions>` | UIAiSuggestions | ai | ✅ | ✅ | ✅ | 145 | global/ai-suggestions/index.js |
| `<ui-ai-task>` | UIAiTask | ai | ✅ | ✅ | ✅ | 469 | global/ai-task/index.js |
| `<ui-ai-tool-call>` | UIAiToolCall | ai | ✅ | ✅ | ✅ | 194 | global/ai-tool-call/index.js |
| `<ui-ai-typing>` | UIAiTyping | ai | ✅ | ✅ | ✅ | 54 | global/ai-typing/index.js |
| `<ui-ai-usage>` | UIAiUsage | ai | ✅ | ✅ | ✅ | 156 | global/ai-usage/index.js |
| `<ui-ai-worker>` | UIAiWorker | ai | ✅ | ✅ | ✅ | 1485 | global/ai-worker/index.js |
| `<ui-ai-worker-list>` | UIAiWorkerList | ai | ✅ | ✅ | ✅ | 97 | global/ai-worker-list/index.js |
| `<ui-alert>` | UIAlert | feedback | ✅ | ✅ | ✅ | 225 | global/alert/index.js |
| `<ui-alert-dialog>` | UIAlertDialog | overlays | ✅ | ✅ | ✅ | 162 | global/alert-dialog/index.js |
| `<ui-animated-number>` | UIAnimatedNumber | data | ✅ | ✅ | ✅ | 114 | global/animated-number/index.js |
| `<ui-app-bar>` | UIAppBar | shell | ✅ | ✅ | ✅ | 485 | global/app-bar/index.js |
| `<ui-app-layout>` | UIAppLayout | shell | ✅ | ✅ | ✅ | 269 | global/app-layout/index.js |
| `<ui-area-chart>` | UIAreaChart | charts | — | ✅ | ✅ | 70 | global/area-chart/index.js |
| `<ui-arrow-button>` | UIArrowButton | actions | ✅ | ✅ | ✅ | 216 | global/arrow-button/index.js |
| `<ui-aspect-ratio>` | UIAspectRatio | layout | — | ✅ | ✅ | 71 | global/aspect-ratio/index.js |
| `<ui-attachment>` | UIAttachment | files | ✅ | ✅ | ✅ | 247 | global/attachment/index.js |
| `<ui-audio-player>` | UIAudioPlayer | media | ✅ | ✅ | ✅ | 428 | global/audio-player/index.js |
| `<ui-avatar>` | UIAvatar | data | ✅ | ✅ | ✅ | 524 | global/avatar/index.js |
| `<ui-avatar-group>` | UIAvatarGroup | data | ✅ | ✅ | ✅ | 180 | global/avatar-group/index.js |
| `<ui-backdrop>` | UIBackdrop | overlays | ✅ | ✅ | ✅ | 277 | global/backdrop/index.js |
| `<ui-badge>` | UIBadge | feedback | ✅ | ✅ | ✅ | 130 | global/badge/index.js |
| `<ui-bar-chart>` | UIBarChart | charts | ✅ | ✅ | ✅ | 842 | global/bar-chart/index.js |
| `<ui-bar-list>` | UIBarList | data | ✅ | ✅ | ✅ | 147 | global/bar-list/index.js |
| `<ui-block-ui>` | UIBlockUi | overlays | ✅ | ✅ | ✅ | 264 | global/block-ui/index.js |
| `<ui-breadcrumbs>` | UIBreadcrumbs | shell | ✅ | ✅ | ✅ | 558 | global/breadcrumbs/index.js |
| `<ui-bubble-chart>` | UIBubbleChart | charts | ✅ | ✅ | ✅ | 70 | global/bubble-chart/index.js |
| `<ui-bullet-chart>` | UIBulletChart | charts | — | ✅ | ✅ | 395 | global/bullet-chart/index.js |
| `<ui-button>` | UIButton | actions | ✅ | ✅ | ✅ | 671 | global/button/index.js |
| `<ui-button-group>` | UIButtonGroup | actions | ✅ | ✅ | ✅ | 398 | global/button-group/index.js |
| `<ui-calendar>` | UICalendar | forms | ✅ | ✅ | ✅ | 369 | global/calendar/index.js |
| `<ui-card>` | UICard | layout | ✅ | ✅ | ✅ | 168 | global/card/index.js |
| `<ui-carousel>` | UICarousel | media | ✅ | ✅ | ✅ | 753 | global/carousel/index.js |
| `<ui-carousel-slide>` | UICarouselSlide | media | — | ✅ | ✅ | 92 | global/carousel-slide/index.js |
| `<ui-cart>` | UICart | shop | ✅ | ✅ | ✅ | 151 | global/cart/index.js |
| `<ui-cart-item>` | UICartItem | shop | ✅ | ✅ | ✅ | 110 | global/cart-item/index.js |
| `<ui-cascade-select>` | UICascadeSelect | forms | ✅ | ✅ | ✅ | 81 | global/cascade-select/index.js |
| `<ui-changelog>` | UIChangelog | data | ✅ | ✅ | ✅ | 87 | global/changelog/index.js |
| `<ui-changelog-group>` | UIChangelogGroup | data | ✅ | ✅ | ✅ | 71 | global/changelog-group/index.js |
| `<ui-changelog-release>` | UIChangelogRelease | data | ✅ | ✅ | ✅ | 393 | global/changelog-release/index.js |
| `<ui-check-button>` | UICheckButton | actions | ✅ | ✅ | ✅ | 114 | global/check-button/index.js |
| `<ui-checkbox>` | UICheckbox | forms | ✅ | ✅ | ✅ | 619 | global/checkbox/index.js |
| `<ui-checkout-summary>` | UICheckoutSummary | shop | — | ✅ | ✅ | 88 | global/checkout-summary/index.js |
| `<ui-chip>` | UIChip | data | ✅ | ✅ | ✅ | 315 | global/chip/index.js |
| `<ui-choice-poll>` | UIChoicePoll | data | — | ✅ | ✅ | 60 | global/choice-poll/index.js |
| `<ui-close-button>` | UICloseButton | actions | ✅ | ✅ | ✅ | 145 | global/close-button/index.js |
| `<ui-code-block>` | UICodeBlock | data | ✅ | ✅ | ✅ | 1514 | global/code-block/index.js |
| `<ui-code-line>` | UICodeLine | data | ✅ | ✅ | — | 144 | global/code-block/line.js |
| `<ui-code-note>` | UICodeNote | data | ✅ | ✅ | — | 49 | global/code-block/note.js |
| `<ui-collapsible>` | UICollapsible | layout | ✅ | ✅ | ✅ | 154 | global/collapsible/index.js |
| `<ui-collection>` | UICollection | data | ✅ | ✅ | ✅ | 2141 | global/collection/index.js |
| `<ui-color-picker>` | UIColorPicker | forms | ✅ | ✅ | ✅ | 733 | global/color-picker/index.js |
| `<ui-combo-chart>` | UIComboChart | charts | ✅ | ✅ | ✅ | 371 | global/combo-chart/index.js |
| `<ui-combobox>` | UICombobox | forms | ✅ | ✅ | ✅ | 104 | global/combobox/index.js |
| `<ui-command-item>` | UICommandItem | overlays | ✅ | ✅ | ✅ | 372 | global/command-item/index.js |
| `<ui-command-palette>` | UICommandPalette | overlays | ✅ | ✅ | ✅ | 766 | global/command-palette/index.js |
| `<ui-comment>` | UIComment | feedback | ✅ | ✅ | ✅ | 399 | global/comment/index.js |
| `<ui-comment-composer>` | UICommentComposer | feedback | ✅ | ✅ | ✅ | 169 | global/comment-composer/index.js |
| `<ui-comment-section>` | UICommentSection | feedback | ✅ | ✅ | ✅ | 523 | global/comment-section/index.js |
| `<ui-compare>` | UICompare | media | ✅ | ✅ | ✅ | 347 | global/compare/index.js |
| `<ui-comparison-row>` | UIComparisonRow | data | ✅ | ✅ | ✅ | 428 | global/comparison-table/index.js |
| `<ui-comparison-table>` | UIComparisonTable | data | ✅ | ✅ | ✅ | 428 | global/comparison-table/index.js |
| `<ui-confirm-popup>` | UIConfirmPopup | overlays | ✅ | ✅ | ✅ | 209 | global/confirm-popup/index.js |
| `<ui-content-gate>` | UIContentGate | media | ✅ | ✅ | ✅ | 243 | global/content-gate/index.js |
| `<ui-context-menu>` | UIContextMenu | overlays | ✅ | ✅ | ✅ | 399 | global/context-menu/index.js |
| `<ui-control-center>` | UIControlCenter | overlays | ✅ | ✅ | ✅ | 814 | global/control-center/index.js |
| `<ui-control-center-row>` | ControlCenterRow | overlays | ✅ | ✅ | ✅ | 147 | global/control-center-row/index.js |
| `<ui-control-center-tile>` | ControlCenterTile | overlays | — | ✅ | ✅ | 199 | global/control-center-tile/index.js |
| `<ui-copy-button>` | UICopyButton | actions | ✅ | ✅ | ✅ | 366 | global/copy-button/index.js |
| `<ui-credit>` | UICredit | data | ✅ | ✅ | ✅ | 215 | global/credit/index.js |
| `<ui-cursor-follower>` | UICursorFollower | layout | ✅ | ✅ | ✅ | 383 | global/cursor-follower/index.js |
| `<ui-cycle-button>` | UICycleButton | actions | ✅ | ✅ | ✅ | 211 | global/cycle-button/index.js |
| `<ui-dashboard>` | UIDashboard | layout | ✅ | ✅ | ✅ | 1043 | global/dashboard/index.js |
| `<ui-dashboard-columns>` | UIDashboardColumns | layout | ✅ | ✅ | ✅ | 1043 | global/dashboard/index.js |
| `<ui-date-input>` | UIDateInput | forms | ✅ | ✅ | ✅ | 97 | global/date-input/index.js |
| `<ui-detail-list>` | UIDetailList | data | ✅ | ✅ | ✅ | 166 | global/detail-list/index.js |
| `<ui-dialog-actions>` | UIDialogActions | overlays | ✅ | ✅ | ✅ | 214 | global/dialog-actions/index.js |
| `<ui-disclosure-arrow>` | UIDisclosureArrow | actions | ✅ | ✅ | ✅ | 72 | global/disclosure-arrow/index.js |
| `<ui-divider>` | UIDivider | layout | ✅ | ✅ | ✅ | 87 | global/divider/index.js |
| `<ui-dock>` | UIDock | shell | ✅ | ✅ | ✅ | 356 | global/dock/index.js |
| `<ui-dock-icon-button>` | DockIconButton | shell | ✅ | ✅ | ✅ | 51 | global/dock-icon-button/index.js |
| `<ui-drawer>` | UIDrawer | overlays | ✅ | ✅ | ✅ | 1930 | global/drawer/index.js |
| `<ui-empty-state>` | UIEmptyState | feedback | ✅ | ✅ | ✅ | 114 | global/empty-state/index.js |
| `<ui-episode-section>` | UIEpisodeSection | library | ✅ | ✅ | ✅ | 246 | global/episode-section/index.js |
| `<ui-event-calendar>` | UIEventCalendar | data | — | ✅ | ✅ | 50 | global/event-calendar/index.js |
| `<ui-expandable-card>` | UIExpandableCard | overlays | ✅ | ✅ | ✅ | 266 | global/expandable-card/index.js |
| `<ui-feature-carousel>` | UIFeatureCarousel | media | — | ✅ | ✅ | 67 | global/feature-carousel/index.js |
| `<ui-feature-poll>` | UIFeaturePoll | data | — | ✅ | ✅ | 62 | global/feature-poll/index.js |
| `<ui-feature-voting>` | UIFeatureVoting | data | — | ✅ | ✅ | 52 | global/feature-voting/index.js |
| `<ui-field>` | UIField | forms | ✅ | ✅ | ✅ | 352 | global/field/index.js |
| `<ui-field-group>` | UIFieldGroup | forms | — | ✅ | ✅ | 68 | global/field-group/index.js |
| `<ui-fieldset>` | UIFieldset | forms | ✅ | ✅ | ✅ | 174 | global/fieldset/index.js |
| `<ui-file-edits>` | UIFileEdits | ai | ✅ | ✅ | ✅ | 407 | global/file-edits/index.js |
| `<ui-file-upload>` | UIFileUpload | files | ✅ | ✅ | ✅ | 339 | global/file-upload/index.js |
| `<ui-file-upload-item>` | UIFileUploadItem | files | ✅ | ✅ | ✅ | 215 | global/file-upload-item/index.js |
| `<ui-filter-bar>` | UIFilterBar | forms | ✅ | ✅ | ✅ | 242 | global/filter-bar/index.js |
| `<ui-filter-bar-item>` | UIFilterBarItem | forms | ✅ | ✅ | ✅ | 445 | global/filter-bar-item/index.js |
| `<ui-filter-grid>` | UIFilterGrid | forms | — | ✅ | ✅ | 113 | global/filter-grid/index.js |
| `<ui-filter-toggle-bar>` | UIFilterToggleBar | forms | — | ✅ | ✅ | 109 | global/filter-toggle-bar/index.js |
| `<ui-floating-button>` | UIFloatingButton | actions | ✅ | ✅ | ✅ | 128 | global/floating-button/index.js |
| `<ui-floating-panel>` | UIFloatingPanel | overlays | ✅ | ✅ | ✅ | 108 | global/floating-panel/index.js |
| `<ui-footer>` | UIFooter | shell | ✅ | ✅ | ✅ | 99 | global/footer/index.js |
| `<ui-funnel-chart>` | UIFunnelChart | charts | — | ✅ | ✅ | 305 | global/funnel-chart/index.js |
| `<ui-gallery>` | UIGallery | media | ✅ | ✅ | ✅ | 531 | global/gallery/index.js |
| `<ui-gallery-thumb>` | UIGalleryThumb | media | ✅ | ✅ | ✅ | 133 | global/gallery-thumb/index.js |
| `<ui-gantt-chart>` | UIGanttChart | charts | ✅ | ✅ | ✅ | 721 | global/gantt-chart/index.js |
| `<ui-gauge>` | UIGauge | charts | ✅ | ✅ | ✅ | 253 | global/gauge/index.js |
| `<ui-grid>` | UIGrid | layout | ✅ | ✅ | ✅ | 93 | global/grid/index.js |
| `<ui-heading-row>` | UIHeadingRow | layout | ✅ | ✅ | ✅ | 123 | global/heading-row/index.js |
| `<ui-heart-button>` | UIHeartButton | actions | ✅ | ✅ | ✅ | 83 | global/heart-button/index.js |
| `<ui-heatmap>` | UIHeatmap | data | ✅ | ✅ | ✅ | 892 | global/heatmap/index.js |
| `<ui-hero-album>` | UIHeroAlbum | library | — | ✅ | ✅ | 90 | global/hero-album/index.js |
| `<ui-hero-book>` | UIHeroBook | library | — | ✅ | ✅ | 88 | global/hero-book/index.js |
| `<ui-hero-episode>` | UIHeroEpisode | library | — | ✅ | ✅ | 78 | global/hero-episode/index.js |
| `<ui-hero-game>` | UIHeroGame | library | — | ✅ | ✅ | 95 | global/hero-game/index.js |
| `<ui-hero-movie>` | UIHeroMovie | library | — | ✅ | ✅ | 94 | global/hero-movie/index.js |
| `<ui-hero-profile>` | UIHeroProfile | library | — | ✅ | ✅ | 84 | global/hero-profile/index.js |
| `<ui-hero-section>` | UIHeroSection | library | ✅ | ✅ | ✅ | 390 | global/hero-section/index.js |
| `<ui-hero-show>` | UIHeroShow | library | — | ✅ | ✅ | 88 | global/hero-show/index.js |
| `<ui-hourglass>` | UIHourglass | feedback | ✅ | ✅ | ✅ | 83 | global/hourglass/index.js |
| `<ui-hover-card>` | UIHoverCard | overlays | ✅ | ✅ | ✅ | 255 | global/hover-card/index.js |
| `<ui-hover-video-player>` | UIHoverVideoPlayer | media | — | ✅ | ✅ | 53 | global/hover-video-player/index.js |
| `<ui-icon>` | UIIcon | typography | ✅ | ✅ | ✅ | 682 | global/icon/index.js |
| `<ui-icon-button>` | IconButtonBase → UIIconButton | actions | ✅ | ✅ | ✅ | 296 | global/icon-button/index.js |
| `<ui-icon-menu>` | UIIconMenu | overlays | ✅ | ✅ | ✅ | 69 | global/icon-menu/index.js |
| `<ui-icon-tag>` | UIIconTag | feedback | ✅ | ✅ | ✅ | 211 | global/icon-tag/index.js |
| `<ui-image>` | UIImage | media | ✅ | ✅ | ✅ | 158 | global/image/index.js |
| `<ui-image-cell>` | UIImageCell | media | — | ✅ | ✅ | 83 | global/image-cell/index.js |
| `<ui-image-list>` | UIImageList | media | — | ✅ | ✅ | 102 | global/image-list/index.js |
| `<ui-inline-text>` | UIInlineText | typography | ✅ | ✅ | ✅ | 80 | global/inline-text/index.js |
| `<ui-inplace>` | UIInplace | forms | ✅ | ✅ | ✅ | 491 | global/inplace/index.js |
| `<ui-input>` | UIInput | forms | ✅ | ✅ | ✅ | 646 | global/input/index.js |
| `<ui-input-addon>` | UIInputAddon | forms | ✅ | ✅ | ✅ | 167 | global/input-addon/index.js |
| `<ui-input-group>` | UIInputGroup | forms | ✅ | ✅ | ✅ | 114 | global/input-group/index.js |
| `<ui-input-mask>` | UIInputMask | forms | ✅ | ✅ | ✅ | 344 | global/input-mask/index.js |
| `<ui-invert-arrow>` | UIInvertArrow | actions | ✅ | ✅ | ✅ | 60 | global/invert-arrow/index.js |
| `<ui-item>` | UIItem | layout | ✅ | ✅ | ✅ | 904 | global/item/index.js |
| `<ui-json-inspector>` | UIJsonInspector | data | ✅ | ✅ | ✅ | 447 | global/json-inspector/index.js |
| `<ui-json-row>` | UIJsonRow | data | — | ✅ | ✅ | 158 | global/json-row/index.js |
| `<ui-keyboard>` | UIKeyboard | typography | ✅ | ✅ | ✅ | 118 | global/keyboard/index.js |
| `<ui-knob>` | UIKnob | forms | ✅ | ✅ | ✅ | 571 | global/knob/index.js |
| `<ui-label>` | UILabel | forms | — | ✅ | ✅ | 69 | global/label/index.js |
| `<ui-launcher>` | UILauncher | overlays | ✅ | ✅ | ✅ | 246 | global/launcher/index.js |
| `<ui-launcher-row>` | UILauncherRow | overlays | — | ✅ | ✅ | 210 | global/launcher-row/index.js |
| `<ui-launcher-tile>` | UILauncherTile | overlays | — | ✅ | ✅ | 246 | global/launcher-tile/index.js |
| `<ui-legend>` | UILegend | data | ✅ | ✅ | ✅ | 308 | global/legend/index.js |
| `<ui-line-chart>` | UILineChart | charts | — | ✅ | ✅ | 714 | global/line-chart/index.js |
| `<ui-list>` | UIList | data | ✅ | ✅ | ✅ | 111 | global/list/index.js |
| `<ui-list-item>` | UIListItem | data | ✅ | ✅ | ✅ | 156 | global/list-item/index.js |
| `<ui-listbox>` | UIListbox | forms | ✅ | ✅ | ✅ | 178 | global/listbox/index.js |
| `<ui-loading-bar>` | UILoadingBar | feedback | ✅ | ✅ | ✅ | 83 | global/loading-bar/index.js |
| `<ui-loading-carousel>` | UILoadingCarousel | media | — | ✅ | ✅ | 66 | global/loading-carousel/index.js |
| `<ui-loading-screen>` | UILoadingScreen | overlays | ✅ | ✅ | ✅ | 119 | global/loading-screen/index.js |
| `<ui-lock-ui>` | UILockUi | overlays | ✅ | ✅ | ✅ | 264 | global/block-ui/index.js |
| `<ui-login>` | UILogin | forms | ✅ | ✅ | ✅ | 115 | global/login/index.js |
| `<ui-map>` | UIMap | maps | ✅ | ✅ | ✅ | 1657 | global/map/index.js |
| `<ui-map-google>` | UIMapGoogle | maps | ✅ | ✅ | ✅ | 1509 | global/map-google/index.js |
| `<ui-map-leaflet>` | UIMapLeaflet | maps | ✅ | ✅ | ✅ | 946 | global/map-leaflet/index.js |
| `<ui-map-openlayers>` | UIMapOpenLayers | maps | ✅ | ✅ | ✅ | 868 | global/map-openlayers/index.js |
| `<ui-map-opensky>` | UIMapOpensky | maps | — | ✅ | ✅ | 426 | global/map-opensky/index.js |
| `<ui-map-openstreetmap>` | UIMapOpenStreetMap | maps | ✅ | ✅ | ✅ | 282 | global/map-openstreetmap/index.js |
| `<ui-masonry>` | UIMasonry | layout | ✅ | ✅ | ✅ | 254 | global/masonry/index.js |
| `<ui-maximize-button>` | UIMaximizeButton | actions | ✅ | ✅ | ✅ | 124 | global/maximize-button/index.js |
| `<ui-media-lightbox>` | UIMediaLightbox | media | ✅ | ✅ | ✅ | 363 | global/media-lightbox/index.js |
| `<ui-media-row>` | UIMediaRow | library | ✅ | ✅ | ✅ | 170 | global/media-row/index.js |
| `<ui-media-shelf>` | UIMediaShelf | library | ✅ | ✅ | ✅ | 356 | global/media-shelf/index.js |
| `<ui-media-stage>` | UIMediaStage | media | ✅ | ✅ | ✅ | 545 | global/media-stage/index.js |
| `<ui-media-toolbar>` | UIMediaToolbar | media | ✅ | ✅ | ✅ | 121 | global/media-toolbar/index.js |
| `<ui-mega-menu>` | UIMegaMenu | overlays | — | ✅ | ✅ | 109 | global/mega-menu/index.js |
| `<ui-mekko-chart>` | UIMekkoChart | charts | — | ✅ | ✅ | 367 | global/mekko-chart/index.js |
| `<ui-menu>` | UIMenu | overlays | ✅ | ✅ | ✅ | 1186 | global/menu/index.js |
| `<ui-menu-item>` | UIMenuItem | overlays | ✅ | ✅ | ✅ | 794 | global/menu-item/index.js |
| `<ui-menu-pane>` | UIMenuPane | — | ✅ | ✅ | — | 57 | global/menu/menu-pane.js |
| `<ui-menubar>` | UIMenubar | overlays | ✅ | ✅ | ✅ | 604 | global/menubar/index.js |
| `<ui-menubar-pane>` | UIMenubarPane | overlays | ✅ | ✅ | ✅ | 97 | global/menubar/menubar-pane.js |
| `<ui-message>` | UIMessage | feedback | — | ✅ | ✅ | 174 | global/message/index.js |
| `<ui-message-scroller>` | UIMessageScroller | feedback | ✅ | ✅ | ✅ | 96 | global/message-scroller/index.js |
| `<ui-meta-list>` | UIMetaList | data | ✅ | ✅ | ✅ | 119 | global/meta-list/index.js |
| `<ui-meter-group>` | UIMeterGroup | data | ✅ | ✅ | ✅ | 501 | global/meter-group/index.js |
| `<ui-metric>` | UIMetric | data | ✅ | ✅ | ✅ | 286 | global/metric/index.js |
| `<ui-metric-delta>` | UIMetricDelta | data | — | ✅ | ✅ | 98 | global/metric-delta/index.js |
| `<ui-metro>` | UIMetro | shell | ✅ | ✅ | ✅ | 3920 | global/metro/index.js |
| `<ui-metro-tile>` | UIMetroTile | shell | ✅ | ✅ | ✅ | 1895 | global/metro-tile/index.js |
| `<ui-mini-calendar>` | UIMiniCalendar | data | — | ✅ | ✅ | 50 | global/mini-calendar/index.js |
| `<ui-modal>` | UIModal | overlays | ✅ | ✅ | ✅ | 841 | global/modal/index.js |
| `<ui-morph-drawer>` | UIMorphDrawer | overlays | ✅ | ✅ | ✅ | 151 | global/morph-drawer/index.js |
| `<ui-multi-select>` | UIMultiSelect | forms | ✅ | ✅ | ✅ | 323 | global/multi-select/index.js |
| `<ui-nav-group>` | UINavGroup | shell | ✅ | ✅ | ✅ | 233 | global/nav-group/index.js |
| `<ui-nav-link>` | UINavLink | shell | ✅ | ✅ | ✅ | 211 | global/nav-link/index.js |
| `<ui-nav-pane>` | UINavPane | shell | ✅ | ✅ | ✅ | 204 | global/nav-pane/index.js |
| `<ui-nav-rail>` | UINavRail | shell | ✅ | ✅ | ✅ | 480 | global/nav-rail/index.js |
| `<ui-nav-section>` | UINavSection | overlays | ✅ | ✅ | ✅ | 1043 | global/nav-section/index.js |
| `<ui-nav-trigger>` | UINavTrigger | shell | ✅ | ✅ | ✅ | 262 | global/nav-trigger/index.js |
| `<ui-network-chart>` | UINetworkChart | data | ✅ | ✅ | ✅ | 1163 | global/network-chart/index.js |
| `<ui-network-inspector>` | UINetworkInspector | data | ✅ | ✅ | ✅ | 800 | global/network-chart/inspector.js |
| `<ui-network-popover>` | UINetworkPopover | — | ✅ | ✅ | ✅ | 209 | global/network-chart/popover.js |
| `<ui-notification>` | UINotification | overlays | ✅ | ✅ | ✅ | 272 | global/notification/index.js |
| `<ui-notification-center-item>` | NotificationCenterItem | overlays | ✅ | ✅ | ✅ | 206 | global/notification-center-item/index.js |
| `<ui-notification-item>` | NotificationItem | overlays | — | ✅ | ✅ | 162 | global/notification-item/index.js |
| `<ui-notification-panel>` | UINotificationPanel | overlays | ✅ | ✅ | ✅ | 323 | global/notification-panel/index.js |
| `<ui-number-stepper>` | UINumberStepper | forms | ✅ | ✅ | ✅ | 509 | global/number-stepper/index.js |
| `<ui-order-item>` | UIOrderItem | data | ✅ | ✅ | ✅ | 353 | global/order-list/index.js |
| `<ui-order-list>` | UIOrderList | data | ✅ | ✅ | ✅ | 353 | global/order-list/index.js |
| `<ui-org-chart>` | UIOrgChart | data | ✅ | ✅ | ✅ | 3442 | global/org-chart/index.js |
| `<ui-org-node>` | UIOrgNode | data | ✅ | ✅ | ✅ | 3442 | global/org-chart/index.js |
| `<ui-outline-scroller>` | UIOutlineScroller | layout | ✅ | ✅ | ✅ | 1060 | global/outline-scroller/index.js |
| `<ui-overlay-badge>` | UIOverlayBadge | feedback | ✅ | ✅ | ✅ | 127 | global/overlay-badge/index.js |
| `<ui-page-slide>` | UIPageSlide | overlays | ✅ | ✅ | ✅ | 76 | global/page-slide/index.js |
| `<ui-pagination>` | UIPagination | actions | ✅ | ✅ | ✅ | 259 | global/pagination/index.js |
| `<ui-panel>` | UIPanel | layout | ✅ | ✅ | ✅ | 716 | global/panel/index.js |
| `<ui-parallax>` | UIParallax | layout | ✅ | ✅ | ✅ | 71 | global/parallax/index.js |
| `<ui-password>` | UIPassword | forms | ✅ | ✅ | ✅ | 378 | global/password/index.js |
| `<ui-pick-item>` | UIPickItem | data | ✅ | ✅ | ✅ | 1273 | global/pick-list/index.js |
| `<ui-pick-list>` | UIPickList | data | ✅ | ✅ | ✅ | 1273 | global/pick-list/index.js |
| `<ui-pie-chart>` | UIPieChart | charts | ✅ | ✅ | ✅ | 566 | global/pie-chart/index.js |
| `<ui-pin-input>` | UIPinInput | forms | ✅ | ✅ | ✅ | 393 | global/pin-input/index.js |
| `<ui-pixel-text>` | UIPixelText | art | ✅ | ✅ | ✅ | 705 | global/pixel-text/index.js |
| `<ui-plus-minus>` | UIPlusMinus | actions | ✅ | ✅ | ✅ | 69 | global/plus-minus/index.js |
| `<ui-poll>` | UIPoll | forms | — | ✅ | ✅ | 183 | global/poll/index.js |
| `<ui-poll-option>` | UIPollOption | forms | ✅ | ✅ | ✅ | 105 | global/poll-option/index.js |
| `<ui-poll-widget>` | UIPollWidget | data | — | ✅ | ✅ | 60 | global/poll-widget/index.js |
| `<ui-popover>` | UIPopover | overlays | ✅ | ✅ | ✅ | 437 | global/popover/index.js |
| `<ui-post>` | UIPost | layout | ✅ | ✅ | ✅ | 469 | global/post/index.js |
| `<ui-poster>` | UIPoster | library | ✅ | ✅ | ✅ | 218 | global/poster/index.js |
| `<ui-price>` | UIPrice | shop | ✅ | ✅ | ✅ | 128 | global/price/index.js |
| `<ui-price-plan>` | UIPricePlan | shop | ✅ | ✅ | ✅ | 238 | global/price-plan/index.js |
| `<ui-product-card>` | UIProductCard | shop | ✅ | ✅ | ✅ | 297 | global/product-card/index.js |
| `<ui-product-detail>` | UIProductDetail | shop | ✅ | ✅ | ✅ | 301 | global/product-detail/index.js |
| `<ui-product-gallery>` | UIProductGallery | media | ✅ | ✅ | ✅ | 85 | global/product-gallery/index.js |
| `<ui-profile-card>` | UIProfileCard | layout | ✅ | ✅ | ✅ | 623 | global/profile-card/index.js |
| `<ui-progress>` | UIProgress → UIProgressBar | feedback | ✅ | ✅ | ✅ | 355 | global/progress/index.js |
| `<ui-progress-bar>` | UIProgressBar | feedback | ✅ | ✅ | ✅ | 355 | global/progress/index.js |
| `<ui-progress-glow>` | UIProgressGlow | feedback | ✅ | ✅ | ✅ | 125 | global/progress-glow/index.js |
| `<ui-progress-loader>` | UIProgressLoader | feedback | ✅ | ✅ | ✅ | 291 | global/progress-loader/index.js |
| `<ui-progress-ring>` | UIProgressRing | feedback | ✅ | ✅ | ✅ | 429 | global/progress-ring/index.js |
| `<ui-project-banner>` | UIProjectBanner | library | ✅ | ✅ | ✅ | 234 | global/project-banner/index.js |
| `<ui-pulldown>` | UIPullDown | overlays | ✅ | ✅ | ✅ | 199 | global/pulldown/index.js |
| `<ui-questionnaire>` | UIQuestionnaire | forms | ✅ | ✅ | ✅ | 988 | global/questionnaire/index.js |
| `<ui-quote>` | UIQuote | typography | ✅ | ✅ | ✅ | 137 | global/quote/index.js |
| `<ui-radar-chart>` | UIRadarChart | charts | ✅ | ✅ | ✅ | 358 | global/radar-chart/index.js |
| `<ui-radio-group>` | UIRadioGroup | forms | ✅ | ✅ | ✅ | 402 | global/radio-group/index.js |
| `<ui-radio-option>` | UIRadioOption | forms | ✅ | ✅ | ✅ | 85 | global/radio-option/index.js |
| `<ui-range-calendar>` | UIRangeCalendar | data | — | ✅ | ✅ | 52 | global/range-calendar/index.js |
| `<ui-rating>` | UIRating | shop | ✅ | ✅ | ✅ | 302 | global/rating/index.js |
| `<ui-region-bar>` | UIRegionBar | layout | ✅ | ✅ | ✅ | 95 | global/region-bar/index.js |
| `<ui-result-card>` | UIResultCard | data | ✅ | ✅ | ✅ | 108 | global/result-card/index.js |
| `<ui-result-row>` | UIResultRow | data | ✅ | ✅ | ✅ | 122 | global/result-row/index.js |
| `<ui-result-rows>` | UIResultRows | data | ✅ | ✅ | ✅ | 105 | global/result-rows/index.js |
| `<ui-review-section>` | UIReviewSection | library | ✅ | ✅ | ✅ | 279 | global/review-section/index.js |
| `<ui-route-outlet>` | UIRouteOutlet | shell | ✅ | ✅ | ✅ | 131 | global/route-outlet/index.js |
| `<ui-sankey-chart>` | UISankeyChart | charts | ✅ | ✅ | ✅ | 659 | global/sankey-chart/index.js |
| `<ui-scatter-chart>` | UIScatterChart | charts | ✅ | ✅ | ✅ | 823 | global/scatter-chart/index.js |
| `<ui-schedule-board>` | UIScheduleBoard | boards | ✅ | ✅ | ✅ | 2330 | global/schedule-board/index.js |
| `<ui-schedule-lane>` | UIScheduleLane | boards | ✅ | ✅ | ✅ | 133 | global/schedule-lane/index.js |
| `<ui-schedule-route>` | UIScheduleRoute | boards | ✅ | ✅ | ✅ | 266 | global/schedule-route/index.js |
| `<ui-scheduler-event>` | UISchedulerEvent | boards | — | ✅ | ✅ | 223 | global/scheduler-event/index.js |
| `<ui-scroll-area>` | UIScrollArea | layout | ✅ | ✅ | ✅ | 2079 | global/scroll-area/index.js |
| `<ui-scroll-indicator>` | UIScrollIndicator | actions | ✅ | ✅ | ✅ | 254 | global/scroll-indicator/index.js |
| `<ui-scroll-to>` | UIScrollTo | actions | ✅ | ✅ | ✅ | 1375 | global/scroll-to/index.js |
| `<ui-scroll-to-adaptive>` | UIScrollToAdaptive → UIScrollTo | actions | ✅ | ✅ | ✅ | 1375 | global/scroll-to/index.js |
| `<ui-scroll-to-bottom>` | UIScrollToBottom → UIScrollTo | actions | ✅ | ✅ | ✅ | 1375 | global/scroll-to/index.js |
| `<ui-scroll-to-left>` | UIScrollToLeft → UIScrollTo | actions | ✅ | ✅ | ✅ | 1375 | global/scroll-to/index.js |
| `<ui-scroll-to-padding>` | UIScrollToPadding → UIScrollTo | actions | ✅ | ✅ | ✅ | 1375 | global/scroll-to/index.js |
| `<ui-scroll-to-right>` | UIScrollToRight → UIScrollTo | actions | ✅ | ✅ | ✅ | 1375 | global/scroll-to/index.js |
| `<ui-scroll-to-top>` | UIScrollToTop → UIScrollTo | actions | ✅ | ✅ | ✅ | 1375 | global/scroll-to/index.js |
| `<ui-search-input>` | UISearchInput | forms | ✅ | ✅ | ✅ | 366 | global/search-input/index.js |
| `<ui-search-palette>` | UISearchPalette | overlays | ✅ | ✅ | ✅ | 312 | global/search-palette/index.js |
| `<ui-section>` | UISection | layout | ✅ | ✅ | ✅ | 333 | global/section/index.js |
| `<ui-section-header>` | UISectionHeader | library | ✅ | ✅ | ✅ | 110 | global/section-header/index.js |
| `<ui-segment-item>` | UISegmentItem | forms | ✅ | ✅ | ✅ | 229 | global/segment-item/index.js |
| `<ui-segment-strip>` | UISegmentStrip | data | ✅ | ✅ | ✅ | 194 | global/segment-strip/index.js |
| `<ui-select>` | UISelect | forms | ✅ | ✅ | ✅ | 77 | global/select/index.js |
| `<ui-sidebar>` | UISidebar | shell | ✅ | ✅ | ✅ | 547 | global/sidebar/index.js |
| `<ui-signup>` | UISignup | forms | ✅ | ✅ | ✅ | 226 | global/signup/index.js |
| `<ui-skeleton>` | UISkeleton | feedback | ✅ | ✅ | ✅ | 78 | global/skeleton/index.js |
| `<ui-slider>` | UISlider | forms | ✅ | ✅ | ✅ | 546 | global/slider/index.js |
| `<ui-sort-button>` | UISortButton | data | — | ✅ | ✅ | 129 | global/sort-button/index.js |
| `<ui-source-list>` | UISourceList | data | ✅ | ✅ | ✅ | 344 | global/source-list/index.js |
| `<ui-spark-track>` | UISparkTrack | charts | ✅ | ✅ | ✅ | 165 | global/spark-track/index.js |
| `<ui-sparkline>` | UISparkline | charts | ✅ | ✅ | ✅ | 238 | global/sparkline/index.js |
| `<ui-speed-dial>` | UISpeedDial | actions | ✅ | ✅ | ✅ | 679 | global/speed-dial/index.js |
| `<ui-speed-dial-action>` | UISpeedDialAction | actions | — | ✅ | ✅ | 142 | global/speed-dial-action/index.js |
| `<ui-spinner>` | UISpinner | feedback | ✅ | ✅ | ✅ | 186 | global/spinner/index.js |
| `<ui-split-button>` | UISplitButton | actions | ✅ | ✅ | ✅ | 398 | global/split-button/index.js |
| `<ui-splitter>` | UISplitter | layout | ✅ | ✅ | ✅ | 485 | global/splitter/index.js |
| `<ui-stack>` | UIStack | layout | ✅ | ✅ | ✅ | 83 | global/stack/index.js |
| `<ui-statistic-table>` | UIStatisticTable | data | ✅ | ✅ | ✅ | 352 | global/statistic-table/index.js |
| `<ui-statistic-table-row>` | UIStatisticTableRow | data | ✅ | ✅ | ✅ | 352 | global/statistic-table/index.js |
| `<ui-status-bar>` | UIStatusBar | shell | ✅ | ✅ | ✅ | 69 | global/status-bar/index.js |
| `<ui-status-cell>` | UIStatusCell | shell | ✅ | ✅ | ✅ | 133 | global/status-cell/index.js |
| `<ui-status-indicator>` | UIStatusIndicator | feedback | — | ✅ | ✅ | 89 | global/status-indicator/index.js |
| `<ui-step-slider>` | UIStepSlider | forms | ✅ | ✅ | ✅ | 439 | global/step-slider/index.js |
| `<ui-stepper>` | UIStepper | feedback | ✅ | ✅ | ✅ | 620 | global/stepper/index.js |
| `<ui-surface>` | UISurface | layout | ✅ | ✅ | ✅ | 169 | global/surface/index.js |
| `<ui-surface-edge>` | UISurfaceEdge | layout | ✅ | ✅ | ✅ | 60 | global/surface-edge/index.js |
| `<ui-svg-bands>` | UISvgBands | layout | ✅ | ✅ | ✅ | 168 | global/svg-bands/index.js |
| `<ui-swatch>` | UISwatch | shop | — | ✅ | ✅ | 109 | global/swatch/index.js |
| `<ui-swatch-group>` | UISwatchGroup | shop | ✅ | ✅ | ✅ | 166 | global/swatch-group/index.js |
| `<ui-switch>` | UISwitch | forms | ✅ | ✅ | ✅ | 39 | global/switch/index.js |
| `<ui-tab-button>` | UITabButton | shell | ✅ | ✅ | ✅ | 308 | global/tab-button/index.js |
| `<ui-table>` | UITable | data | ✅ | ✅ | ✅ | 329 | global/table/index.js |
| `<ui-table-cell>` | UITableCell | data | — | ✅ | ✅ | 88 | global/table-cell/index.js |
| `<ui-table-row>` | UITableRow | data | — | ✅ | ✅ | 103 | global/table-row/index.js |
| `<ui-tabs>` | UITabs | layout | ✅ | ✅ | ✅ | 1140 | global/tabs/index.js |
| `<ui-tag-input>` | UITagInput | forms | ✅ | ✅ | ✅ | 383 | global/tag-input/index.js |
| `<ui-task-board>` | UITaskBoard | boards | ✅ | ✅ | ✅ | 12862 | global/task-board/index.js |
| `<ui-task-card>` | UITaskCard | boards | ✅ | ✅ | ✅ | 2773 | global/task-card/index.js |
| `<ui-task-column>` | UITaskColumn | boards | ✅ | ✅ | ✅ | 2795 | global/task-column/index.js |
| `<ui-task-edit>` | UITaskEdit | boards | ✅ | ✅ | ✅ | 1878 | global/task-edit/index.js |
| `<ui-task-note-byline>` | UITaskNoteByline | — | ✅ | — | — | 62 | global/task-notes/byline.js |
| `<ui-task-notes>` | UITaskNotes | boards | ✅ | ✅ | ✅ | 341 | global/task-notes/index.js |
| `<ui-task-row>` | UITaskRow | boards | — | ✅ | ✅ | 295 | global/task-row/index.js |
| `<ui-task-scheduler>` | UITaskScheduler | boards | — | ✅ | ✅ | 207 | global/task-scheduler/index.js |
| `<ui-task-swimlane>` | UITaskSwimlane | boards | ✅ | ✅ | ✅ | 654 | global/task-swimlane/index.js |
| `<ui-terminal>` | UITerminal | data | ✅ | ✅ | ✅ | 748 | global/terminal/index.js |
| `<ui-terminal-output>` | UITerminalOutput | ai | ✅ | ✅ | ✅ | 250 | global/terminal-output/index.js |
| `<ui-ternary-state>` | UITernaryState | forms | ✅ | ✅ | ✅ | 275 | global/ternary-state/index.js |
| `<ui-text>` | UIText | typography | ✅ | ✅ | ✅ | 167 | global/text/index.js |
| `<ui-text-message>` | UITextMessage | feedback | — | ✅ | ✅ | 87 | global/text-message/index.js |
| `<ui-textarea>` | UITextarea | forms | ✅ | ✅ | ✅ | 168 | global/textarea/index.js |
| `<ui-theme-select>` | UIThemeSelect | forms | ✅ | ✅ | ✅ | 149 | global/theme-select/index.js |
| `<ui-theme-toggle>` | UIThemeToggle | forms | ✅ | ✅ | ✅ | 243 | global/theme-toggle/index.js |
| `<ui-tile-cell>` | UITileCell | layout | ✅ | ✅ | ✅ | 460 | global/tile-cell/index.js |
| `<ui-tiles>` | UITiles | layout | ✅ | ✅ | ✅ | 724 | global/tiles/index.js |
| `<ui-time-ago>` | UITimeAgo | data | ✅ | ✅ | ✅ | 155 | global/time-ago/index.js |
| `<ui-time-input>` | UITimeInput | forms | ✅ | ✅ | ✅ | 130 | global/time-input/index.js |
| `<ui-timeline>` | UITimeline | data | ✅ | ✅ | ✅ | 492 | global/timeline/index.js |
| `<ui-toast>` | UIToast | overlays | ✅ | ✅ | ✅ | 279 | global/toast/index.js |
| `<ui-toast-item>` | UIToastItem | overlays | ✅ | ✅ | ✅ | 225 | global/toast-item/index.js |
| `<ui-toggle>` | UIToggle | forms | ✅ | ✅ | ✅ | 92 | global/toggle/index.js |
| `<ui-toggle-group>` | UIToggleGroup | actions | ✅ | ✅ | ✅ | 388 | global/toggle-group/index.js |
| `<ui-toggle-option>` | UIToggleOption | forms | — | ✅ | ✅ | 91 | global/toggle-option/index.js |
| `<ui-toolbar>` | UIToolbar | forms | ✅ | ✅ | ✅ | 269 | global/toolbar/index.js |
| `<ui-toolbar-tile>` | UIToolbarTile | forms | — | ✅ | ✅ | 135 | global/toolbar-tile/index.js |
| `<ui-track-section>` | UITrackSection | library | ✅ | ✅ | ✅ | 259 | global/track-section/index.js |
| `<ui-tracker>` | UITracker | data | ✅ | ✅ | ✅ | 666 | global/tracker/index.js |
| `<ui-tree>` | UITree | data | ✅ | ✅ | ✅ | 789 | global/tree/index.js |
| `<ui-tree-node>` | UITreeNode | data | ✅ | ✅ | ✅ | 789 | global/tree/index.js |
| `<ui-tree-select>` | UITreeSelect | forms | ✅ | ✅ | ✅ | 280 | global/tree-select/index.js |
| `<ui-tree-table>` | UITreeTable | data | ✅ | ✅ | ✅ | 466 | global/tree-table/index.js |
| `<ui-tree-table-row>` | UITreeTableRow | data | ✅ | ✅ | ✅ | 466 | global/tree-table/index.js |
| `<ui-treemap>` | UITreemap | charts | ✅ | ✅ | ✅ | 756 | global/treemap/index.js |
| `<ui-tri-state-checkbox>` | UITriStateCheckbox | forms | ✅ | ✅ | ✅ | 276 | global/tri-state-checkbox/index.js |
| `<ui-typewriter>` | UITypewriter | typography | ✅ | ✅ | ✅ | 161 | global/typewriter/index.js |
| `<ui-usage-share>` | UIUsageShare | data | ✅ | ✅ | ✅ | 491 | global/usage-table/index.js |
| `<ui-usage-table>` | UIUsageTable | data | ✅ | ✅ | ✅ | 491 | global/usage-table/index.js |
| `<ui-validity-note>` | UIValidityNote | forms | ✅ | ✅ | ✅ | 342 | global/validity-note/index.js |
| `<ui-video-player>` | UIVideoPlayer | media | ✅ | ✅ | ✅ | 434 | global/video-player/index.js |
| `<ui-video-short>` | UIVideoShort | media | ✅ | ✅ | ✅ | 1126 | global/video-short/index.js |
| `<ui-vote-item>` | UIVoteItem | data | ✅ | ✅ | ✅ | 130 | global/vote-item/index.js |
| `<ui-vote-tally>` | UIVoteTally | data | ✅ | ✅ | ✅ | 172 | global/vote-tally/index.js |
| `<ui-waterfall-chart>` | UIWaterfallChart | charts | ✅ | ✅ | ✅ | 469 | global/waterfall-chart/index.js |
| `<ui-whitebox-modal>` | UIWhiteboxModal | media | ✅ | ✅ | ✅ | 94 | global/whitebox-modal/index.js |
| `<ui-window-title-bar>` | UIWindowTitleBar | layout | ✅ | ✅ | ✅ | 116 | global/window-title-bar/index.js |
| `<ui-youtube-video-player>` | UIYoutubeVideoPlayer | media | ✅ | ✅ | ✅ | 172 | global/youtube-video-player/index.js |
