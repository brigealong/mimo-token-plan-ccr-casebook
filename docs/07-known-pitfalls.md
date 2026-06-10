# 07 Known Pitfalls

## Pitfall 1: "Official Anthropic base exists, so CCR should use it"

Not necessarily in this case.

The existence of MiMo's Anthropic base URL did not mean that the chosen CCR transformer/protocol path was correct for this workflow.

## Pitfall 2: "CCR is fixed, so Claude Code is fixed"

False if `ccswitch` still points Claude Code directly to MiMo.

## Pitfall 3: "Text through CCR works, therefore images work too"

False. The image rewrite path has separate moving parts:

- transformer trigger
- VLM call
- image replacement
- final forward after rewrite

## Pitfall 4: "Image URL failure means the whole rewrite design is broken"

Not necessarily.

In this case, a remote image URL could fail because MiMo VLM could not fetch that URL. Base64 inline images remained the more reliable verification target.

## Pitfall 5: "A key problem must be solved by rotating the key"

Direct upstream success and local-router failure often mean the real problem is routing or compatibility, not credentials.
