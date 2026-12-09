# Contributing

Submit a pull request for review. The review is done by the core team at Universal Web.

## Setup

```sh
pnpm install
pnpm test
pnpm lint
pnpm build
```

`pnpm dev` serves the docs site. The site bundle needs a UWC checkout at `config.uwcRoot`. Library tests do not.

## Layout

`source/` is the library. `site/` is the docs site source. `docs/` is generated output for GitHub Pages. `pkg/` is the generated publish folder. `bin/` holds the scripts.

## Tests

An `@example` block in the JSDoc is a test. `pnpm test` runs every example under `source/`. Add an assertion to the existing example when the behavior belongs there. A new example is a new test. `@ignoreTest` skips that example.

## Publish

Do not publish from a pull request. `pnpm release` and `pnpm publish:github` run `bin/publish.js`. The root package is private.
