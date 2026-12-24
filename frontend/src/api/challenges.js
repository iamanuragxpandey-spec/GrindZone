import { api } from "./api.js";

export const getChallenges = () => api("/challenges");

export const createChallenge = (formData) =>
  api("/challenges", { method: "POST", body: formData });

export const updateChallenge = (id, formData) =>
  api(`/challenges/${id}`, { method: "PUT", body: formData });

export const deleteChallenge = (id) => api(`/challenges/${id}`, { method: "DELETE" });

export const completeChallenge = (id) =>
  api(`/challenges/${id}/complete`, { method: "POST" });