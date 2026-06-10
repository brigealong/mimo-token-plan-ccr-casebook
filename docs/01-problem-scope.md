# 01 Problem Scope

This case started from a narrow but stubborn symptom:

- MiMo text requests worked
- MiMo image-bearing Claude Code requests did not
- a plain MiMo direct API call could succeed
- the same logical request routed through CCR could still fail

## Goal

Build a local route where Claude Code can keep using MiMo, but image inputs are rewritten into text before the final model call.

## Why this case is special

The failure was not just "image not supported".

The actual chain had four moving pieces:

1. `Claude Code`
2. `ccswitch`
3. `CCR`
4. `mimo-vlm-transformer`

That means one symptom could come from multiple layers:

- Claude Code may still be bypassing CCR
- CCR may be talking to the wrong upstream protocol
- the transformer may be receiving the wrong key or the wrong provider assumptions
- MiMo may accept one endpoint shape and reject another

## Success condition

The case is only considered fixed when all of the following are true:

- local CCR health is normal
- pure text requests through local CCR return `200`
- image-bearing requests trigger the rewrite transformer
- rewritten requests still reach MiMo successfully
- Claude Code is routed to `http://127.0.0.1:3456`, not directly to MiMo
