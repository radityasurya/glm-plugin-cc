# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- Default model is `glm-5.4`, the newest model on the z.ai coding endpoint. Every command, prompt, and doc that named `glm-5.3` now names `glm-5.4`, and every description and prompt template that said GLM-5.3 now says GLM-5.4.

### Fixed
- A GLM job no longer takes over the caller's herdr Pane. The headless `claude` inherited `HERDR_ENV`, `HERDR_PANE_ID` and `HERDR_SOCKET_PATH`, so herdr's SessionStart hook reported the job's session as the Pane's Claude session, and tools that read a Pane's transcript (tautan's Chat view) showed the GLM job instead of the conversation in that Pane. `buildZaiEnv` drops those three variables.
- The Stop-hook review gate no longer reviews its own review. Each review runs a headless `claude`, which loaded the user's hooks too, so its Stop hook started another review: the chains ran up to 18 deep and held a turn for 40 s or more. Every `claude` the plugin starts now carries `GLM_REVIEW_GATE_ACTIVE=1`, and the gate exits at once when it sees it. Rescue jobs no longer run the gate on themselves either.
- The review gate runs its `claude` with `--bare --tools ""`: no hooks, plugins, MCP servers, `CLAUDE.md` or tools. A review starts in about 4 s instead of 20, finishes in about 15 s instead of 40 or more, and no longer opens shells to check the repo; it judges the reply text, as its prompt says. Rescue jobs keep the full setup.
- The broker now runs when started through a symlinked path, such as a Claude profile whose `plugins` directory links to `~/.claude/plugins`. Node resolves symlinks in `import.meta.url` but keeps `process.argv[1]` as typed, so the main-module check never matched. Before, every subcommand (`cancel`, `status`, `result`, `run`) exited 0 with no output and did nothing, so `/glm:cancel <id>` left the job running.

### Changed
- Default model is `glm-5.3`. Every command, prompt, and doc that named `glm-5.2` now names `glm-5.3`.
- `glm-rescue` subagent is `tools: Bash`, `model: sonnet`, and delegation-only, so it forwards to the broker and cannot do the work itself on the driver model.

## [0.1.1] - 2026-09-15

### Fixed

- `/glm:cancel` stops the whole job: the worker, its `claude -p` process, and every shell, test run, and dev server that process started. Before, only the worker was killed, so a cancelled job kept running and kept editing files.
- Killing the worker directly (`kill`, or Ctrl-C on `--wait`) also stops its `claude` process.
- A cancelled job stays `cancelled`. Before, the dying worker could overwrite it with `failed`.
- Auto-resume (no `--resume` or `--fresh`) only continues a finished rescue session from the same repo, on the same model, that finished in the last 6 hours. Before, it continued the newest session from any repo, of any age.
- A resumed session that z.ai no longer has starts a fresh session instead of failing the job with `No conversation found with session ID`.

### Changed

- Job records store `cwd` and `childPid`.
- `/glm:cancel` leaves a job that is not running unchanged, and exits non-zero if any process survives.

## [0.1.0] - 2026-07-02

### Added

- Initial release of `glm-plugin-cc`.
- `/glm:review` — read-only GLM-5.2 code review of local git state.
- `/glm:adversarial-review` — steerable, skeptical design review.
- `/glm:rescue` — delegate bugs/refactors/implementation to GLM with full edit permissions; supports `--background`, `--wait`, `--resume`, `--fresh`, `--model`.
- `/glm:transfer` — seed a GLM session from the current Claude transcript.
- `/glm:status`, `/glm:result`, `/glm:cancel` — background-job lifecycle.
- `/glm:setup` — readiness check and review-gate toggle.
- `glm:glm-rescue` subagent.
- `glm-5-2-prompting` skill with review and rescue prompt templates.
- Optional Stop-hook review gate (`/glm:setup --enable-review-gate`).
- JSON job store at `~/.glm-plugin/jobs/`.
- Project layout, command surface, and review-gate design adapted from `openai/codex-plugin-cc`.

### Verified

- Phase 0 spike: headless `claude -p` against `https://api.z.ai/api/anthropic` handles chat, streaming, and tool use against GLM-5.2.
- End-to-end: foreground review, background review + status/result/cancel, read-write rescue with autonomous file edits, transfer pipeline, gate hook no-op behavior.

[Unreleased]: https://github.com/radityasurya/glm-plugin-cc/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/radityasurya/glm-plugin-cc/releases/tag/v0.1.0
