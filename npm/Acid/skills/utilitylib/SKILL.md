---
name: utilitylib
version: 5.4.0
updated: 2026-12-22T05:10:00Z
author: Tom Marchi, I0, UW
description: >
  Rules for the Acid utility library. The same build is installed as npm Acid,
  npm @universalweb/acid, or @universalweb/utilitylib. Read before a type,
  nullish, boolean, length, emptiness, or loop-helper check. Never guess an
  export name. Category files beside this one list every public export.
---

# utilitylib

Read [README.md](README.md) before writing or converting a check. The category files next to this one name every public export. A name written as `Class.method` is a documented method of that exported class, not an import.

## Binding lines

- A hand-rolled type, nullish, boolean, length, or emptiness check is a defect where this library is a dependency. Use the export. Never guess the name.
- One named import from `@universalweb/utilitylib`, extended in place. Never a second import, and never a utilitylib name in another package's import. The specifier stays `@universalweb/utilitylib` for Acid and `@universalweb/acid` too.
- A swap keeps behaviour unless you decide otherwise and say so. README marks each row **1:1** or **CHANGES**. Never bulk-apply a CHANGES row.
- Raw `typeof` or `instanceof` only where no helper exists.
- An indexed `for` over an array. `for...of` only for an iterable without indexes. Never `.forEach`. A helper replaces a loop only where README says it states the intent more directly.

## Categories

The list, the edge matrix, and the replacements live in [README.md](README.md). Re-probe a category file against `source/` after a behaviour change.
