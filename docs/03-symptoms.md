# 03 Symptoms

These were the signals that mattered.

## Symptom 1: Claude Code with images failed, text did not

This suggested the issue was not a total account or model access failure.

It pointed toward one of these:

- MiMo rejecting image-bearing requests at the gateway layer
- the rewrite layer not being applied
- the rewritten request not being routed correctly afterward

## Symptom 2: Direct upstream curl worked, but local CCR still failed

This ruled out a simple "token is wrong" explanation.

If a direct call to the upstream endpoint returns `200`, but the local router returns `404` or `500`, then the local route is doing something materially different:

- wrong upstream URL shape
- wrong protocol transformer
- altered request body
- altered headers

## Symptom 3: Plugin logs showed image detection, but end-to-end still was not fixed

This meant the transformer hook existed and was running, but the failure was still farther down the chain.

That is an important debugging checkpoint:

- image interception success does **not** imply end-to-end route success

## Symptom 4: Claude settings still pointed to MiMo Anthropic URL

This was the ccswitch-specific clue.

Even after CCR itself was fixed, Claude Code could still bypass CCR entirely if:

- `ANTHROPIC_BASE_URL` remained `https://token-plan-cn.xiaomimimo.com/anthropic`

That is why a route fix and an entry fix were both required.
