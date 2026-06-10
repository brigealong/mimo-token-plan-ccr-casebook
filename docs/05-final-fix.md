# 05 Final Fix

## Final working idea

Use **one local CCR entry** and **two MiMo upstream uses**:

1. MiMo VLM for image description
2. MiMo main model for rewritten text-only completion

## Correct direction

### Claude-side entry

- `ANTHROPIC_BASE_URL = http://127.0.0.1:3456`

This ensures Claude Code enters the local route.

### CCR main provider

- `api_base_url = https://token-plan-cn.xiaomimimo.com/v1/chat/completions`
- transformer `use = ["OpenAI"]`

This ensures the main request uses MiMo's OpenAI-compatible path.

### Custom image rewrite transformer

- detect image parts in message content
- call MiMo VLM
- replace images with returned text descriptions
- forward rewritten request to the main provider

### ccswitch provider entry

Create a CCR-specific provider entry derived from the existing MiMo provider, but change the base URL to the local CCR URL.

## Why this works

The final design fixes two different classes of problem:

1. **Protocol compatibility problem**
   - solved by using the OpenAI-compatible MiMo endpoint for the CCR main provider

2. **Route bypass problem**
   - solved by making Claude Code enter local CCR instead of calling MiMo directly
