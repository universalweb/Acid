<div align="center">

<img src="https://acidjs.com/images/brand/acid-mark.svg" width="120" alt="Acid">

# Acid

Modern, modular, async-first JavaScript utility library.

400+ functions for browsers, Node.js, Deno, Web Workers, and Electron.

[![Acid](https://img.shields.io/npm/v/Acid?label=Acid)](https://www.npmjs.com/package/Acid)
[![@universalweb/acid](https://img.shields.io/npm/v/@universalweb/acid?label=%40universalweb%2Facid)](https://www.npmjs.com/package/@universalweb/acid)
[![CI](https://img.shields.io/github/actions/workflow/status/universalweb/Acid/ci.yml?branch=master&label=CI)](https://github.com/universalweb/Acid/actions/workflows/ci.yml)
[![ISC](https://img.shields.io/github/license/universalweb/Acid)](https://github.com/universalweb/Acid/blob/master/LICENSE)

[Documentation](https://acidjs.com) · [Install](#install) · [Quick start](#quick-start) · [Browser](#in-the-browser) · [What's new](#whats-new-in-40) · [Contributing](https://github.com/universalweb/Acid/blob/master/CONTRIBUTING.md)

</div>

## Why Acid

- **No runtime dependencies.** The published package lists none.
- **One function per file.** Each function is its own module under `source/`.
- **Async loops.** `map`, `filter`, `each`, and `every` walk an array or an object. The async walks are separate functions, such as `mapAsyncArray` and `mapAsyncObject`.
- **ES module and UMD, minified.** Node.js and the browser each ship a minified ES module and a minified UMD build.
- **Examples are the tests.** `pnpm test` runs the JSDoc `@example` blocks under `source/`: 533 examples in 318 files.
- **Browser and Node.js builds.** The browser bundles contain no `node:` imports. Filesystem functions are on the Node.js entry.

## Install

Install with pnpm. All three packages are the same build.

| Package | Where it comes from | Import |
| --- | --- | --- |
| `Acid` | npm. The name is case-sensitive. | `Acid` |
| `@universalweb/acid` | npm | `@universalweb/acid` |
| `@universalweb/utilitylib` | GitHub, and also npm | `@universalweb/utilitylib` |

```sh
pnpm add Acid
```

```sh
pnpm add @universalweb/acid
```

```sh
pnpm add github:universalweb/utilitylib
```

## Quick start

```js
import { camelCase, chunk, clamp, groupBy, isPlainObject, pick, unique } from 'Acid';

const rows = [
	{ name: 'Ada', team: 'core' },
	{ name: 'Bea', team: 'core' },
	{ name: 'Cal', team: 'docs' },
];
const byTeam = groupBy(rows, (row) => row.team);
// {"core":[{"name":"Ada","team":"core"},{"name":"Bea","team":"core"}],"docs":[{"name":"Cal","team":"docs"}]}
const pages = chunk(['Ada', 'Bea', 'Cal'], 2);
// [["Ada","Bea"],["Cal"]]
const profile = pick(rows[0], ['name', 'team']);
// {"name":"Ada","team":"core"}
const field = camelCase('team name');
// "teamName"
const score = clamp(12, 0, 10);
// 10
const ids = unique([3, 1, 3, 2]);
// [3,1,2]
const plain = isPlainObject(profile);
// true
```

The same import works from `@universalweb/acid` and from `@universalweb/utilitylib`.

## In the browser

No build step. `browser.es.js` is the minified ES module. `browser.js` is the minified UMD build, and it sets the global `$`.

```html
<script type="module">
	import { chunk } from 'https://acidjs.com/browser.es.js';
</script>
```

```html
<script src="https://acidjs.com/browser.js"></script>
```

The documentation site loads that module and also exposes `$`, `acid`, and `Acid` in the console.

## What's inside

| Category | Functions |
| --- | --- |
| [Array](https://acidjs.com/?category=array) | `chunk`, `flatten`, `unique`, `difference` |
| [Object](https://acidjs.com/?category=object) | `pick`, `omit`, `assign`, `keys` |
| [Collection](https://acidjs.com/?category=collection) | `groupBy`, `sortBy`, `pluck`, `findItem` |
| [String](https://acidjs.com/?category=string) | `camelCase`, `slugify`, `truncate`, `words` |
| [Number](https://acidjs.com/?category=number) | `isEven`, `isOdd`, `isPositive`, `isZero` |
| [Math](https://acidjs.com/?category=math) | `clamp`, `sumAll`, `roundTo`, `randomInt` |
| [Type](https://acidjs.com/?category=type) | `isArray`, `isPlainObject`, `isPromise`, `isString` |
| [Function](https://acidjs.com/?category=function) | `curry`, `once`, `negate`, `wrap` |
| [Utility](https://acidjs.com/?category=utility) | `clone`, `delay`, `get`, `merge` |
| [Buffer](https://acidjs.com/?category=buffer) | `BufferPolyfill`, `clearBuffer`, `ensureBuffer` |
| [Class](https://acidjs.com/?category=class) | `Emitter`, `LRUCache`, `construct` |
| [Browser](https://acidjs.com/?category=browser) | `isDom`, `setCookie`, `querySelector`, `getById` |
| [File](https://acidjs.com/?category=file) | `getFilename`, `getFileExtension`, `isFileJS` |
| [Filesystem](https://acidjs.com/?category=filesystem) | `readJSON`, `writeText`, `walkDir`, `pathExists` |
| [Regex](https://acidjs.com/?category=regex) | `escapeRegex`, `arrayToRegex`, `testPattern` |

## Entry points

`pkg/package.json` resolves the package like this.

| How you load it | File |
| --- | --- |
| `require` on Node.js | `index.js` |
| `import` on Node.js | `module/index.js` |
| Browser, and any other environment | `browser.js` |

`main`, `module`, and `browser` point at those same files.

## What's new in 4.0

`pnpm changelog` rewrites CHANGELOG.md, so these notes stay in the README.

- **Breaking.** `isDom` is `isNumber(source?.nodeType)`. A NodeList, a plain object, a number, and a string are not DOM nodes.
- Loops that had no channel take a trailing `additionalArg`. Parameters that already existed stay where they were. `forOf` and `forOfAsync` do not take that channel.
- The primary names are `BufferPolyfill`, `getPropertyNames`, `getPropertyDescriptor`, and `defineProperty`. `BUFFER`, `getPropNames`, `getPropDesc`, and `defProp` remain as deprecated aliases. `hasProp` is unchanged.
- One build publishes as `@universalweb/utilitylib`, `Acid`, and `@universalweb/acid`. `pkg/` is that folder. The `universalweb/utilitylib` main branch is a commit-tree of `pkg/`.
- The docs site is the compiled bundle in `docs/`, built from `site/`.

## License

[Contributing](https://github.com/universalweb/Acid/blob/master/CONTRIBUTING.md) · [Security](https://github.com/universalweb/Acid/blob/master/SECURITY.md) · [Code of Conduct](https://github.com/universalweb/Acid/blob/master/CODE_OF_CONDUCT.md) · [License](https://github.com/universalweb/Acid/blob/master/LICENSE)

ISC License. © [Universal Web](https://viat.network)
