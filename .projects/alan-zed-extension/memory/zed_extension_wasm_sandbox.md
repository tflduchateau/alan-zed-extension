---
name: zed-extension-wasm-sandbox
description: "Zed extensions run in a wasm sandbox with no std::fs access to the worktree; grammar table keys must match the exported parser symbol name; grammar commit must be an ancestor, not the tip"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 55a8191d-dac9-481d-af6c-c8436ae99f53
  modified: 2026-08-14T14:20:38.220Z
---

Zed extensions (Rust, `zed_extension_api`, compiled to wasm) have **no filesystem access to the actual worktree via `std::fs`** — the wasm sandbox only preopens Zed's own internal per-extension scratch directory (confirmed by reading `build_wasi_ctx` in `zed-industries/zed`'s `crates/extension_host/src/wasm_host.rs`). Neither absolute worktree paths nor relative/cwd-based paths resolve to real project files inside the sandbox. The only real access to worktree files is through the `Worktree` API (`read_text_file`, `which`, `shell_env`), which runs on Zed's host process — but `read_text_file` only reliably works for text files and there's no directory-listing or generic file-existence method, so recursive project discovery (e.g. porting a VS Code extension's full-tree marker search) isn't possible from an extension; only fixed, known relative paths checked at the workspace root are feasible.

Separately, when declaring `[grammars.<key>]` in `extension.toml`, Zed's wasm linker requires the exported C symbol in the grammar's `parser.c` to be exactly `tree_sitter_<key>` — the key must equal the grammar's own internal `name` (from `grammar.js`), not the language's name. And `commit` must point at an ancestor commit that already contains a correct grammar tree — it can never be the tip commit, since that commit's diff can't reference its own not-yet-computed hash (fix: commit the grammar, note its sha, then a second small commit updates `extension.toml` to pin that sha).

**Why:** Spent a full debugging cycle chasing "could not find executable" and "failed to compile grammar" errors while building [[alan-zed-extension]] before finding these in Zed's own source (`extension/src/extension_builder.rs`, `extension_host/src/wasm_host.rs`).

**How to apply:** Any future Zed extension work — default to `Worktree` API only, never `std::fs`, for anything touching project files. When wiring `[grammars.X]`, use the `path` field to point into a subdirectory if bundling a grammar in the extension's own repo (works — Zed just clones the whole repo and looks inside), and always verify the grammar-key/symbol-name match before debugging further.
