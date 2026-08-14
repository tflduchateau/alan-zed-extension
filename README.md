# Alan for Zed (MVP)

Zed development extension wiring up the existing Alan language server
(`<alan-executable> --lsp`) over stdio. No Tree-sitter grammar, syntax
highlighting, or build/fetch commands yet - LSP only.

## What it does

- Registers `.alan`, `.control`, `.grammar`, `.schema` as the "Alan" language.
- Searches the worktree for the nearest directory containing `build.alan` or
  `versions.json` (mirroring the [VS Code extension](https://github.com/alan-platform/AlanForVSCode)'s
  project-root discovery), then looks for the project-local executable at:
  - `dependencies/dev/internals/alan/tools/alan` (or legacy `alan-build/tools/alan`)
  - `.alan/devenv/platform/project-build-environment/tools/fabric`
- Starts it as `<tool> --lsp` over stdio.
- Completion, diagnostics, hover, go-to-definition, references, and symbols
  all come for free from Zed's LSP client once the server is running.

## Install locally

1. Open Zed -> `zed: install dev extension` (via the command palette).
2. Select this directory (`alan-zed/`).
3. Open a real Alan project (one with `build.alan` or `versions.json` under
   the workspace root) and open an `.alan` file.

## Known placeholder

`extension.toml` points `[grammars.alan]` at `tree-sitter-json` purely because
Zed requires *some* grammar to be declared for a language. No highlight
queries are shipped, so this produces no syntax highlighting (same as before
Tree-sitter support is added) - it's just plumbing to satisfy the extension
schema. Swap in a real `tree-sitter-alan` grammar in a follow-up.

## Out of scope (by design)

- Tree-sitter grammar / syntax highlighting
- `alan build` / `alan fetch` build tasks
- Custom Alan UI, deploy, migration commands
- LSP proxying
