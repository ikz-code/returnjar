const encoder = new TextEncoder();

function bytesToHex(bytes) {
  return Array.from(new Uint8Array(bytes), (value) => value.toString(16).padStart(2, "0")).join("");
}

async function signRequest(secret, timestamp, alias, raw) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const prefix = encoder.encode(`${timestamp}.${alias}.`);
  const payload = new Uint8Array(prefix.length + raw.byteLength);
  payload.set(prefix);
  payload.set(new Uint8Array(raw), prefix.length);
  return `v1=${bytesToHex(await crypto.subtle.sign("HMAC", key, payload))}`;
}

export default {
  async email(message, env) {
    if (!env.GMAIL_FORWARD_TO) {
      throw new Error("Gmail forwarding destination is not configured");
    }

    // Cloudflare's raw MIME stream is single-use. Buffer it once.
    const raw = await new Response(message.raw).arrayBuffer();
    const recipient = String(message.to || "").trim().toLowerCase();
    const separator = recipient.lastIndexOf("@");
    const alias = separator > 0 ? recipient.slice(0, separator) : "";
    const domain = separator > 0 ? recipient.slice(separator + 1) : "";

    if (
      domain === String(env.EMAIL_DOMAIN || "returnjar.com").toLowerCase() &&
      /^[a-z0-9_-]{8,64}$/i.test(alias)
    ) {
      try {
        const timestamp = String(Math.floor(Date.now() / 1000));
        const signature = await signRequest(env.INGEST_SIGNING_KEY, timestamp, alias, raw);
        const response = await fetch(
          `${env.BACKEND_URL.endsWith("/") ? env.BACKEND_URL.slice(0, -1) : env.BACKEND_URL}/api/inbound/email/${encodeURIComponent(alias)}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "message/rfc822",
              "X-Returnjar-Timestamp": timestamp,
              "X-Returnjar-Signature": signature,
            },
            body: raw,
          },
        );
        if (!response.ok) console.error("ReturnJar email import failed", response.status);
      } catch (error) {
        console.error("ReturnJar email import request failed", error instanceof Error ? error.message : "unknown error");
      }
    }

    // Preserve the existing Gmail catch-all behavior for all inbound mail.
    await message.forward(env.GMAIL_FORWARD_TO);
  },
};
