import fs from "node:fs";
import path from "node:path";

const BASE = "{{baseUrl}}";

function url(pathText) {
  const clean = pathText.replace(/^\//, "");
  return { raw: `${BASE}/${clean}`, host: [BASE], path: clean.split("/") };
}

const text = (key, value) => ({ key, value, type: "text" });
const file = (key, description) => ({ key, type: "file", src: [], description });

function request({ name, method = "GET", path: route, expect, json, form, note, save }) {
  const item = { name, request: { method, header: [], url: url(route) } };
  if (note) item.request.description = note;
  if (json) {
    item.request.header.push({ key: "Content-Type", value: "application/json" });
    item.request.body = {
      mode: "raw",
      raw: JSON.stringify(json, null, 2),
      options: { raw: { language: "json" } },
    };
  }
  if (form) item.request.body = { mode: "formdata", formdata: form };
  const exec = [
    `pm.test("Status is ${expect}", function () { pm.response.to.have.status(${expect}); });`,
  ];
  if (save) exec.push(save);
  item.event = [{ listen: "test", script: { type: "text/javascript", exec } }];
  return item;
}

const folder = (name, description, item) => ({ name, description, item });

function goalRequests() {
  const routeFile = path.resolve("backend", "src", "routes", "goalRoutes.js");
  if (!fs.existsSync(routeFile)) return [];
  const source = fs.readFileSync(routeFile, "utf8");
  const items = [];
  const pattern = /router\.(get|post|put|patch|delete)\(\s*"([^"]*)"/g;
  for (const match of source.matchAll(pattern)) {
    const method = match[1].toUpperCase();
    const sub = match[2] === "/" ? "" : match[2].replace(":id", "{{goalId}}");
    const hasBody = method === "POST" || method === "PUT" || method === "PATCH";
    items.push(
      request({
        name: `${method} /api/goals${sub}`,
        method,
        path: `/goals${sub}`,
        expect: method === "POST" ? 201 : 200,
        json: hasBody ? { title: "Finish DBMS chapter 3" } : undefined,
        note: hasBody
          ? "Log in as a student first. Add any other goal fields your form uses."
          : "Log in first.",
        save:
          method === "POST"
            ? 'const body = pm.response.json(); const goal = body.goal || body; if (goal && goal.id) pm.collectionVariables.set("goalId", goal.id);'
            : undefined,
      }),
    );
  }
  return items;
}

