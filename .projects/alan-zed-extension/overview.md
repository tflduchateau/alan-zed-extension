# Alan for Zed

**Goal:** Get real Alan projects working in Zed — project-local Alan language server over LSP (completion, diagnostics, hover, goto-def, references, symbols) plus lightweight syntax highlighting.
**Repos:** alan-zed-extension (`/Users/lucas/Documents/alan-zed`, `git@github.com:tflduchateau/alan-zed-extension.git`) · **Branch:** main

## Architecture

- Zed extension (Rust, `zed_extension_api`), `src/alan.rs`: discovers the project-local `alan`/`fabric` executable via `Worktree::read_text_file` marker checks (`build.alan` / `versions.json` at the workspace root) and spawns `<tool> --lsp` over stdio.
- Extension's wasm sandbox has **no `std::fs` access to the worktree** — only Zed's internal per-extension scratch dir is preopened. All real project-file access must go through the `Worktree` API (`read_text_file`, `which`, `shell_env`), which rules out recursive directory scanning (VS Code's extension does full-tree BFS; this can't).
- `grammar/`: flat, lexical Tree-sitter grammar (comments, strings, numbers, brackets, operators, curated keyword/type set — not a full structural parser), generated with `tree-sitter-cli@0.26` to match Zed's pinned `tree-sitter = "0.26.9"` runtime. Lives in the *same* repo as the extension under `grammar/`, referenced via `[grammars.alan]`'s `path = "grammar"` field — Zed clones the whole repo and looks inside that subdirectory, so one repo can house both extension and grammar (no need for a separate `tree-sitter-<lang>` repo).
- `[grammars.X]`'s table key must equal the exported C symbol in the grammar's `parser.c` (`tree_sitter_<key>`) — Zed's wasm linker requires an exact match. Bit us once when a placeholder grammar (tree-sitter-prisma) was keyed `alan` instead of `prisma`.
- `commit` in `[grammars.alan]` must point at an *ancestor* commit that already contains a correct `grammar/` — never the tip commit, since a commit's own diff can't reference its own not-yet-computed hash (two-commit pin pattern, see README).

## Todo

- [ ] Full ~900-keyword parity with AlanForVSCode's `alan.tmLanguage.json` (current grammar only covers a curated core set — deliberate MVP scope cut)
- [ ] Real structural Tree-sitter grammar (blocks/expressions, not just flat token lexing)
- [ ] `alan build` / `alan fetch` build tasks (explicitly out of scope for the LSP MVP)
- [ ] Custom Alan UI / deploy / migration commands
- [ ] Settings-based override for the project-local executable path (currently hardcoded candidate paths per marker file)

## Docs

<details>
<summary>Done (2)</summary>

- [x] LSP MVP: project-local executable discovery + `--lsp` stdio wiring, verified working in real webclient/webclient_3 workspaces
- [x] Lexical Tree-sitter grammar + highlights.scm, pushed to `alan-zed-extension` on GitHub

</details>
