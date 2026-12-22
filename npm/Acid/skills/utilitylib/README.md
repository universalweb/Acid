---
version: 5.4.0
updated: 2026-12-22T04:00:00Z
---

# utilitylib — the utility-first rules

Read before writing or converting any type, nullish, boolean, length or emptiness check, or a loop helper, in a repo that depends on this library. The same build is installed three ways: npm `Acid`, npm `@universalweb/acid`, and GitHub or npm `@universalweb/utilitylib` (`pnpm add github:universalweb/utilitylib`). Never work from memory and never guess an export name. The binding lines are in [SKILL.md](SKILL.md).

> **A swap keeps behaviour unless you decide otherwise and say so.** Every row is **1:1** (a safe swap) or **CHANGES** (a decision, not a refactor). Never bulk-apply a CHANGES row.

If you read one section, read **Names that lie**. The tables match the Acid source that builds those three packages. Re-probe a row against that source after a behaviour change.

## The export surface: list it, never guess

Print the predicates before you reach for a name, from a directory that resolves the package:

```bash
node -e "import('@universalweb/utilitylib').then((m)=>console.log(Object.keys(m).filter((k)=>/^(is|has)/.test(k)).sort().join(' ')))"
```

Drop the `filter` to see every export. The predicates include `isArray` `isString` `isNumber` `isFunction` `isBoolean` `isBigInt` `isPlainObject` `isMap` `isSet` `isDate` `isRegex` `isBuffer` `isTypedArray` `isPromise` `isEmpty` `hasValue` `hasKeys` `hasLength` `isLength` `isEqual`; the command prints the rest.

The house import is named, from the package root, one per file. The specifier stays `@universalweb/utilitylib` for all three install names. Extend the existing utilitylib import; never add a second one, and never put a utilitylib name in another package's import.

```js
import { isArray, isFunction, isNumber, isString } from '@universalweb/utilitylib';
```

`source/index.js` is the Node.js entry. `source/browser.js` is the browser entry. Names that exist on only one entry are called out in that category file.

## Categories

The public surface is 479 names, one file per category. A name written as `Class.method` is a documented method of that exported class, not an import. Re-probe a category file against `source/` after a behaviour change.

| Category   | Names | File                           |
| ---------- | ----- | ------------------------------ |
| Array      | 66    | [array.md](array.md)           |
| Object     | 39    | [object.md](object.md)         |
| Collection | 25    | [collection.md](collection.md) |
| String     | 29    | [string.md](string.md)         |
| Number     | 10    | [number.md](number.md)         |
| Math       | 20    | [math.md](math.md)             |
| Type       | 76    | [type.md](type.md)             |
| Function   | 26    | [function.md](function.md)     |
| Utility    | 99    | [utility.md](utility.md)       |
| Buffer     | 7     | [buffer.md](buffer.md)         |
| Class      | 5     | [class.md](class.md)           |
| Browser    | 50    | [browser.md](browser.md)       |
| File       | 6     | [file.md](file.md)             |
| Filesystem | 12    | [filesystem.md](filesystem.md) |
| Regex      | 5     | [regex.md](regex.md)           |
| Internal   | 4     | [internal.md](internal.md)     |

## Mechanical: 1:1, swap on sight

Each pair matches on every value of the edge matrix below, plus `Infinity`, `Date`, `Map`, `Set`, `RegExp`, `Buffer` and `Object.create(null)`.

| Native                    | Library         |
| ------------------------- | --------------- |
| `Array.isArray(x)`        | `isArray(x)`    |
| `typeof x === 'function'` | `isFunction(x)` |

`isString`, `isNumber`, `isBoolean` and `isBigInt` are `typeof` checks. On a primitive they match `typeof`, and `isNumber(NaN)` is `true`. A boxed primitive is `false`, and a constructor spoof is `false`: `isString(new String('a'))`, `isNumber(new Number(1))`, `isBoolean(new Boolean(false))` and `isBigInt(Object(1n))` are `false`. `isString({ constructor: String })` and `isString(Object.create(String.prototype))` are `false`. `typeof x !== 'string'` → `!isString(x)` is 1:1.

