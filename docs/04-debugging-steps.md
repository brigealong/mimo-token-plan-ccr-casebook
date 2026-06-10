# 04 Debugging Steps

This section is the main case record. It follows the order that actually helped.

## Step 1: Confirm the official token plan URLs

Do not start by trusting memory.

Check the MiMo token plan console and record the base URLs shown there.

The important observation from this case was:

- OpenAI-compatible base: `https://token-plan-cn.xiaomimimo.com/v1`
- Anthropic base: `https://token-plan-cn.xiaomimimo.com/anthropic`

That gave us two candidate directions, but it did **not** yet tell us which one CCR should use.

## Step 2: Separate "direct upstream works" from "CCR route works"

Test the upstream directly first.

If the direct request to MiMo works, then the problem is no longer "bad key" or "no access" by default. It becomes a routing or protocol problem.

This case used that separation to avoid wasting time on key rotation.

## Step 3: Test the first intuitive CCR design

The intuitive setup was:

- CCR provider points to the MiMo Anthropic route
- CCR uses its Anthropic transformer
- the custom plugin rewrites images before forwarding

This looked reasonable but failed locally.

Why it mattered:

- it proved that "official Anthropic URL exists" is not enough
- it exposed that CCR's internal assumptions about this path were still wrong for this case

## Step 4: Stop treating the Anthropic route as the only correct upstream

The turning point was realizing the CCR provider path behaves more like a final request target than a neutral protocol base in this flow.

In practice, the failing setup caused:

- MiMo to return Anthropic-style JSON successfully upstream
- CCR's transformer chain to process that response in the wrong compatibility path
- a local `500 provider_error`

That is why this case could fail even though the upstream looked healthy.

## Step 5: Switch the CCR main provider to the MiMo OpenAI-compatible endpoint

This was the actual fix direction:

- set CCR provider `api_base_url` to  
  `https://token-plan-cn.xiaomimimo.com/v1/chat/completions`
- set CCR provider transformer to `OpenAI`

This changed the compatibility assumption at the correct layer.

After that, local text requests through CCR returned `200`.

## Step 6: Fix the plugin's key resolution behavior

The custom plugin originally read `vlm_api_key` too literally.

If the option value remained a string like `$MIMO_API_KEY`, the plugin could fail to use the real runtime key.

The working adjustment was:

- resolve `$ENV_NAME` style values at runtime
- use the environment variable value instead of the raw string

This solved a separate but real failure source in the image-rewrite path.

## Step 7: Verify with base64 image input, not only with URL images

A URL image can fail because the upstream VLM cannot fetch that remote resource.

That is a different problem from local image rewriting.

The useful verification in this case was:

- test a base64 inline image
- verify that the plugin replaces the image with text
- verify that the rewritten request reaches the final model successfully

This proved the core workflow was working.

## Step 8: Inspect the Claude-side entry route

After CCR and the transformer were already healthy, the next question was:

Is Claude Code actually using CCR?

The answer in this case was initially "no", because the Claude settings still pointed directly to the MiMo Anthropic base URL.

That meant the route could still bypass the repaired CCR entirely.

## Step 9: Move the ccswitch-managed provider entry to local CCR

The Claude-side provider needed to point to:

- `http://127.0.0.1:3456`

not to:

- `https://token-plan-cn.xiaomimimo.com/anthropic`

Only after this change does Claude Code actually take the repaired local route.
