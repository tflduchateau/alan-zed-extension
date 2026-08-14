# Alan for Zed

Zed development extension wiring up the existing Alan language server
(`<alan-executable> --lsp`) over stdio, plus a lightweight Tree-sitter
grammar for syntax highlighting.

## What it does

- Registers `.alan`, `.control`, `.grammar`, `.schema` as the "Alan" language.
- Checks the workspace root for `build.alan` or `versions.json` (mirroring
  the [VS Code extension](https://github.com/alan-platform/AlanForVSCode)'s
  project-root discovery via `Worktree::read_text_file` - the wasm sandbox
  has no direct filesystem access, so this can't recursively scan
  subdirectories the way the VS Code extension does), then looks for the
  project-local executable at:
  - `build.alan` marker -> `dependencies/dev/internals/alan/tools/alan`
  - `versions.json` marker -> `.alan/devenv/platform/project-build-environment/tools/fabric`
- Starts it as `<tool> --lsp` over stdio.
- Completion, diagnostics, hover, go-to-definition, references, and symbols
  all come for free from Zed's LSP client once the server is running.
- `grammar/` is a flat, lexical Tree-sitter grammar (comments, strings,
  numbers, brackets, operators/punctuation, and a curated keyword/type list -
  not a full structural parser) driving `languages/alan/highlights.scm`.

## Install locally

1. Open Zed -> `zed: install dev extension` (via the command palette).
2. Select this directory (`alan-zed/`).
3. Open a real Alan project (its root folder must directly contain
   `build.alan` or `versions.json`) and open an `.alan` file.

## Updating the grammar

`[grammars.alan]` in `extension.toml` points at this same repo (`path =
"grammar"`), pinned to a specific `commit`. After changing anything under
`grammar/`:

```
cd grammar && npx tree-sitter-cli@0.26 generate   # regenerate src/parser.c
cd .. && git add -A && git commit -m "..."
git rev-parse HEAD   # copy this into extension.toml's [grammars.alan] commit
git add extension.toml && git commit -m "Pin grammar commit"
```

`commit` must be a raw SHA, not a branch name - Zed's checkout code (`checkout_repo`
in `zed-industries/zed`'s `crates/extension/src/extension_builder.rs`) runs
`git fetch --depth 1 origin <rev>` then `git checkout <rev>`. A depth-1 fetch
of a branch name doesn't create a local ref, so `checkout` would fail; a raw
SHA works because git can check it out directly (detached HEAD by hash)
without needing a ref at all. Zed has no "latest" mechanism - this is a plain
field you maintain by hand.

The `commit` field must also point at an *ancestor* commit that already
contains the correct `grammar/` - it can never be the tip commit, since that
commit's own diff can't reference its own not-yet-computed hash. This is
specific to bundling the grammar in the *same* repo as the extension; a
separate `tree-sitter-<lang>` repo (the more common pattern, e.g. how
`prisma`'s Zed extension does it) wouldn't have this self-reference problem -
worth splitting out if the two-commit dance gets annoying. Two commits per
change (grammar, then the pin) is the simplest way to satisfy it as-is.

`repository` under `[grammars.alan]` points at
`git@github.com:tflduchateau/alan-zed-extension.git` (this same repo) -
push before reinstalling the dev extension in Zed, since it clones over
that remote rather than reading the local working tree.

## Out of scope (by design)

- Full structural Tree-sitter parsing (blocks/expressions) - highlighting
  tokens only; language intelligence comes from the LSP.
- `alan build` / `alan fetch` build tasks
- Custom Alan UI, deploy, migration commands
- LSP proxying
