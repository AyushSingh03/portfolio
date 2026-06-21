// Admin panel logic: login, then CRUD for projects and skills.
const $ = (id) => document.getElementById(id);
let token = localStorage.getItem("admin_token") || "";

// ---------- Auth ----------
async function login(tok) {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: tok }),
  });
  return res.ok;
}

function showDash() {
  $("login").style.display = "none";
  $("dash").style.display = "grid";
  $("logoutBtn").style.display = "inline-block";
  loadProjects();
  loadSkills();
}

$("loginBtn").onclick = async () => {
  const tok = $("token").value.trim();
  $("loginErr").textContent = "";
  if (await login(tok)) {
    token = tok;
    localStorage.setItem("admin_token", tok);
    showDash();
  } else {
    $("loginErr").textContent = "Wrong password.";
  }
};

$("logoutBtn").onclick = () => {
  localStorage.removeItem("admin_token");
  location.reload();
};

// Auto-login if a token is already saved
if (token) login(token).then((ok) => (ok ? showDash() : localStorage.removeItem("admin_token")));

// ---------- Helpers ----------
function authHeaders() {
  return { "Content-Type": "application/json", "x-admin-token": token };
}
async function api(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: authHeaders(),
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok && res.status !== 204) throw new Error((await res.json()).error || "Request failed");
  return res.status === 204 ? null : res.json();
}

// ---------- Projects ----------
async function loadProjects() {
  const list = await fetch("/api/projects").then((r) => r.json());
  $("projList").innerHTML = list
    .map(
      (p) => `
      <div class="item">
        <div class="info">
          <strong>${escapeHtml(p.title)}</strong>
          <span>${escapeHtml((p.tags || []).join(", "))} · order ${p.order}</span>
        </div>
        <div class="actions">
          <button class="mini edit" data-id="${p._id}">Edit</button>
          <button class="mini del" data-id="${p._id}">Delete</button>
        </div>
      </div>`
    )
    .join("");

  $("projList").querySelectorAll(".edit").forEach((b) => {
    b.onclick = () => fillProject(list.find((x) => x._id === b.dataset.id));
  });
  $("projList").querySelectorAll(".del").forEach((b) => {
    b.onclick = async () => {
      if (confirm("Delete this project?")) {
        await api("DELETE", `/api/projects/${b.dataset.id}`);
        loadProjects();
      }
    };
  });
}

function fillProject(p) {
  $("projId").value = p._id;
  $("projTitle").value = p.title || "";
  $("projLink").value = p.link || "";
  $("projDesc").value = p.description || "";
  $("projTags").value = (p.tags || []).join(", ");
  $("projCats").value = (p.categories || []).join(", ");
  $("projOrder").value = p.order || 0;
  $("projSubmit").textContent = "Update project";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

$("projForm").onsubmit = async (e) => {
  e.preventDefault();
  const id = $("projId").value;
  const body = {
    title: $("projTitle").value.trim(),
    link: $("projLink").value.trim(),
    description: $("projDesc").value.trim(),
    tags: $("projTags").value,
    categories: $("projCats").value,
    order: $("projOrder").value,
  };
  try {
    if (id) await api("PUT", `/api/projects/${id}`, body);
    else await api("POST", "/api/projects", body);
    resetProject();
    loadProjects();
  } catch (err) {
    alert(err.message);
  }
};

function resetProject() {
  $("projForm").reset();
  $("projId").value = "";
  $("projSubmit").textContent = "Add project";
}
$("projReset").onclick = resetProject;

// ---------- Skills ----------
async function loadSkills() {
  const list = await fetch("/api/skills").then((r) => r.json());
  $("skillList").innerHTML = list
    .map(
      (s) => `
      <div class="item">
        <div class="info">
          <strong>${escapeHtml(s.group)}</strong>
          <span>${escapeHtml(s.items)} · order ${s.order}</span>
        </div>
        <div class="actions">
          <button class="mini edit" data-id="${s._id}">Edit</button>
          <button class="mini del" data-id="${s._id}">Delete</button>
        </div>
      </div>`
    )
    .join("");

  $("skillList").querySelectorAll(".edit").forEach((b) => {
    b.onclick = () => fillSkill(list.find((x) => x._id === b.dataset.id));
  });
  $("skillList").querySelectorAll(".del").forEach((b) => {
    b.onclick = async () => {
      if (confirm("Delete this skill group?")) {
        await api("DELETE", `/api/skills/${b.dataset.id}`);
        loadSkills();
      }
    };
  });
}

function fillSkill(s) {
  $("skillId").value = s._id;
  $("skillGroup").value = s.group || "";
  $("skillItems").value = s.items || "";
  $("skillOrder").value = s.order || 0;
  $("skillSubmit").textContent = "Update skill group";
}

$("skillForm").onsubmit = async (e) => {
  e.preventDefault();
  const id = $("skillId").value;
  const body = {
    group: $("skillGroup").value.trim(),
    items: $("skillItems").value.trim(),
    order: $("skillOrder").value,
  };
  try {
    if (id) await api("PUT", `/api/skills/${id}`, body);
    else await api("POST", "/api/skills", body);
    resetSkill();
    loadSkills();
  } catch (err) {
    alert(err.message);
  }
};

function resetSkill() {
  $("skillForm").reset();
  $("skillId").value = "";
  $("skillSubmit").textContent = "Add skill group";
}
$("skillReset").onclick = resetSkill;

function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])
  );
}
