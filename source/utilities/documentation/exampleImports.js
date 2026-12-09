// Line-anchored, so import-like text inside a string literal is left alone. Group 1 is the named section, group 2 the quoted module path.
// Shared by matchAll and replace only, so its lastIndex never carries over.
export const EXAMPLE_IMPORT_PATTERN = /^[ \t]*import\s*\{\s*([^}]+)\}\s*from\s*(['"][^'"]+['"])\s*;?/gm;
