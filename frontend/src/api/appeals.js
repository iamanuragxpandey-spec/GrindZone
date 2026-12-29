import { api } from "./api.js";

export const sendAppeal = (message) => api("/appeals", { method: "POST", body: { message } });

export const getMyAppeals = () => api("/appeals/mine");

export const getAllAppeals = () => api("/appeals");

export const reviewAppeal = (id, decision, note) =>
  api(`/appeals/${id}`, { method: "PATCH", body: { decision, note } });