import { AppError } from "./AppError.js";

const BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";
const FALLBACK_MODEL = "gemini-flash-lite-latest";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// One request to one model. Returns { response } or { failed: true } for network problems.
async function requestGemini(model, key, prompt) {
  try {
    const response = await fetch(`${BASE_URL}/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.7 },
      }),
      signal: AbortSignal.timeout(25000),
    });
    return { response };
  } catch (error) {
    const reason = error.cause?.code ?? error.cause?.message ?? error.message;
    console.error(`Gemini fetch failed (${model}, ${error.name}): ${reason}`);
    return { failed: true };
  }
}

// Sends one prompt to Gemini and returns the JSON it answers with.
// If Gemini is overloaded it tries again, then falls back to a lighter model.
export async function askGeminiJson(prompt) {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) {
    throw new AppError("AI is not set up yet (missing GEMINI_API_KEY)", 503);
  }
  const primary = process.env.GEMINI_MODEL?.trim() || "gemini-flash-latest";
  const attempts = [primary, primary, FALLBACK_MODEL];

  let response = null;
  let lastProblem = "busy";

  for (let i = 0; i < attempts.length; i++) {
    const result = await requestGemini(attempts[i], key, prompt);

    if (result.failed) {
      lastProblem = "network";
    } else if (result.response.ok) {
      response = result.response;
      break;
    } else {
      const status = result.response.status;
      const detail = await result.response.text().catch(() => "");
      console.error(`Gemini error ${status} (model ${attempts[i]}):`, detail.slice(0, 300));
      if (status === 400 || status === 401 || status === 403) {
        throw new AppError("The AI key was rejected. Check GEMINI_API_KEY in backend/.env", 502);
      }
      lastProblem = status === 429 ? "limit" : "busy";
    }

    if (i < attempts.length - 1) await sleep(1500);
  }

  if (!response) {
    if (lastProblem === "limit") {
      throw new AppError("The AI free limit was reached. Wait a minute and try again.", 429);
    }
    if (lastProblem === "network") {
      throw new AppError("Could not reach the AI service. Check your internet and try again.", 502);
    }
    throw new AppError("The AI is overloaded right now. Please try again in a minute.", 502);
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
    console.error("Gemini sent text that is not JSON:", text.slice(0, 200));
    throw new AppError("The AI sent back something unreadable. Try again.", 502);
  }
}