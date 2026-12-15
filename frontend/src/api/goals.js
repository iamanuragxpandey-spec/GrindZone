import { api } from "./api.js";

export function getGoals() {
  return api("/goals");
}

export function createGoal(data) {
  return api("/goals", { method: "POST", body: data });
}

export function updateGoal(id, data) {
  return api(`/goals/${id}`, { method: "PUT", body: data });
}

export function deleteGoal(id) {
  return api(`/goals/${id}`, { method: "DELETE" });
}