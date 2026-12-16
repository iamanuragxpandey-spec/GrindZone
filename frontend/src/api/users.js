import { api } from "./api.js";

export function getUsers() {
  return api("/users");
}