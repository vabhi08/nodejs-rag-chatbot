const API_KEY = process.env.GEMINI_API_KEY;
const BASE = "https://generativelanguage.googleapis.com/v1/models";

export async function embedText(text) {
  const res = await fetch(
    `${BASE}/gemini-embedding-001:embedContent?key=${API_KEY}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: { parts: [{ text }] },
      }),
    },
  );

  const data = await res.json();

  if (!res.ok) throw new Error(JSON.stringify(data));
  return data.embedding.values;
}

export async function generateAnswer(content, question) {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completion", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: "llama-3.1-8b-instant",
      message: [
        {
          role: "system",
          content:
            "You are a helpful assistant. Answer the question using only the context provided. If the context does not contain enough information, say so clearly.",
        },
        {
          role: "user",
          content: `Context:\n${context}\n\nQuestion:${question}`,
        },
      ],
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(JSON.stringify(data));
  return data.choices[0].message.content;
}
