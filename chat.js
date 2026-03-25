export default async function handler(req, res) {
  // ── CORS Headers — allow requests from any frontend ──
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Browser sends OPTIONS preflight first — just respond OK
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  // Only allow POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed. Use POST." });
  }

  const { messages } = req.body;

  // Validate request body
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({
      error: "Invalid request. Provide a non-empty 'messages' array.",
      example: {
        messages: [{ role: "user", content: "Hello!" }],
      },
    });
  }

  // Validate each message has role + content
  const isValid = messages.every(
    (m) =>
      typeof m === "object" &&
      ["user", "assistant", "system"].includes(m.role) &&
      typeof m.content === "string" &&
      m.content.trim().length > 0
  );

  if (!isValid) {
    return res.status(400).json({
      error:
        "Each message must have a valid 'role' (user/assistant/system) and non-empty 'content' string.",
    });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res
      .status(500)
      .json({ error: "Server misconfiguration: OPENAI_API_KEY is not set." });
  }

  try {
    const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages,
        max_tokens: 1024,
        temperature: 0.7,
      }),
    });

    if (!openaiRes.ok) {
      const errData = await openaiRes.json().catch(() => ({}));
      console.error("OpenAI error:", errData);
      return res.status(openaiRes.status).json({
        error: "OpenAI API error.",
        detail: errData?.error?.message || "Unknown error from OpenAI.",
      });
    }

    const data = await openaiRes.json();
    const reply = data.choices?.[0]?.message?.content ?? "";

    return res.status(200).json({
      reply,
      usage: data.usage,
      model: data.model,
    });
  } catch (err) {
    console.error("Unexpected error:", err);
    return res.status(500).json({ error: "Internal server error." });
  }
}
