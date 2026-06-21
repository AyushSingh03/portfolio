// Integration test: boots the API against an in-memory MongoDB and exercises
// auth + project/skill CRUD. Run: node test_e2e.mjs   (dev-only, not shipped)
import { MongoMemoryServer } from "mongodb-memory-server";
import { spawn } from "node:child_process";

const mongo = await MongoMemoryServer.create();
const uri = mongo.getUri();
const PORT = 5099;
const TOKEN = "test-secret";

const child = spawn("node", ["src/index.js"], {
  env: { ...process.env, MONGODB_URI: uri, PORT: String(PORT), ADMIN_TOKEN: TOKEN },
  stdio: ["ignore", "pipe", "pipe"],
});
child.stdout.on("data", (d) => process.stdout.write("[srv] " + d));
child.stderr.on("data", (d) => process.stderr.write("[srv-err] " + d));

const base = `http://localhost:${PORT}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitUp() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`${base}/api/health`);
      if (r.ok) return;
    } catch {}
    await sleep(250);
  }
  throw new Error("server did not start");
}

let pass = 0, fail = 0;
function check(name, cond) {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}`);
  cond ? pass++ : fail++;
}

try {
  await waitUp();

  // health
  check("health ok", (await (await fetch(`${base}/api/health`)).json()).status === "ok");

  // login wrong / right
  const bad = await fetch(`${base}/api/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: "nope" }) });
  check("login rejects wrong password", bad.status === 401);
  const good = await fetch(`${base}/api/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: TOKEN }) });
  check("login accepts correct password", good.ok);

  const H = { "Content-Type": "application/json", "x-admin-token": TOKEN };

  // create without token -> 401
  const noAuth = await fetch(`${base}/api/projects`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: "x" }) });
  check("create blocked without token", noAuth.status === 401);

  // create project
  const created = await (await fetch(`${base}/api/projects`, { method: "POST", headers: H, body: JSON.stringify({ title: "Test Project", description: "desc", tags: "Python, SQL", categories: "python, sql", link: "https://x", order: 1 }) })).json();
  check("project created", created._id && created.tags.length === 2 && created.categories.includes("python"));

  // list (public)
  const list = await (await fetch(`${base}/api/projects`)).json();
  check("project appears in public list", list.some((p) => p._id === created._id));

  // update
  const upd = await (await fetch(`${base}/api/projects/${created._id}`, { method: "PUT", headers: H, body: JSON.stringify({ title: "Updated", tags: "Python", categories: "python", order: 2 }) })).json();
  check("project updated", upd.title === "Updated");

  // skill create + list
  const skill = await (await fetch(`${base}/api/skills`, { method: "POST", headers: H, body: JSON.stringify({ group: "SQL", items: "MySQL, PostgreSQL", order: 1 }) })).json();
  check("skill created", skill._id && skill.group === "SQL");
  const skills = await (await fetch(`${base}/api/skills`)).json();
  check("skill appears in list", skills.length === 1);

  // delete project
  const del = await fetch(`${base}/api/projects/${created._id}`, { method: "DELETE", headers: H });
  check("project deleted", del.status === 204);
  const after = await (await fetch(`${base}/api/projects`)).json();
  check("project gone after delete", !after.some((p) => p._id === created._id));

  // static site served
  const page = await fetch(`${base}/index.html`);
  check("static index.html served", page.ok);
  const admin = await fetch(`${base}/admin.html`);
  check("static admin.html served", admin.ok);

  console.log(`\n${pass} passed, ${fail} failed`);
} catch (e) {
  console.error("ERROR:", e.message);
  fail++;
} finally {
  child.kill();
  await mongo.stop();
  process.exit(fail ? 1 : 0);
}
