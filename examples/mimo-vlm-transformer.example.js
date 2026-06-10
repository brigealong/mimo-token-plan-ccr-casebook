// mimo-vlm-transformer.example.js
//
// Sanitized skeleton of the custom CCR transformer used in this case.
// It is a STRUCTURAL reference, not a drop-in production plugin.
//
// Job of this transformer:
//   1. detect image parts in the outgoing request
//   2. send each image to the MiMo VLM for a text description
//   3. replace the image part with that text
//   4. forward a text-only request to the main provider
//
// The two non-obvious points this case actually got wrong:
//   - `$ENV_NAME` style option values must be resolved at runtime,
//     otherwise the literal string "$MIMO_API_KEY" is sent as the key.
//   - image detection must cover BOTH the OpenAI shape (`image_url`)
//     and the Anthropic shape (`type: "image"` + `source`).

// Resolve a "$ENV_NAME" option into its real environment value.
// If the value is not in $NAME form, it is returned unchanged.
// THIS is the fix for Step 6 in docs/04-debugging-steps.md.
function resolveOption(value) {
  if (typeof value === "string" && value.startsWith("$")) {
    const envName = value.slice(1);
    const resolved = process.env[envName];
    if (!resolved) {
      throw new Error(`mimo-vlm: env var ${envName} is not set`);
    }
    return resolved;
  }
  return value;
}

// Return true if a single content part carries an image.
function isImagePart(part) {
  if (!part || typeof part !== "object") return false;
  // OpenAI-compatible shape
  if (part.type === "image_url" && part.image_url && part.image_url.url) {
    return true;
  }
  // Anthropic shape
  if (part.type === "image" && part.source) {
    return true;
  }
  return false;
}

// Normalize either shape into a single image reference string the VLM accepts.
function toImageRef(part) {
  if (part.type === "image_url") {
    return part.image_url.url; // may be a data: URL or a remote URL
  }
  // Anthropic base64 source -> data URL
  const { media_type, data } = part.source;
  return `data:${media_type};base64,${data}`;
}

// Ask the MiMo VLM to describe one image, return plain text.
async function describeImage({ imageRef, vlmApiBase, vlmApiKey, vlmModel, prompt }) {
  const res = await fetch(`${vlmApiBase}/chat/completions`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${vlmApiKey}`,
    },
    body: JSON.stringify({
      model: vlmModel,
      max_tokens: 512,
      messages: [
        {
          role: "user",
          content: [
            { type: "image_url", image_url: { url: imageRef } },
            { type: "text", text: prompt },
          ],
        },
      ],
    }),
  });

  if (!res.ok) {
    // A remote-URL image can fail here even when base64 works,
    // because the VLM cannot fetch the remote resource.
    // See docs/07-known-pitfalls.md Pitfall 4.
    throw new Error(`mimo-vlm: VLM call failed with ${res.status}`);
  }

  const json = await res.json();
  return json.choices?.[0]?.message?.content ?? "";
}

// CCR transformer entry point. `options` comes from the config file.
module.exports = {
  name: "mimo-vlm",
  async transformRequestIn(request, options = {}) {
    const vlmApiBase = resolveOption(options.vlm_api_base);
    const vlmApiKey = resolveOption(options.vlm_api_key);
    const vlmModel = resolveOption(options.vlm_model) || "mimo-v2.5";
    const prompt =
      options.prompt ||
      "Please describe this image in detail for a downstream text-only model.";

    for (const message of request.messages || []) {
      if (!Array.isArray(message.content)) continue;

      const newContent = [];
      for (const part of message.content) {
        if (!isImagePart(part)) {
          newContent.push(part);
          continue;
        }
        const description = await describeImage({
          imageRef: toImageRef(part),
          vlmApiBase,
          vlmApiKey,
          vlmModel,
          prompt,
        });
        newContent.push({
          type: "text",
          text: `[image description]\n${description}`,
        });
      }
      message.content = newContent;
    }

    return request;
  },
};
