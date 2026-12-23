# Contributing

Open a pull request. The core team at Universal Web reviews it.

## Prerequisites

- Node.js 22.18.0 or newer, or Node.js 24.2.0 or newer. The scripts use `import.meta.main`, which those versions added, and `import.meta.dirname`. CI runs Node.js 24.
- pnpm 12.26.0. That version is `packageManager` in package.json.

## Setup

```sh
pnpm install
pnpm test
pnpm lint
```

`pnpm install` runs `bin/requirePnpm.js`. npm and Yarn stop there. Running that script by hand, with no package-manager user agent, is allowed.

## Project layout

| Path | What it is |
| --- | --- |
| `source/` | The library. One function per file. |
| `site/` | The docs site source. |
| `templates/` | The source of `README.md` and of the skill files for AI agents. The build writes each package's own name over `{{packageName}}`. Edit here, never the README at the root or in a package, nor a package's `skills/` folder. |
| `docs/` | Generated output for GitHub Pages. |
| `pkg/` | GitHub child repo for `@universalweb/utilitylib`. The build updates its files and leaves `.git` in place. This repo ignores the folder. |
| `npm/universalweb-acid/` | The committed npm package `@universalweb/acid`. |
| `npm/Acid/` | The committed npm package `Acid`. The name is case-sensitive. |
| `bin/` | Build, test, serve, and publish scripts. |
| `server/` | The local static server for `docs/`. |

## Scripts

| Script | What it does |
| --- | --- |
| `preinstall` | Stops an install that is not pnpm. |
| `build` | Bundles the library, writes the docs data, bundles the site when UWC is present, copies each `source/` folder into the publish packages for direct import, renders the README and the skill files for each package, and updates the two npm folders and `pkg/` file by file. |
| `dev` | Rebuilds when `source/` or `site/` changes, then serves `docs/`. |
| `serve` | Serves `docs/` on 127.0.0.1:8890. It does not rebuild. |
| `test` | Runs every JSDoc `@example` under `source/`. |
| `lint` | Runs eslint on the repo. |
| `changelog` | Regenerates CHANGELOG.md from the commits and stages that file. |
| `bumpVersion` | Runs `pnpm version patch --force`. |
| `release:dry` | Builds, then prints the npm publishes. It pushes nothing. |
| `release` | Builds and publishes `npm/universalweb-acid` and `npm/Acid`. |
| `publish:github` | Commits the publish files in `pkg/` and pushes that child repo to `universalweb/utilitylib`. |

`node bin/publish.js --github --dry-run` prints that commit and does not push. Do not publish from a pull request.

## Writing a function

Put one function in one file under the matching folder in `source/`.

The file opens with that function's JSDoc. `source/utilities/documentation/tree.js` reads it:

- `@function`, `@class`, `@name`, or `@method` supplies the name.
- `@category` supplies the category. The value is lowercased. Use an existing id, such as `array` or `string`.
- `@param` and `@returns` are stored on the doc record.
- `@example` is the sample on the docs page and a test.

Export the function from its file, and add `export * from './yourFile.js'` to that folder's `index.js`.

`source/basic.js` already re-exports the category folders other than filesystem. `source/index.js` re-exports `basic.js` plus `source/filesystem/` for the Node.js entry. `source/browser.js` re-exports `basic.js`, `source/browser/`, and the buffer polyfill for the browser entry. A new file in an existing folder does not need a new line in those three barrels.

## Tests

An `@example` block is a test. `pnpm test` runs each one and prints how many passed. Add an assertion to the existing example when the behavior belongs there. `@ignoreTest` on a block skips that example.

## Code style

`pnpm lint` runs eslint. Match the surrounding file: tabs, one function per file, and a named function rather than a function stored in a variable.

## Docs site

`site/` is the source. The build writes the site into `docs/`. The compiler is a UWC checkout. `config.uwcRoot` in package.json points at it (`../installation0/uwc`), and `UWC_ROOT` overrides that path. When the compiler is not on disk, the build logs one line and skips the site. Library tests do not need it.

`pnpm dev` watches `source/` and `site/`, rebuilds, and serves `docs/` at <http://127.0.0.1:8890>.

## Releasing

Maintainers only. The version lives in the root package.json. The build copies that same version into every publish folder.

`pnpm changelog` rewrites CHANGELOG.md.

- `pnpm release:dry` builds and prints the publishes from `npm/universalweb-acid` and `npm/Acid`.
- `pnpm release` publishes those two folders to npm.
- `pnpm publish:github` commits the publish files in the `pkg/` child repo and pushes it to `universalweb/utilitylib`.

The root package is private. This repository is `universalweb/Acid`. `pkg/` stays the utilitylib child repo and is gitignored here.

## Pull requests

Run `pnpm test` and `pnpm lint` before you open the pull request. Describe the behavior you changed. The core team reviews the request.
