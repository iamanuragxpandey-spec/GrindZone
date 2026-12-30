import { api } from "./api.js";

export const generateSchedule = (input) =>
  api("/schedules/generate", { method: "POST", body: input });

export const saveSchedule = (title, plan) =>
  api("/schedules", { method: "POST", body: { title, plan } });

export const getSchedules = () => api("/schedules");

export const deleteSchedule = (id) => api(`/schedules/${id}`, { method: "DELETE" });