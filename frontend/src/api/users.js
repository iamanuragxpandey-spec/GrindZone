import { api } from "./api.js";

export function getUsers() {
  return api("/users");
}

export function banUser(id, reason) {
  return api(`/users/${id}/ban`, { method: "PATCH", body: { reason } });
}

export function unbanUser(id) {
  return api(`/users/${id}/unban`, { method: "PATCH" });
}