---
name: utilitylib
version: 5.5.0
updated: 2026-12-22T20:26:54Z
author: Tom Marchi, I0, UW
description: >
  Rules for the Acid utility library, installed here as @universalweb/acid.
  Read before a type, nullish, boolean, length, emptiness, or loop-helper
  check. Never guess an export name. Category files beside this one list every
  public export.
---

# utilitylib

Read [README.md](README.md) before writing or converting a check. The category files next to this one name every public export. A name written as `Class.method` is a documented method of that exported class, not an import.

## Binding lines

- A hand-rolled type, nullish, boolean, length, or emptiness check is a defect where this library is a dependency. Use the export. Never guess the name.
- One named import from `@universalweb/acid`, extended in place. Never a second import, and never one of its names in another package's import.
- A swap keeps behaviour unless you decide otherwise and say so. README marks each row **1:1** or **CHANGES**. Never bulk-apply a CHANGES row.
- Raw `typeof` or `instanceof` only where no helper exists.
- An indexed `for` over an array. `for...of` only for an iterable without indexes. Never `.forEach`. A helper replaces a loop only where README says it states the intent more directly.

## Categories

The list, the edge matrix, and the replacements live in [README.md](README.md). Re-probe a category file against `source/` after a behaviour change.