`isFloat(x)` is a finite non-integer (`Number.isFinite(x) && !Number.isInteger(x)`): `isFloat(1.5)` is `true`, `isFloat(2)` is `false`, and `isFloat(NaN)` and `isFloat(Infinity)` are `false`. `isPromise(x)` is `x instanceof Promise` only: a thenable is `false`, and `isPromise(null)` is `false`. `isNodejs` is a boolean, `true` when `process.versions.node` is set. `isDom` is true for a node, a NodeList, or an HTMLCollection. `isDomNode` is a node: integer `nodeType` 1 through 12 and a string `nodeName`. `isDomElement` is that node shape with `nodeType` 1 and a string `tagName` or `localName`, so SVG and MathML count and a tag without `nodeName` does not. `{ nodeType: 1 }`, `{ nodeType: 9 }`, `{ length: 0 }`, `{}`, `1` and `'a'` are `false` for `isDom`. A `{ [Symbol.toStringTag]: 'NodeList' }` is `true` for `isDom` and `false` for `isDomNode`. `{ nodeType: 1, nodeName: { constructor: String }, tagName: 'DIV' }` is `false` for `isDomNode`. `isElement` is a deprecated alias of `isDomElement`.

## `typeof x === 'object'` is not `isPlainObject(x)`: CHANGES

| Value                                | `typeof x === 'object'` | `v && typeof v === 'object'` | `… && !Array.isArray(v)` | `isPlainObject` |
| ------------------------------------ | ----------------------- | ---------------------------- | ------------------------ | --------------- |
| `null`                               | `true`                  | `false`                      | `false`                  | `false`         |
| `[]` / `[1]`                         | `true`                  | `true`                       | `false`                  | `false`         |
| `Date` `Map` `Set` `RegExp` `Buffer` | `true`                  | `true`                       | `true`                   | `false`         |
| `Object.create(null)`                | `true`                  | `true`                       | `true`                   | `true`          |

Read what the branch does before you swap:
- Recursing into a structure (a compactor, deep merge, serializer) usually must include arrays: `isPlainObject(x) || isArray(x)`, or keep the native test.
- Guarding a `Date`, `Map` or `Buffer`: `isDate`, `isMap`, `isBuffer`.
- A predicate on a security or allow/deny boundary: leave it and record the finding.
- A null-prototype object is plain: `isPlainObject(Object.create(null))` is `true`. A class instance stays `false`.
- A local `isPlainObject()` or any `isX` duplicating a library predicate is a convergence finding, and converging it is a behaviour change, not a rename.

## `typeof` that is correct: leave it
- `typeof maybeUndeclared === 'undefined'` on a possibly undeclared identifier; a call would throw `ReferenceError`. A declared binding uses `isUndefined(x)`.
- `typeof x === 'symbol'` → `isSymbol(x)`. A type with no library predicate stays `typeof`.
- Inside a comment or a string.

## Names that lie