const collection = {
  info: {
    name: "GrindZone API",
    description:
      "All GrindZone endpoints. Postman keeps the login cookie, so log in as a student or admin first (Auth folder). Change the variables on the collection's Variables tab.",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
  },
  variable: [
    { key: "baseUrl", value: "http://localhost:8000/api" },
    { key: "studentName", value: "Postman Student" },
    { key: "studentEmail", value: "postman.student@test.com" },
    { key: "studentPassword", value: "Postman#12345" },
    { key: "adminEmail", value: "your-admin@email.com" },
    { key: "adminPassword", value: "change-me" },
    { key: "challengeId", value: "1" },
    { key: "goalId", value: "1" },
    { key: "correctAnswer", value: "Earth" },
  ],
  item: [
    folder("Health", "Is the server up?", [
      request({ name: "Health check", path: "/health", expect: 200 }),
    ]),

    folder("Auth", "Register is multipart/form-data. Pick a JPG, PNG or WebP under 2 MB for avatar.", [
      request({
        name: "Register student (with picture)",
        method: "POST",
        path: "/auth/register",
        expect: 201,
        form: [
          text("name", "{{studentName}}"),
          text("email", "{{studentEmail}}"),
          text("password", "{{studentPassword}}"),
          file("avatar", "Choose a JPG, PNG or WebP image under 2 MB"),
        ],
      }),
      request({
        name: "Register without picture (400)",
        method: "POST",
        path: "/auth/register",
        expect: 400,
        form: [
          text("name", "No Picture"),
          text("email", "nopicture@test.com"),
          text("password", "Postman#12345"),
        ],
      }),
      request({
        name: "Register with a PDF or text file as picture (400)",
        method: "POST",
        path: "/auth/register",
        expect: 400,
        note: "Choose a .pdf or .txt file for avatar. Also try a .txt renamed to .png (error: file content does not match its type).",
        form: [
          text("name", "Bad File"),
          text("email", "badfile@test.com"),
          text("password", "Postman#12345"),
          file("avatar", "Choose a PDF, a .txt, or a fake .png"),
        ],
      }),
      request({
        name: "Register with an email that already exists (409)",
        method: "POST",
        path: "/auth/register",
        expect: 409,
        form: [
          text("name", "{{studentName}}"),
          text("email", "{{studentEmail}}"),
          text("password", "{{studentPassword}}"),
          file("avatar", "Choose a JPG, PNG or WebP image under 2 MB"),
        ],
      }),
      request({
        name: "Login student",
        method: "POST",
        path: "/auth/login",
        expect: 200,
        json: { email: "{{studentEmail}}", password: "{{studentPassword}}" },
      }),
      request({
        name: "Login with wrong password (401)",
        method: "POST",
        path: "/auth/login",
        expect: 401,
        json: { email: "{{studentEmail}}", password: "wrong-password" },
      }),
      request({
        name: "Login admin",
        method: "POST",
        path: "/auth/login",
        expect: 200,
        json: { email: "{{adminEmail}}", password: "{{adminPassword}}" },
      }),
      request({ name: "Me (who am I)", path: "/auth/me", expect: 200 }),
      request({ name: "Logout", method: "POST", path: "/auth/logout", expect: 200 }),
    ]),

    folder("Profile (uploads)", "Change or remove the profile picture. Log in first.", [
      request({
        name: "Change profile picture",
        method: "PUT",
        path: "/profile/avatar",
        expect: 200,
        form: [file("avatar", "Choose a JPG, PNG or WebP image under 2 MB")],
      }),
      request({
        name: "Change picture with no file (400)",
        method: "PUT",
        path: "/profile/avatar",
        expect: 400,
        form: [],
      }),
      request({
        name: "Remove picture as student (403)",
        method: "DELETE",
        path: "/profile/avatar",
        expect: 403,
        note: "Students must keep a picture. Log in as student first.",
      }),
      request({
        name: "Remove picture as admin (200)",
        method: "DELETE",
        path: "/profile/avatar",
        expect: 200,
        note: "Log in as admin first. Admins may remove their picture.",
      }),
    ]),

    folder("Goals", "Created from backend/src/routes/goalRoutes.js. Students create and edit their own goals; admin can read all and delete any.", goalRequests()),

    folder("Users (admin only)", "", [
      request({ name: "List users as admin (200)", path: "/users", expect: 200, note: "Log in as admin first." }),
      request({ name: "List users as student (403)", path: "/users", expect: 403, note: "Log in as student first." }),
    ]),

    folder("Challenges", "Admin creates, edits and deletes. Students answer. The correct answer is never sent to students.", [
      request({
        name: "List challenges",
        path: "/challenges",
        expect: 200,
        save: 'const list = pm.response.json().challenges; if (list && list.length) pm.collectionVariables.set("challengeId", list[0].id);',
        note: "Admin sees correct_answer and completions. Students see options and attempts_left, never the answer.",
      }),
      request({ name: "Get one challenge", path: "/challenges/{{challengeId}}", expect: 200 }),
      request({
        name: "Create challenge (admin)",
        method: "POST",
        path: "/challenges",
        expect: 201,
        note: "Log in as admin. attachment is optional (image or PDF up to 5 MB). options: one per line.",
        form: [
          text("title", "Which planet do we live on?"),
          text("subject", "GK"),
          text("description", "Pick the planet where humans live."),
          text("difficulty", "easy"),
          text("xp_reward", "10"),
          text("coin_reward", "5"),
          text("correct_answer", "Earth"),
          text("options", "Mars\nEarth\nVenus"),
          file("attachment", "Optional image or PDF"),
        ],
        save: 'pm.collectionVariables.set("challengeId", pm.response.json().challenge.id);',
      }),
      request({
        name: "Create challenge without an answer (400)",
        method: "POST",
        path: "/challenges",
        expect: 400,
        form: [
          text("title", "No answer here"),
          text("subject", "GK"),
          text("description", "This one has no correct answer set."),
        ],
      }),
      request({
        name: "Create challenge, answer not in options (400)",
        method: "POST",
        path: "/challenges",
        expect: 400,
        form: [
          text("title", "Bad options"),
          text("subject", "GK"),
          text("description", "The answer is not one of the options."),
          text("correct_answer", "Jupiter"),
          text("options", "Mars\nEarth\nVenus"),
        ],
      }),
      request({
        name: "Update challenge (admin)",
        method: "PUT",
        path: "/challenges/{{challengeId}}",
        expect: 200,
        form: [
          text("title", "Which planet do we live on? (edited)"),
          text("subject", "GK"),
          text("description", "Pick the planet where humans live."),
          text("difficulty", "easy"),
          text("xp_reward", "10"),
          text("coin_reward", "5"),
          text("correct_answer", "Earth"),
          text("options", "Mars\nEarth\nVenus"),
        ],
      }),
      request({
        name: "Create challenge as student (403)",
        method: "POST",
        path: "/challenges",
        expect: 403,
        note: "Log in as student first.",
        form: [text("title", "Not allowed"), text("subject", "GK")],
      }),
      request({
        name: "Submit a wrong answer (200, correct false)",
        method: "POST",
        path: "/challenges/{{challengeId}}/answer",
        expect: 200,
        note: "Log in as student. Three wrong tries lock the challenge (403).",
        json: { answer: "Mars" },
        save: 'pm.test("Answer is marked wrong", function () { pm.expect(pm.response.json().correct).to.eql(false); });',
      }),
      request({
        name: "Submit an empty answer (400)",
        method: "POST",
        path: "/challenges/{{challengeId}}/answer",
        expect: 400,
        json: { answer: "" },
      }),
      request({
        name: "Submit the correct answer (200, pays XP and coins)",
        method: "POST",
        path: "/challenges/{{challengeId}}/answer",
        expect: 200,
        json: { answer: "{{correctAnswer}}" },
        save: 'pm.test("Answer is marked correct", function () { pm.expect(pm.response.json().correct).to.eql(true); });',
      }),
      request({
        name: "Submit again after completing (409)",
        method: "POST",
        path: "/challenges/{{challengeId}}/answer",
        expect: 409,
        json: { answer: "{{correctAnswer}}" },
      }),
      request({
        name: "Submit an answer as admin (403)",
        method: "POST",
        path: "/challenges/{{challengeId}}/answer",
        expect: 403,
        note: "Log in as admin first.",
        json: { answer: "Earth" },
      }),
      request({
        name: "Delete challenge (admin)",
        method: "DELETE",
        path: "/challenges/{{challengeId}}",
        expect: 200,
        note: "Log in as admin. The attached file is deleted too.",
      }),
    ]),
  ],
};

const output = path.resolve("docs", "postman", "GrindZone.postman_collection.json");
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, JSON.stringify(collection, null, 2) + "\n");

const count = collection.item.reduce((sum, group) => sum + group.item.length, 0);
console.log(`Wrote ${count} requests to docs/postman/GrindZone.postman_collection.json`);