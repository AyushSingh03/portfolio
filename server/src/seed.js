import "dotenv/config";
import { connectDB } from "./config/db.js";
import Project from "./models/Project.js";
import Skill from "./models/Skill.js";

const projects = [
  { title: "Stockist Statement Automation", description: "End-to-end ETL pipeline that consolidates distributor statements (Excel/PDF/image) across 5 zones with ~99.5% accuracy.", tags: ["Python", "Pandas", "OCR", "ETL"], categories: ["python", "ai"], link: "https://github.com/AyushSingh03/stockist-statement-tool", order: 1 },
  { title: "Retail Sales & Insights Dashboard", description: "SQL analytics (CTEs, window functions) + a star-schema Power BI dashboard for revenue, margin and regional KPIs.", tags: ["PostgreSQL", "Power BI", "DAX"], categories: ["sql", "bi"], link: "https://github.com/AyushSingh03", order: 2 },
  { title: "Customer Churn Analysis", description: "Random Forest churn model with driver analysis and a ranked at-risk customer list for retention teams.", tags: ["Python", "Scikit-learn"], categories: ["python", "ai"], link: "https://github.com/AyushSingh03", order: 3 },
  { title: "Demand Forecasting & Inventory", description: "Holt's linear forecasting with backtested MAPE plus reorder-point and safety-stock recommendations.", tags: ["Python", "Statsmodels"], categories: ["python", "ai"], link: "https://github.com/AyushSingh03", order: 4 },
  { title: "E-Commerce Funnel & Cohort", description: "Conversion funnel and monthly cohort-retention analysis to find drop-offs and retention decay.", tags: ["SQL", "Python", "Plotly"], categories: ["sql", "python"], link: "https://github.com/AyushSingh03", order: 5 },
  { title: "A/B Testing Analysis", description: "Experiment analysis with two-proportion z-test, confidence intervals and a ship/no-ship recommendation.", tags: ["Python", "SciPy"], categories: ["python"], link: "https://github.com/AyushSingh03", order: 6 },
  { title: "Big Data Analysis with PySpark", description: "Distributed processing of 1M+ records using the PySpark DataFrame API, Spark SQL and window functions.", tags: ["PySpark", "Spark SQL"], categories: ["python", "sql"], link: "https://github.com/AyushSingh03", order: 7 },
  { title: "AI Document Intelligence", description: "MERN app that extracts structured fields from invoices with an LLM, plus a human-in-the-loop review screen.", tags: ["React", "Node", "MongoDB", "LLM"], categories: ["ai", "python"], link: "https://github.com/AyushSingh03", order: 8 },
  { title: "AI Analytics Platform", description: "Ask-your-data tool: upload a CSV, auto-profile it, and query it in plain English (NL to query spec).", tags: ["React", "Node", "MongoDB", "LLM"], categories: ["ai", "bi"], link: "https://github.com/AyushSingh03", order: 9 },
];

const skills = [
  { group: "SQL & Databases", items: "MySQL, PostgreSQL, Snowflake, Joins, CTEs, Window Functions", order: 1 },
  { group: "Programming", items: "Python, Pandas, NumPy, Scikit-learn, PySpark", order: 2 },
  { group: "BI & Visualization", items: "Power BI, DAX, Power Query, Excel, Plotly, Seaborn", order: 3 },
  { group: "Data & Analytics", items: "ETL, Data Modeling, KPI Reporting, Forecasting, A/B Testing", order: 4 },
  { group: "Web / AI", items: "Node.js, Express, React, MongoDB, REST APIs, LLM integration", order: 5 },
  { group: "Tools", items: "Git, GitHub, Azure (learning), Linux", order: 6 },
];

async function run() {
  await connectDB(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/portfolio");
  await Project.deleteMany({});
  await Skill.deleteMany({});
  await Project.insertMany(projects);
  await Skill.insertMany(skills);
  console.log(`Seeded ${projects.length} projects and ${skills.length} skill groups.`);
  process.exit(0);
}

run().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
