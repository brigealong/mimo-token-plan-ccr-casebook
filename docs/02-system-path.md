# 02 System Path

## Intended final path

```text
Claude Code
  -> ccswitch-managed Claude settings
  -> local CCR (127.0.0.1:3456)
  -> custom image rewrite transformer
  -> MiMo VLM call for image description
  -> rewritten text-only request
  -> MiMo main model
```

## Important boundary

There are two different directions that must not be confused:

### A. Claude Code -> CCR

This is the **entry route**.

It is controlled by the Claude-side settings that `ccswitch` writes, especially:

- `ANTHROPIC_BASE_URL`
- `ANTHROPIC_AUTH_TOKEN`

If this still points to MiMo directly, then CCR is not even in the path.

### B. CCR -> MiMo

This is the **upstream route**.

It is controlled by CCR's own provider config and the transformer options:

- main provider `api_base_url`
- main provider `api_key`
- transformer `vlm_api_base`
- transformer `vlm_api_key`

This is where the protocol mismatch happened in the original failing setup.

## Core insight

One of the easiest mistakes in this case is assuming that "Claude settings are updated" means "CCR is now being used".

That is false unless the Claude-side base URL actually points at the local CCR address.