| Export                 | Looks like               | Actually is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ---------------------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `keys`                 | `Object.keys`            | `keys(null)`, `keys(undefined)`, `keys(1n)` and a symbol are `[]`. `keys(0)` is `[]`. `keys('ab')` is `['0', '1']`. It does not throw                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `hasLength`            | a safe length check      | `source.length` is a number greater than `0`. `hasLength(null)`, `hasLength('')` and `hasLength([])` are `false`. `hasLength('a')` and `hasLength([1])` are `true`. `hasLength({ length: -1 })` and `hasLength({ length: '2' })` are `false`. A symbol and a bigint are `false`. It does not throw                                                                                                                                                                                                                                                                                              |
| `isLength`             | a collection's `.length` | the value itself is a safe integer from `0` through `Number.MAX_SAFE_INTEGER`. `isLength(0)` and `isLength(3)` are `true`. `isLength(-1)`, `isLength(1.5)`, `isLength('3')`, `isLength([])`, `isLength('')` and `isLength(null)` are `false`. It does not read `.length`                                                                                                                                                                                                                                                                                                                        |
| `isAsync`              | any async callable       | `source?.constructor?.name === 'AsyncFunction'`. A same-realm or cross-realm async function is `true`. `isAsync(null)` and an async generator are `false`                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `hasKeys`              | "has any keys"           | `Object.hasOwn` over each named path. With no path, `hasKeys({})` is `true`. `hasKeys(null, 'a')` and `hasKeys(1n, 'a')` are `false`. "Has any own enumerable key" is `hasAnyKey`: `hasAnyKey({})` is `false`, an inherited key is `false`, and a non-enumerable own key is `false`                                                                                                                                                                                                                                                                                                             |
| `isEmpty`              | falsy                    | no content. `!hasLength` for a string or array, `!objectSize` for a plain object, `!hasValue` for anything else. `0`, `NaN`, `false`, `new Map()`, `new Set()`, `Buffer.alloc(0)` and `new Uint8Array()` are `false`                                                                                                                                                                                                                                                                                                                                                                            |
| `clamp`                | coerce, then bound       | numbers only. `clamp(5, 0, 10)` is `5`, `clamp(12, 0, 10)` is `10`, `clamp(Infinity, 0, 10)` is `10`, `clamp(-Infinity, 0, 10)` is `0`. `clamp(NaN, 0, 10)`, `clamp('5', 0, 10)` and `clamp('12', 0, 10)` are `NaN`                                                                                                                                                                                                                                                                                                                                                                             |
| `isTruthy` / `isFalsy` | `Boolean(x)`             | one argument each, so they are safe as loop predicates. `[1, 0, 2].filter(isTruthy)` is `[1, 2]`. `[0, 1, ''].filter(isFalsy)` is `[0, '']`. A chosen value is `isTruthyReturn(source, value)` or `isFalsyReturn(source, value)`. `isTruthyReturn(1, 'yes')` is `'yes'` and `isTruthyReturn(0, 'yes')` is `false`. `isFalsyReturn(0, 'empty')` is `'empty'` and `isFalsyReturn(1, 'empty')` is `false`                                                                                                                                                                                          |
| `isNumberEqual`        | a tolerant compare       | plain `===`: no epsilon, `NaN !== NaN`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `isSame`               | deep equal               | `Object.is`: `isSame(0, -0)` false, `isSame(NaN, NaN)` true                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `isEqual`              | full deep equal          | deep for an array (arrays only), a typed array of the same type, a plain object, a Date, a RegExp, a Buffer (Buffers only), a Map and a Set. ArrayBuffer, SharedArrayBuffer and DataView compare byte by byte against the same kind. `isEqual([], [])`, `isEqual({}, {})` and `isEqual(NaN, NaN)` are `true`. A Map or a Set matches when the sizes match and each value matches through `isEqual`. Map keys use `Map.has`. `isEqual(new Set([1]), new Set([1]))` is `true`. `isEqual(new Set([1]), new Set([1, 2]))` is `false`. `isEqual(new Map([['a', 1]]), new Map([['a', 1]]))` is `true` |
| `isConstructor`        | "is a constructor"       | removed. `isConstructorFactory(Type)` returns `(target) => target?.constructor === Type`. A missing type returns a function that is always `false`                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `omit`                 | drop nested keys         | top-level keys only, no mutation. A string drops that key. A number drops its string form. An array is an exact whole-key match: `omit({AB:1, B:2, BC:3, X:4}, ['B'])` is `{AB:1, BC:3, X:4}`, and `omit({a:1, b:2}, [])` keeps both keys. A RegExp is tested against each key. `omit(path, obj)` treats the string as the source                                                                                                                                                                                                                                                               |
| `filterArray`          | a truthy filter          | keeps only a strict `true` from the predicate                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `compactMap*`          | lodash `compact`         | drops only `null`/`undefined`; keeps `0`, `false`, `''`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `untilTrueArray`       | "loop until true"        | `true` only when no element yielded a strict `true`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `pathExists`           | an object-path check     | an async `fs.stat`: a Promise of whether that file path exists                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `get`                  | `get(obj, path)`         | `get(path, obj)`. A primitive root returns `undefined`: `get('a', null)`, `get('a', 0)`, `get('a', false)`, `get('a', 1n)` and a symbol root. `get('', obj)` and `get([], obj)` return that target. A Map segment uses `Map.get`: `get('a', new Map([['a', 1]]))` is `1`. `get(obj, path)` throws                                                                                                                                                                                                                                                                                               |
| `set`                  | `set(path, obj, value)`  | `set(obj, path, value)`, mutates and returns `obj`. An all-digit next segment makes an array (`set({}, 'a.0.b', 1)` is `{a:[{b:1}]}`). A primitive mid-path is replaced (`set({a:'x'}, 'a.b', 1)` is `{a:{b:1}}`). `__proto__`, `constructor` and `prototype` write nothing                                                                                                                                                                                                                                                                                                                     |

