use zed_extension_api::{self as zed, Command, LanguageServerId, Result, Worktree};

/// Relative location of the project-local executable, keyed by which marker
/// file was found at the workspace root. Mirrors the discovery behavior of
/// the existing VS Code extension's `alan-definitions.alan` /
/// `alan-definitions.fabric` settings.
///
/// Note: this extension runs sandboxed inside a wasm module whose only
/// preopened directory is Zed's own internal per-extension work dir - it has
/// no `std::fs` access to the worktree at all. The only real access to
/// project files is through the `Worktree` API (`read_text_file`, `which`,
/// `shell_env`), which is why project-root discovery is limited to the
/// workspace root (no recursive directory search) and the executable itself
/// isn't verified to exist before being handed to Zed to spawn.
fn tool_relative_path(marker_file: &str) -> Option<&'static str> {
    match marker_file {
        "build.alan" => Some("dependencies/dev/internals/alan/tools/alan"),
        "versions.json" => Some(".alan/devenv/platform/project-build-environment/tools/fabric"),
        _ => None,
    }
}

fn exe_name(base: &str) -> String {
    if cfg!(windows) {
        format!("{base}.exe")
    } else {
        base.to_string()
    }
}

struct AlanExtension;

impl zed::Extension for AlanExtension {
    fn new() -> Self {
        Self
    }

    fn language_server_command(
        &mut self,
        _language_server_id: &LanguageServerId,
        worktree: &Worktree,
    ) -> Result<Command> {
        let marker_file = ["build.alan", "versions.json"]
            .into_iter()
            .find(|marker| worktree.read_text_file(marker).is_ok());

        let Some(marker_file) = marker_file else {
            return Err(
                "Could not find 'build.alan' or 'versions.json' at the workspace root. \
                 Open the Alan project's root folder (the one containing one of these \
                 files) directly in Zed."
                    .to_string(),
            );
        };

        let relative_tool_path = exe_name(tool_relative_path(marker_file).unwrap());
        let command = format!(
            "{}/{}",
            worktree.root_path().trim_end_matches('/'),
            relative_tool_path
        );

        Ok(Command {
            command,
            args: vec!["--lsp".to_string()],
            env: worktree.shell_env(),
        })
    }
}

zed::register_extension!(AlanExtension);
