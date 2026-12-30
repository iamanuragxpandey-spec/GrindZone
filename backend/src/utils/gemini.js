import { AppError } from "./AppError.js";

const BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";

// Sends one prompt to Gemini and returns the JSON it answers with.
export async function askGeminiJson(prompt) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new AppError("AI is not set up yet (missing GEMINI_API_KEY)", 503);
  }
  const model = process.env.GEMINI_MODEL || "gemini-flash-latest";

  let response;
  try {
    response = await fetch(`${BASE_URL}/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.7 },
      }),
      signal: AbortSignal.timeout(45000),
    });
  } catch {
    throw new AppError("Could not reach the AI service. Try again.", 502);
  }

  if (response.status === 429) {
    throw new AppError("The AI is busy right now (free limit). Wait a minute and try again.", 429);
  }
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.error(`Gemini error ${response.status} (model ${model}):`, detail.slice(0, 300));
    throw new AppError("The AI service failed. Try again later.", 502);
  }

  const data = await response.json();
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  const text = parts
    .filter((part) => part.text && !part.thought)
    .map((part) => part.text)
    .join("")
    .trim();
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");

  try {
    return JSON.parse(cleaned);
  } catch {
    throw new AppError("The AI sent back something unreadable. Try again.", 502);
  }
}