## The edge matrix

`T` true · `F` false · **THROW** a TypeError.

|               | `null` | `undefined` | `0`   | `''` | `[]`  | `{}`  | `NaN` | `false` |
| ------------- | ------ | ----------- | ----- | ---- | ----- | ----- | ----- | ------- |
| `hasValue`    | F      | F           | T     | T    | T     | T     | T     | T       |
| `noValue`     | T      | T           | F     | F    | F     | F     | F     | F       |
| `isNull`      | T      | F           | F     | F    | F     | F     | F     | F       |
| `isUndefined` | F      | T           | F     | F    | F     | F     | F     | F       |
| `isEmpty`     | T      | T           | **F** | T    | T     | T     | **F** | **F**   |
| `notEmpty`    | F      | F           | **T** | F    | F     | F     | **T** | **T**   |
| `hasLength`   | F      | F           | F     | F    | F     | F     | F     | F       |
| `isLength`    | F      | F           | **T** | F    | F     | F     | F     | F       |
| `isTrue`      | F      | F           | F     | F    | F     | F     | F     | F       |
| `isFalse`     | F      | F           | F     | F    | F     | F     | F     | **T**   |
| `isTruthy`    | F      | F           | F     | F    | **T** | **T** | F     | F       |
| `isFalsy`     | T      | T           | T     | T    | F     | F     | T     | T       |
| `isZero`      | F      | F           | T     | F    | F     | F     | F     | F       |

Bold cells: see `isEmpty` and `isLength` in Names that lie.

## Replacements

### Nullish
| Hand-rolled                                     | Use                                  | Safety  |
| ----------------------------------------------- | ------------------------------------ | ------- |
| `x !== null && x !== undefined` · `x != null`   | `hasValue(x)`                        | **1:1** |
| `x === null \|\| x === undefined` · `x == null` | `noValue(x)`                         | **1:1** |
| `x === null` / `x !== null`                     | `isNull(x)` / `!isNull(x)`           | **1:1** |
| `x === undefined` / `x !== undefined`           | `isUndefined(x)` / `!isUndefined(x)` | **1:1** |
| `typeof x === 'undefined'` (declared `x`)       | `isUndefined(x)`                     | **1:1** |

### Booleans
| Hand-rolled          | Use           | Safety  |
| -------------------- | ------------- | ------- |
| `x === true`         | `isTrue(x)`   | **1:1** |
| `x === false`        | `isFalse(x)`  | **1:1** |
| `Boolean(x)` · `!!x` | `isTruthy(x)` | **1:1** |
| `!x`                 | `isFalsy(x)`  | **1:1** |

`=== true` is already strict: convert it when you are editing the line anyway, never as a change of its own.

