// Falls back to these if the backend API is not reachable (e.g. static hosting).
const DEFAULT_PROJECTS = [
  { title: "Stockist Statement Automation", categories: ["python", "ai"], description: "End-to-end ETL pipeline that consolidates distributor statements (Excel/PDF/image) across 5 zones with ~99.5% accuracy.", tags: ["Python", "Pandas", "OCR", "ETL"], link: "https://github.com/AyushSingh03/stockist-statement-tool" },
  { title: "Retail Sales & Insights Dashboard", categories: ["sql", "bi"], description: "SQL analytics (CTEs, window functions) + a star-schema Power BI dashboard for revenue, margin and regional KPIs.", tags: ["PostgreSQL", "Power BI", "DAX"], link: "https://github.com/AyushSingh03" },
  { title: "Customer Churn Analysis", categories: ["python", "ai"], description: "Random Forest churn model with driver analysis and a ranked at-risk customer list.", tags: ["Python", "Scikit-learn"], link: "https://github.com/AyushSingh03" },
  { title: "Demand Forecasting & Inventory", categories: ["python", "ai"], description: "Holt's linear forecasting with backtested MAPE plus reorder-point and safety-stock recommendations.", tags: ["Python", "Statsmodels"], link: "https://github.com/AyushSingh03" },
  { title: "E-Commerce Funnel & Cohort", categories: ["sql", "python"], description: "Conversion funnel and monthly cohort-retention analysis to find drop-offs and retention decay.", tags: ["SQL", "Python", "Plotly"], link: "https://github.com/AyushSingh03" },
  { title: "A/B Testing Analysis", categories: ["python"], description: "Experiment analysis with z-test, confidence intervals and a ship/no-ship recommendation.", tags: ["Python", "SciPy"], link: "https://github.com/AyushSingh03" },
  { title: "Big Data Analysis with PySpark", categories: ["python", "sql"], description: "Distributed processing of 1M+ records using the PySpark DataFrame API and Spark SQL.", tags: ["PySpark", "Spark SQL"], link: "https://github.com/AyushSingh03" },
  { title: "AI Document Intelligence", categories: ["ai", "python"], description: "MERN app that extracts structured fields from invoices with an LLM and a review screen.", tags: ["React", "Node", "MongoDB", "LLM"], link: "https://github.com/AyushSingh03" },
  { title: "AI Analytics Platform", categories: ["ai", "bi"], description: "Ask-your-data tool: upload a CSV and query it in plain English.", tags: ["React", "Node", "MongoDB", "LLM"], link: "https://github.com/AyushSingh03" },
];

const DEFAULT_SKILLS = [
  { group: "SQL & Databases", items: "MySQL, PostgreSQL, Snowflake, Joins, CTEs, Window Functions" },
  { group: "Programming", items: "Python, Pandas, NumPy, Scikit-learn, PySpark" },
  { group: "BI & Visualization", items: "Power BI, DAX, Power Query, Excel, Plotly, Seaborn" },
  { group: "Data & Analytics", items: "ETL, Data Modeling, KPI Reporting, Forecasting, A/B Testing" },
  { group: "Web / AI", items: "Node.js, Express, React, MongoDB, REST APIs, LLM integration" },
  { group: "Tools", items: "Git, GitHub, Azure (learning), Linux" },
];

let allProjects = [];

async function loadData() {
  allProjects = await fetchOr("/api/projects", DEFAULT_PROJECTS);
  const skills = await fetchOr("/api/skills", DEFAULT_SKILLS);
  renderProjects("all");
  renderSkills(skills);
}

async function fetchOr(url, fallback) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("bad status");
    const data = await res.json();
    return Array.isArray(data) && data.length ? data : fallback;
  } catch {
    return fallback;
  }
}

function renderProjects(filter) {
  const grid = document.getElementById("projectGrid");
  grid.innerHTML = "";
  allProjects
    .filter((p) => filter === "all" || (p.categories || []).includes(filter))
    .forEach((p, i) => {
      const el = document.createElement("article");
      el.className = "proj";
      const tags = (p.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("");
      const link = p.link
        ? `<a class="link" href="${esc(p.link)}" target="_blank" rel="noopener">View on GitHub →</a>`
        : "";
      el.innerHTML = `
        <span class="num">// ${String(i + 1).padStart(2, "0")}</span>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.description || "")}</p>
        <div class="tags">${tags}</div>
        ${link}`;
      grid.appendChild(el);
    });
}

function renderSkills(skills) {
  const grid = document.getElementById("skillsGrid");
  if (!grid) return;
  grid.innerHTML = skills
    .map(
      (s) =>
        `<div class="skill-group"><h3>${esc(s.group)}</h3><p>${esc(s.items)}</p></div>`
    )
    .join("");
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])
  );
}

// Filters
document.getElementById("filters").addEventListener("click", (e) => {
  if (!e.target.matches(".chip")) return;
  document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
  e.target.classList.add("active");
  renderProjects(e.target.dataset.filter);
});

// Animated KPI counters
function animateCounters() {
  document.querySelectorAll(".kpi-val").forEach((el) => {
    const target = +el.dataset.count;
    const suffix = el.dataset.suffix || "";
    let cur = 0;
    const step = Math.max(1, Math.ceil(target / 40));
    const tick = () => {
      cur = Math.min(target, cur + step);
      el.textContent = cur + suffix;
      if (cur < target) requestAnimationFrame(tick);
    };
    tick();
  });
}

// Sample BI-style chart
function drawChart() {
  const ctx = document.getElementById("trendChart");
  if (!ctx || !window.Chart) return;
  const labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        { label: "Sales", data: [42, 48, 45, 53, 58, 62, 60, 67, 71, 69, 75, 82],
          borderColor: "#2dd4bf", backgroundColor: "rgba(45,212,191,.12)", fill: true, tension: .4, pointRadius: 0 },
        { label: "Target", data: [40, 44, 48, 52, 56, 60, 64, 68, 70, 72, 74, 78],
          borderColor: "#3b82f6", borderDash: [6, 4], fill: false, tension: .4, pointRadius: 0 },
      ],
    },
    options: {
      responsive: true,
      plugins: { legend: { labels: { color: "#8b97a7", boxWidth: 12 } } },
      scales: {
        x: { ticks: { color: "#8b97a7" }, grid: { color: "#222a37" } },
        y: { ticks: { color: "#8b97a7" }, grid: { color: "#222a37" } },
      },
    },
  });
}

document.getElementById("year").textContent = new Date().getFullYear();
loadData();
animateCounters();
drawChart();
