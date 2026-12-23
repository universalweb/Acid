<!-- Built from templates/README.md in universalweb/Acid. Edit that file, not this one. -->
<div align="center">

<img src="https://acidjs.com/images/brand/acid-mark.svg" width="120" alt="Acid">

# Acid

Modern, modular, async-first JavaScript utility library.

Built for AI and human co-development, with skill files for agents in every package.

400+ functions for browsers, Node.js, Deno, Web Workers, and Electron.

[![Acid](https://img.shields.io/npm/v/Acid?label=Acid)](https://www.npmjs.com/package/Acid)
[![@universalweb/acid](https://img.shields.io/npm/v/@universalweb/acid?label=%40universalweb%2Facid)](https://www.npmjs.com/package/@universalweb/acid)
[![CI](https://img.shields.io/github/actions/workflow/status/universalweb/Acid/ci.yml?branch=master&label=CI)](https://github.com/universalweb/Acid/actions/workflows/ci.yml)
[![ISC](https://img.shields.io/github/license/universalweb/Acid)](https://github.com/universalweb/Acid/blob/master/LICENSE)

[Documentation](https://acidjs.com) · [Install](#install) · [Quick start](#quick-start) · [AI agents](#built-for-developers-and-ai-agents) · [Browser](#in-the-browser) · [Contributing](https://github.com/universalweb/Acid/blob/master/CONTRIBUTING.md)

</div>

## Why Acid

- **No runtime dependencies.** The published package lists none.
- **One function per file.** Each function is its own module under `source/`.
- **Sync and async loops.** `map`, `filter`, `each` and `every` walk arrays and objects, with async counterparts such as `mapAsyncArray` and `mapAsyncObject`.
- **ES module and UMD, minified.** Node.js and the browser each ship a minified ES module and a minified UMD build.
- **Examples are the tests.** `pnpm test` runs the JSDoc `@example` blocks under `source/`: 637 examples in 355 files.
- **Browser and Node.js builds.** The browser bundles contain no `node:` imports. Filesystem functions are on the Node.js entry.

## Built for developers and AI agents

Acid is a utility library for AI and human co-development. You and your coding agent build with the same functions, and every package ships the skill files that show an agent how to use them.

**For developers.** Left alone, an agent writes a new `isEmpty` or `groupBy` wherever it needs one. Point it at Acid and it calls the function you already use, so there is less duplicate code to review.

**For AI agents.** Read `SKILL.md` before you write a helper. It and the files beside it are plain Markdown:

- **Every export is listed**, one file per category, so you never guess a name.
- **Every replacement is marked.** 1:1 is a safe swap for the native code. CHANGES means the behavior differs, so decide before you swap.
- **The traps are written down.** One table covers the names that mislead. Another shows what the common checks return for `null`, `0`, `''`, `NaN` and other edge values.

To point an agent at the skill, add this to your `AGENTS.md` or `CLAUDE.md`:

```md
Use Acid for utility functions and import them from `@universalweb/acid`.
Before you write a check, a loop helper or any other utility,
read `node_modules/@universalweb/acid/skills/utilitylib/SKILL.md`.
```

If you installed the library under another name, use that name in both places. You can also [read the skill on GitHub](https://github.com/universalweb/Acid/blob/HEAD/npm/universalweb-acid/skills/utilitylib/SKILL.md).

## Install

Install with pnpm. All three packages are the same build.

| Package | Where it comes from | Import |
| --- | --- | --- |
| `Acid` | npm. The name is case-sensitive. | `Acid` |
| `@universalweb/acid` | npm | `@universalweb/acid` |
| `@universalweb/utilitylib` | GitHub | `@universalweb/utilitylib` |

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
import { camelCase, chunk, clamp, groupBy, isPlainObject, pick, unique } from '@universalweb/acid';

const rows = [
	{ name: 'Ada', team: 'core' },
	{ name: 'Bea', team: 'core' },
	{ name: 'Cal', team: 'docs' },
];
const byTeam = groupBy(rows, (row) => row.team);
// { core: [{ name: 'Ada', team: 'core' }, { name: 'Bea', team: 'core' }], docs: [{ name: 'Cal', team: 'docs' }] }
const pages = chunk(['Ada', 'Bea', 'Cal'], 2);
// [['Ada', 'Bea'], ['Cal']]
const profile = pick(rows[0], ['name', 'team']);
// { name: 'Ada', team: 'core' }
const field = camelCase('team name');
// 'teamName'
const score = clamp(12, 0, 10);
// 10
const ids = unique([3, 1, 3, 2]);
// [3, 1, 2]
const plain = isPlainObject(profile);
// true
```

Import from the name you installed. `Acid`, `@universalweb/acid` and `@universalweb/utilitylib` have the same exports.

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

Every public export is listed below. `Class.method` is a documented method of that exported class, not a separate import.

| Category | Functions |
| --- | --- |
| [Array](https://acidjs.com/?category=array) | `chunk`, `clearArray`, `cloneArray`, `compactMapArray`, `compactMapAsyncArray`, `concurrentEachArray`, `difference`, `drop`, `dropRight`, `eachArray`, `eachAsyncArray`, `eachRight`, `eachRightAsync`, `ensureArray`, `everyArray`, `everyAsyncArray`, `filterArray`, `filterAsyncArray`, `first`, `flatten`, `flattenDeep`, `getCollectionInsertIndex`, `getNumberInsertIndex`, `initial`, `intersection`, `invokeArray`, `isArrayEmpty`, `isMatchArray`, `largest`, `last`, `mapArray`, `mapAsyncArray`, `mapConcurrent`, `mapRightArray`, `mapWhile`, `onlyUnique`, `partition`, `range`, `rangeDown`, `rangeUp`, `remove`, `removeBy`, `rest`, `right`, `sample`, `shuffle`, `smallest`, `sortNumberAscending`, `sortNumberDescending`, `sortUnique`, `take`, `takeRight`, `timesMapAsync`, `toArray`, `union`, `unique`, `uniqueBy`, `untilFalseArray`, `untilTrueArray`, `unZip`, `whileCompactMap`, `whileEachArray`, `whileMapArray`, `without`, `xor`, `zip` |
| [Object](https://acidjs.com/?category=object) | `assign`, `assignToObject`, `compactKeys`, `compactMapAsyncObject`, `compactMapObject`, `consolidate`, `copy`, `deepFreeze`, `defaults`, `defineProperty`, `eachAsyncObject`, `eachObject`, `everyAsyncObject`, `everyObject`, `filterAsyncObject`, `filterObject`, `getEntries`, `getPropertyDescriptor`, `getPropertyNames`, `hasAnyKey`, `hasAnyKeys`, `hasKeys`, `hasProp`, `invert`, `isMatchObject`, `isSame`, `keys`, `mapAsyncObject`, `mapKeys`, `mapObject`, `mapValues`, `objectAssign`, `objectEntries`, `objectSize`, `omit`, `pick`, `pluckObject`, `unZipObject`, `zipObject` |
| [Collection](https://acidjs.com/?category=collection) | `countBy`, `countKey`, `countWithoutKey`, `findIndex`, `findIndexCache`, `findItem`, `findLastIndex`, `findLastItem`, `getHighest`, `getLowest`, `groupBy`, `indexBy`, `invokeCollection`, `invokeCollectionAsync`, `keyBy`, `pluck`, `sortBy`, `sortCollectionAlphabetically`, `sortCollectionAlphabeticallyReverse`, `sortCollectionAscending`, `sortCollectionAscendingFilter`, `sortCollectionDescending`, `sortCollectionDescendingFilter`, `sortObjectsAlphabetically`, `sortObjectsAlphabeticallyReverse` |
| [String](https://acidjs.com/?category=string) | `camelCase`, `chunkString`, `decodeHtmlEntities`, `htmlEntities`, `initialString`, `insertInRange`, `isNonEmptyString`, `isStringEmpty`, `kebabCase`, `lowerCase`, `pascalCase`, `randomString`, `rawURLDecode`, `replaceList`, `restString`, `rightString`, `sanitize`, `slugify`, `snakeCase`, `tokenize`, `truncate`, `truncateRight`, `upperCase`, `upperFirst`, `upperFirstAll`, `upperFirstLetter`, `upperFirstOnly`, `upperFirstOnlyAll`, `words` |
| [Number](https://acidjs.com/?category=number) | `equalsZero`, `finiteOrNull`, `isEven`, `isNegative`, `isNumberEqual`, `isNumberInRange`, `isNumberNotInRange`, `isOdd`, `isPositive`, `isZero` |
| [Math](https://acidjs.com/?category=math) | `add`, `ceilTo`, `clamp`, `deduct`, `divide`, `floorTo`, `increment`, `max`, `mean`, `median`, `min`, `multiply`, `randomFloat`, `randomInt`, `remainder`, `roundTo`, `subtract`, `subtractAll`, `subtractReverse`, `sumAll` |
| [Type](https://acidjs.com/?category=type) | `cloneType`, `getChild`, `getConstructor`, `getConstructorName`, `getParent`, `getType`, `getTypeName`, `hasValue`, `isArguments`, `isArray`, `isArrayBuffer`, `isArrayLike`, `isAsync`, `isAsyncGenerator`, `isBigInt`, `isBoolean`, `isBuffer`, `isChild`, `isClass`, `isCloneable`, `isConstructor`, `isConstructorFactory`, `isDate`, `isDeno`, `isEmpty`, `isError`, `isF32`, `isF64`, `isFalsy`, `isFalsyReturn`, `isFile`, `isFiniteNumber`, `isFloat`, `isFunction`, `isGenerator`, `isI16`, `isI32`, `isI8`, `isIndexable`, `isIterable`, `isKindAsync`, `isMap`, `isNodejs`, `isNotArray`, `isNotNumber`, `isNotString`, `isNull`, `isNumber`, `isObject`, `isParent`, `isPlainObject`, `isPrimitive`, `isPromise`, `isPromiseLike`, `isRegex`, `isRelated`, `isSafeInt`, `isSameType`, `isSet`, `isString`, `isSymbol`, `isTruthy`, `isTruthyReturn`, `isType`, `isTypedArray`, `isTypeNameFactory`, `isU16`, `isU32`, `isU8`, `isU8C`, `isUndefined`, `isWeakMap`, `notEmpty`, `noValue`, `sameClass`, `sameType` |
| [Function](https://acidjs.com/?category=function) | `after`, `apply`, `ary`, `before`, `Chain`, `clearAllRateLimiters`, `cond`, `constant`, `curry`, `curryRight`, `Debouncer`, `ifInvoke`, `interval`, `negate`, `noop`, `nthArg`, `once`, `over`, `overAsync`, `overEvery`, `property`, `propertyOf`, `reArg`, `Throttler`, `timer`, `wrap` |
| [Utility](https://acidjs.com/?category=utility) | `arraysToObject`, `assert`, `assertAsync`, `bindAll`, `cacheNativeMethod`, `calcProgress`, `clear`, `clearIntervals`, `clearTimers`, `clone`, `cloneContainers`, `compact`, `compactMap`, `concurrent`, `concurrentEach`, `concurrentStatus`, `delay`, `each`, `every`, `everyArg`, `filter`, `flow`, `flowAsync`, `flowAsyncRight`, `flowRight`, `forCompactMap`, `forEach`, `forEachAsync`, `forMap`, `forOf`, `forOfAsync`, `forOfCompactMap`, `forOfCompactMapAsync`, `forOfEvery`, `forOfEveryAsync`, `forOfFilter`, `forOfFilterAsync`, `forOfMap`, `forOfMapAsync`, `generateLoop`, `get`, `getOrInit`, `has`, `hasDot`, `hasLength`, `ifNotAssign`, `ifValue`, `inAsync`, `inSync`, `intervals`, `Intervals`, `isEqual`, `isEqualPlain`, `isFalse`, `isLength`, `isTrue`, `isUnsafeKey`, `joinPath`, `jsonParse`, `jsonParseNative`, `jsonParseTry`, `map`, `Memoizer`, `merge`, `mergeFresh`, `model`, `Model`, `nextFrame`, `notEqual`, `overArgs`, `pair`, `promise`, `propertyMatch`, `retry`, `returnValue`, `set`, `setKey`, `setValue`, `Store`, `stringify`, `stubArray`, `stubFalse`, `stubObject`, `stubString`, `stubTrue`, `timers`, `Timers`, `times`, `timesAsync`, `timesMap`, `toggle`, `toPath`, `uniqID`, `UniqID`, `UniqID.free`, `UniqID.get`, `uuid`, `VirtualStorage`, `withTimeout` |
| [Buffer](https://acidjs.com/?category=buffer) | `BUFFER`, `BufferPolyfill`, `BufferPolyfill.isBuffer`, `clearBuffer`, `ensureBuffer`, `installBufferPolyfill`, `toBase64Url` |
| [Class](https://acidjs.com/?category=class) | `assignToClass`, `construct`, `Emitter`, `extendClass`, `LRUCache` |
| [Browser](https://acidjs.com/?category=browser) | `append`, `BrowserStorage`, `BrowserStorage.clear`, `BrowserStorage.getItem`, `BrowserStorage.removeItem`, `BrowserStorage.setItem`, `cnsl`, `cnslTheme`, `copyToClipboard`, `createElementFromHTML`, `createFragment`, `download`, `eventAdd`, `eventRemove`, `getByClass`, `getById`, `getByTag`, `getCookie`, `getNamedImport`, `hasLocal`, `importjs`, `importMap`, `importNamed`, `info`, `isAgent`, `isCSSStyleSheet`, `isDocumentReady`, `isDom`, `isDomElement`, `isDomNode`, `isElement`, `isEnter`, `isHTMLCollection`, `isHTMLElement`, `isNodeList`, `isShadowRoot`, `nodeAttribute`, `parseQuery`, `querySelector`, `querySelectorAll`, `readFromClipboard`, `removeCookie`, `resolveNamedImport`, `resolveTarget`, `saveDimensions`, `selector`, `setCookie`, `stringifyQuery`, `themes`, `updateDimensions` |
| [File](https://acidjs.com/?category=file) | `getFileExtension`, `getFilename`, `isFileCSS`, `isFileHTML`, `isFileJS`, `isFileJSON` |
| [Filesystem](https://acidjs.com/?category=filesystem) | `copyFolder`, `currentFile`, `currentPath`, `env`, `isDirectoryPath`, `isFilePath`, `pathExists`, `readJSON`, `readText`, `walkDir`, `writeJSON`, `writeText` |
| [Regex](https://acidjs.com/?category=regex) | `arrayToRegex`, `characterSetTest`, `escapeRegex`, `escapeRegexRegex`, `testPattern` |
| Internal | `defProp`, `getPropDesc`, `getPropNames`, `regexTestFactory` |

## Entry points

`npm/universalweb-acid/package.json` is `@universalweb/acid`. `npm/Acid/package.json` is the case-sensitive package `Acid`. `pkg/` is the `@universalweb/utilitylib` GitHub child repo. This repository is already `universalweb/Acid`.

| How you load it | File |
| --- | --- |
| `require` on Node.js | `index.js` |
| `import` on Node.js | `module/index.js` |
| Browser, and any other environment | `browser.js` |

`main`, `module`, and `browser` point at those same files.

Each directory under `source/` is published beside those bundles, so one file can be imported on its own. `basic.js`, `browser.js` and `index.js` are the bundles and are not part of that copy.

```js
import { chunk } from '@universalweb/acid/arrays/chunk.js';
```

The same path works under each of the three package names.

## License

[Contributing](https://github.com/universalweb/Acid/blob/master/CONTRIBUTING.md) · [Security](https://github.com/universalweb/Acid/blob/master/SECURITY.md) · [Code of Conduct](https://github.com/universalweb/Acid/blob/master/CODE_OF_CONDUCT.md) · [License](https://github.com/universalweb/Acid/blob/master/LICENSE)

ISC License. © [Universal Web](https://viat.network)
