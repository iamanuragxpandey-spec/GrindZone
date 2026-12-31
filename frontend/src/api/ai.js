import { api } from "./api.js";

export function generateChallengeDraft(topic, difficulty) {
  return api("/ai/challenge-draft", { method: "POST", body: { topic, difficulty } });
}