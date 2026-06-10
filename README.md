# MiMo Token Plan + CCR Casebook

This repository documents one specific debugging case:

`MiMo token plan` + `Claude Code Router (CCR)` + `ccswitch` + `image rewrite transformer`

It is not a general CCR handbook. It focuses on a failure mode that shows up when Xiaomi MiMo is used behind token plan and image-bearing Claude Code requests need to be rewritten before reaching the upstream model.

## Audience

This repo is for readers who:

- already use Claude Code or adjacent local routing tools
- can read config files and run terminal checks
- want a concrete MiMo-specific case study instead of a broad provider tutorial

## What this repo is for

- Reconstruct the actual debugging path
- Explain why the first seemingly-correct CCR setup still failed
- Show the final working direction
- Preserve a few sanitized config examples for future agents

## Final takeaway

The key fix was **not** "just add a transformer".

The actual working chain was:

1. Use CCR to intercept Claude Code requests
2. Rewrite image parts into text with a MiMo VLM request
3. Send the rewritten request to the **MiMo OpenAI-compatible endpoint**
4. Make sure `ccswitch` points Claude Code to the **local CCR URL**, not directly to MiMo

The main trap was treating MiMo's Anthropic route as the correct CCR upstream for this flow. In this case, that led to a bad transformer/protocol combination and a misleading local failure.

## Fast diagnosis

If you only need the shortest version:

| Symptom | Likely layer | What to check first |
|---|---|---|
| Direct MiMo curl works, local CCR fails | CCR upstream protocol mismatch | `docs/04-debugging-steps.md` Step 4-5 |
| Text works, images fail | Transformer path | `docs/04-debugging-steps.md` Step 6-7 |
| CCR is healthy, Claude Code still behaves like old setup | `ccswitch` / Claude entry route | `docs/04-debugging-steps.md` Step 8-9 |
| URL image fails but base64 image works | Upstream VLM URL fetch limitation | `docs/07-known-pitfalls.md` Pitfall 4 |

## Reading order

1. [docs/01-problem-scope.md](docs/01-problem-scope.md)
2. [docs/02-system-path.md](docs/02-system-path.md)
3. [docs/03-symptoms.md](docs/03-symptoms.md)
4. [docs/04-debugging-steps.md](docs/04-debugging-steps.md)
5. [docs/05-final-fix.md](docs/05-final-fix.md)
6. [docs/06-verification.md](docs/06-verification.md)
7. [docs/07-known-pitfalls.md](docs/07-known-pitfalls.md)

## Examples

Structural references, not machine-specific copies:

- [examples/ccr-config.example.json](examples/ccr-config.example.json) — CCR provider + transformer config
- [examples/claude-settings.example.json](examples/claude-settings.example.json) — Claude-side entry settings
- [examples/ccswitch-provider.example.md](examples/ccswitch-provider.example.md) — ccswitch provider entry
- [examples/mimo-vlm-transformer.example.js](examples/mimo-vlm-transformer.example.js) — image-rewrite transformer skeleton (incl. the `$ENV` key-resolution fix)

## Scope note

This repo only covers the MiMo-specific path we actually debugged:

- MiMo token plan base URLs
- CCR provider configuration
- a custom image rewrite transformer
- ccswitch/Claude Code entry routing

It intentionally does not try to generalize every possible Anthropic-compatible or OpenAI-compatible provider combination.

## Sanitization policy

This repo is prepared for sharing.

- all keys are placeholders
- no local user paths are included as operative config
- examples are structural references, not machine-specific copies

Before push, run one more secret scan anyway. This repo assumes "sanitized by default" but never "safe without verification".
