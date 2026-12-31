import { mkdirSync, writeFileSync } from "node:fs";

function json(name, method, path, body, status) {
  const item = {
    name,
    request: { method, header: [], url: `{{baseUrl}}${path}` },
    event: [],
  };
  if (body) {
    item.request.header.push({ key: "Content-Type", value: "application/json" });
    item.request.body = { mode: "raw", raw: JSON.stringify(body, null, 2) };
  }
  if (status) {
    item.event.push({
      listen: "test",
      script: {
        type: "text/javascript",
        exec: [`pm.test("Status is ${status}", () => pm.response.to.have.status(${status}));`],
      },
    });
  }
  return item;
}

const loginAdmin = () =>
  json("Login as admin (200)", "POST", "/api/auth/login", { email: "{{adminEmail}}", password: "{{adminPassword}}" }, 200);
const loginStudent = () =>
  json("Login as student (200)", "POST", "/api/auth/login", { email: "{{studentEmail}}", password: "{{studentPassword}}" }, 200);

const challengeForm = {
  name: "Create challenge (run twice with the same date: 201 then 409)",
  request: {
    method: "POST",
    header: [],
    url: "{{baseUrl}}/api/challenges",
    body: {
      mode: "formdata",
      formdata: [
        { key: "title", value: "Postman challenge", type: "text" },
        { key: "subject", value: "Python", type: "text" },
        { key: "description", value: "What does len([1, 2, 3]) return?", type: "text" },
        { key: "difficulty", value: "easy", type: "text" },
        { key: "correct_answer", value: "3", type: "text" },
        { key: "options", value: "2\n3\n4", type: "text" },
        { key: "available_on", value: "2027-02-01", type: "text" },
      ],
    },
  },
};

const samplePlan = {
  title: "Sample Roadmap",
  goal: "Python",
  daily_minutes: 60,
  duration_days: 14,
  summary: "A small sample plan for testing.",
  weeks: [
    { title: "Week 1 - Basics", topics: ["Variables", "Loops"] },
    { title: "Week 2 - Functions", topics: ["Functions", "Lists"] },
  ],
};

const collection = {
  info: {
    name: "GrindZone Sprint 6",
    description:
      "Bans, appeals, AI study planner and AI challenge draft. Postman keeps the login cookie, so the last login decides who you are. Fill adminPassword, studentPassword, targetUserId (the student to ban), appealId and scheduleId in the collection variables.",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
  },
  variable: [
    { key: "baseUrl", value: "http://localhost:8000" },
    { key: "adminEmail", value: "playpoint125654@gmail.com" },
    { key: "adminPassword", value: "" },
    { key: "studentEmail", value: "blox@gmail.com" },
    { key: "studentPassword", value: "" },
    { key: "targetUserId", value: "12" },
    { key: "appealId", value: "" },
    { key: "scheduleId", value: "" },
  ],
  item: [
    {
      name: "1. Ban and appeal",
      item: [
        loginAdmin(),
        json("List users (200)", "GET", "/api/users", null, 200),
        json("Ban user (200)", "PATCH", "/api/users/{{targetUserId}}/ban", { reason: "Breaking the rules in Postman test" }, 200),
        json("Ban again (409 already banned)", "PATCH", "/api/users/{{targetUserId}}/ban", { reason: "Breaking the rules in Postman test" }, 409),
        loginStudent(),
        json("Banned student calls a normal route (403)", "GET", "/api/goals", null, 403),
        json("Send appeal (201)", "POST", "/api/appeals", { message: "Please unban me, I will follow the rules." }, 201),
        json("Send second appeal (409 pending)", "POST", "/api/appeals", { message: "Please unban me, I will follow the rules." }, 409),
        json("My appeals (200)", "GET", "/api/appeals/mine", null, 200),
        loginAdmin(),
        json("All appeals, copy an id into appealId (200)", "GET", "/api/appeals", null, 200),
        json("Approve appeal (200)", "PATCH", "/api/appeals/{{appealId}}", { decision: "approve", note: "Welcome back" }, 200),
        json("Unban user (200)", "PATCH", "/api/users/{{targetUserId}}/unban", null),
      ],
    },
    {
      name: "2. AI study planner (student)",
      item: [
        loginStudent(),
        json("Generate plan (200, if the days list is rejected copy it from the Network tab)", "POST", "/api/schedules/generate", {
          goal: "Learn Python",
          details: "",
          daily_minutes: 60,
          duration_days: 14,
          level: "Beginner",
          days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
        }, 200),
        json("Save plan (201, copy id into scheduleId)", "POST", "/api/schedules", { title: "Sample Roadmap", plan: samplePlan }, 201),
        json("My saved plans (200)", "GET", "/api/schedules", null, 200),
        json("Delete plan (200)", "DELETE", "/api/schedules/{{scheduleId}}", null, 200),
      ],
    },
    {
      name: "3. Admin challenges and AI draft",
      item: [
        loginAdmin(),
        json("AI challenge draft (200)", "POST", "/api/ai/challenge-draft", { topic: "Python lists", difficulty: "easy" }, 200),
        json("AI draft without topic (400)", "POST", "/api/ai/challenge-draft", { topic: "" }, 400),
        challengeForm,
      ],
    },
  ],
};

mkdirSync("postman", { recursive: true });
writeFileSync("postman/GrindZone-Sprint6.postman_collection.json", JSON.stringify(collection, null, 2));
console.log("Wrote postman/GrindZone-Sprint6.postman_collection.json");