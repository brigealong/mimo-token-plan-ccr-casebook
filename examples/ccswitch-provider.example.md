# ccswitch Provider Example

Create a new Claude-side provider by copying the existing MiMo provider and then changing only the entry route first.

## Keep

- `ANTHROPIC_AUTH_TOKEN = tp-REDACTED`
- model defaults for MiMo

## Change

- `ANTHROPIC_BASE_URL = http://127.0.0.1:3456`

## Why

This provider is meant to send Claude Code traffic into local CCR.

The actual MiMo upstream call still happens inside CCR, using CCR's own provider config and transformer options.