### Length and emptiness
| Hand-rolled                    | Use                              | Safety                                                                                                                                                                                                                                                                                                                                                |
| ------------------------------ | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `x.length > 0` · `!!x.length`  | `hasLength(x)`                   | **CHANGES**. Nullish does not throw. See Names that lie.                                                                                                                                                                                                                                                                                              |
| `x.length === 0` · `!x.length` | `isEmpty(x)`                     | **CHANGES**. A nullish `x` returns `true` instead of throwing. `isEmpty(0)` is `false` where `!x.length` is `true`. Decide per site.                                                                                                                                                                                                                  |
| `x && x.length > 0`            | `hasLength(x)`                   | **CHANGES**. See Names that lie.                                                                                                                                                                                                                                                                                                                      |
| `Object.keys(x).length === 0`  | `isEmpty(x)`, plain objects only | **CHANGES** for Map, Set, class instances                                                                                                                                                                                                                                                                                                             |
| `Object.keys(x).length > 0`    | `notEmpty(x)`                    | **CHANGES**                                                                                                                                                                                                                                                                                                                                           |
| `obj.hasOwnProperty(k)`        | `hasProp(obj, k)`                | **CHANGES**: `hasProp` is `Object.hasOwn` after the empty-input guard. `hasProp(null, 'a')` and `hasProp(1n, 'a')` are `false` and do not throw. `hasProp({ a: 1 }, 'a')` is `true`. A null-prototype object with own key `a` is `true` where `hasOwnProperty` throws, and a shadowed `hasOwnProperty` that returns `false` still reports the own key |
| `arr.includes(v)`              | `has(arr, v)`                    | **1:1** for arrays                                                                                                                                                                                                                                                                                                                                    |

### Equality
| Hand-rolled                                                                                                                         | Use                   | Safety                                        |
| ----------------------------------------------------------------------------------------------------------------------------------- | --------------------- | --------------------------------------------- |
| a deep compare of arrays, plain objects, Date, RegExp, Buffer, same-type typed arrays, same-kind binary containers, a Map, or a Set | `isEqual(a, b)`       | **CHANGES**. See Names that lie.              |
| `Object.is(a, b)`                                                                                                                   | `isSame(a, b)`        | **1:1**                                       |
| `a === b` between numbers                                                                                                           | `isNumberEqual(a, b)` | **1:1**                                       |
| `x === 0`                                                                                                                           | `isZero(x)`           | **1:1** (`isZero(-0)` is true)                |
| a shallow object match                                                                                                              | `isMatchObject(a, b)` | **CHANGES**: nested values compare with `===` |

## Names, strings, cookies, removal

| Export                                                                          | Behaviour                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BufferPolyfill`, `getPropertyNames`, `getPropertyDescriptor`, `defineProperty` | The primary exports. `BUFFER`, `getPropNames`, `getPropDesc` and `defProp` are the same functions, marked `@deprecated`. `hasProp` keeps its name                                                                                                                                                                                                                                                                       |
| `upperFirst('')`                                                                | `''`. `upperFirstLetter('')`, `upperFirstOnly('')`, `upperFirstAll('')` and `upperFirstOnlyAll('')` are `''`                                                                                                                                                                                                                                                                                                            |
| `setCookie(name, value, options)`                                               | The name and value are `encodeURIComponent`. The default path is `/`. A path, domain, sameSite, expires text or maxAge containing `;`, `=` or a control character is refused and nothing is written. `setCookie('na;me', 'va;lue', { maxAge: 3600, sameSite: 'Lax', secure: true })` writes `na%3Bme=va%3Blue; Max-Age=3600; Path=/; SameSite=Lax; Secure`. A path `'/; Domain=evil.com'` leaves the cookie string `''` |
| `remove(array, items)` / `removeBy(array, iteratee)`                            | Mutate in one forward pass, O(n), and return the same array. `remove` drops every item `items.includes`. `removeBy` drops when the iteratee returns true; the iteratee is called as `(item, writeIndex)`                                                                                                                                                                                                                |

## Helpers UWC calls

| Export                           | Behaviour                                                                                                                                                                                                                                                                                                                                                                 |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `isObject(x)`                    | A non-null object. `isObject(null)` and `isObject('a')` are `false`. An array, a Date and a Map are `true`. A function is `false`                                                                                                                                                                                                                                         |
| `isPromiseLike(x)`               | An object whose `then` is a function. A Promise is `true`. `{ then: 1 }` and a function are `false`                                                                                                                                                                                                                                                                       |
| `isFiniteNumber(x)`              | `Number.isFinite`. `1` is `true`. `'1'`, `new Number(1)`, `NaN` and `Infinity` are `false`                                                                                                                                                                                                                                                                                |
| `finiteOrNull(x)`                | `null` for nullish or `''`. Otherwise `Number(x)` when that is finite, else `null`. `finiteOrNull(' ')` is `0`. `finiteOrNull('12')` is `12`. `finiteOrNull(NaN)` and `finiteOrNull(Infinity)` are `null`                                                                                                                                                                 |
| `isStringEmpty(x)`               | `isString(x)` and `trim()` is `''`. `''`, `' '` and `' \n '` are `true`. `'a'`, `null` and `1` are `false`. A boxed string is `false`                                                                                                                                                                                                                                     |
| `isNonEmptyString(x)`            | `isString(x)` and `trim()` is not `''`. `'a'` and `' a '` are `true`. `''`, `' '`, `' \n '`, `null` and `1` are `false`. A boxed string is `false`. This is not `!isStringEmpty(x)`: a non-string is `false` for both                                                                                                                                                      |
| `isArrayEmpty(x)`                | An array of length 0. `[]` is `true`. `null`, `{}` and `new Uint8Array()` are `false`                                                                                                                                                                                                                                                                                     |
| `isEqualPlain(a, b)`             | The `isEqual` leaf (`===`, or both `NaN`), recursing only through arrays and plain objects. `isEqualPlain(NaN, NaN)`, `isEqualPlain([NaN], [NaN])`, `isEqualPlain({ a: NaN }, { a: NaN })`, `isEqualPlain(0, -0)` and `isEqualPlain({ a: [1] }, { a: [1] })` are `true`. Two `new Date(0)` are `false`. The same Date reference is `true`. Two `new Set([1])` are `false` |
| `cloneContainers(x)`             | A new array or plain object, with children cloned the same way. A new Map or Set keeps the same entries. A function, a class instance, a Date, a RegExp or a typed array is returned as itself. `cloneContainers([1, { a: 2 }])` is a new array and a new inner object                                                                                                    |
| `mergeFresh(existing, incoming)` | A new tree. Plain objects recurse and the incoming value wins. Arrays concatenate: `mergeFresh([1, 2, 4], [3])` is `[1, 2, 4, 3]` and `[1, 2, 4]` is unchanged. Sets union. Maps merge and the incoming value wins. A mismatched pair returns `incoming`. `__proto__`, `constructor` and `prototype` are skipped, so a JSON `__proto__` key does not set the prototype    |
| `getOrInit(map, key, factory)`   | `map.get(key)`. A missing key, including a stored `undefined`, calls `factory()`, stores the result, and returns it. The next read of that key does not call `factory`                                                                                                                                                                                                    |
| `joinPath(parent, key)`          | A falsy parent returns `String(key)`. `joinPath('', 'a')` is `'a'`. `joinPath('a', 0)` is `'a.0'`. `joinPath('a.b', 'c')` is `'a.b.c'`                                                                                                                                                                                                                                    |

## Loop helpers

An indexed `for` over an array, `for...of` only for an iterable without indexes, never `.forEach`. A utilitylib helper replaces a loop only where it states the intent more directly:

- Sequential async: `eachAsyncArray`, `mapAsyncArray`. Parallel: `concurrent*`.
- An object key walk: `eachObject`.
- A nullish strip: `compactMap`.
- Multi-type dispatch: `each` / `map` / `filter` over an array, plain object, Set, Map or generator.
- A live-length loop: `while*`, which re-reads `.length` each step.

Never `eachArray` just to avoid a `for`. The library has no `some` and no `whilst`.

| Helper            | Trap                                                                                                                                                                       |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `everyArray`      | an empty array returns `true` (`everyArray([])` is `true`). A missing or other falsy source returns `undefined` (`everyArray(null)`, `everyArray(0)` and `everyArray('')`) |
| `untilFalseArray` | `every`-like: `false` on the first strict `false`                                                                                                                          |
| `eachArray`       | skips a falsy source instead of throwing                                                                                                                                   |

`dispatchLoop` forwards `(argument1, argument2, argument3)` in order. The channel is the last argument that dispatcher accepts, and the iteratee's last argument on the loops that take it.

| Dispatcher       | After the iteratee                     | Channel                                                                                                                                           |
| ---------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `map`            | `results`, `thisCall`, `additionalArg` | Array and object map, sync and array-async, as the iteratee's last argument. `mapAsyncObject(source, iteratee, results)` has no channel parameter |
| `compactMap`     | `results`, `thisCall`, `additionalArg` | Array and object, sync and async                                                                                                                  |
| `filter`         | `results`, `additionalArgument`        | Array and object, sync and async. The iteratee must return strict `true`                                                                          |
| `each`           | `thisCall`, `additionalArg`            | Array and object, sync and async. A generator source uses `thisCall` as `generatorArgs`                                                           |
| `every`          | `additionalArgument`                   | Array, object, and `forOfEvery`                                                                                                                   |
| `concurrentEach` | `thisBind`, `additionalArg`            | Arrays only. The iteratee is `(item, index, results, length, channel)`                                                                            |

Iteratee slots, channel last:

| Loop                                           | Iteratee                                                           |
| ---------------------------------------------- | ------------------------------------------------------------------ |
| array `map` / `compactMap` / `filter`          | `(item, index, results, source, length, channel)`                  |
| object `map` / `compactMap` / `filter`         | `(item, key, results, source, propertyCount, objectKeys, channel)` |
| array `each` / `every`                         | `(item, index, source, length, channel)`                           |
| object `each` / `every`                        | `(item, key, source, propertyCount, objectKeys, channel)`          |
| `forOfEvery` values (array, Set, typed array)  | `(value, source, channel)`                                         |
| `forOfEvery` entries (Map and other iterables) | `(value, key, source, channel)`                                    |

`forOf`, `forOfMap`, `forOfFilter`, `forOfCompactMap` and their async twins do not take the channel. On the async twins the last parameter is `generatorArgs`. `forOfEveryAsync`'s third parameter is `generatorArgs`, so an async `every` on a generator puts the channel there.

`timesMap(amount, iteratee)` calls `iteratee(index)`: `timesMap(3, (item) => item)` is `[0, 1, 2]`. `forEachAsync` calls `(value, key, source)`; an array's key is its index.

`over`, `overEvery` and `overAsync` dispatch with `isArray`: an array uses the array loop, and any other value uses the object loop. Each invoker reads the received arguments from that loop's channel (`invokeOverArray` after `arrayLength`; the object invokers after `objectKeys`). An array of functions returns an array; an object of functions returns an object. A missing list returns `undefined` (`over(null)()` is `undefined`). `overEvery([])()` is `true`. `overAsync` uses `mapAsyncArray` for an array and `eachAsyncObject` for an object, storing each awaited return on the result object.

## Converting at scale
- A regex converter is unsound: it turns `(a || {}).enabled === true` into `(a || {}).isTrue(enabled)`, which lints clean when `enabled` is in scope. These helpers are never methods, so after any conversion a grep for a dot before a helper name (`.isTrue(`, `.isNull(`, `.hasValue(` …) must return nothing.
- Scan every changed file for a utilitylib name inside another package's import (`import { existsSync, isNull } from 'node:fs'`): it parses, and every helper is `undefined` at runtime. Neither `node --check` nor a passing suite catches either case.
- Classify every candidate as 1:1 or CHANGES before editing; the CHANGES list is review, not work.
- Count the frozen categories before and after; a mechanical sweep that moves one has gone wrong.
- Compare eslint errors against HEAD, not against zero.
- The skip list is part of the deliverable.
