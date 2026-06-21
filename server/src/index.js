import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import projectRoutes from "./routes/projects.js";
import skillRoutes from "./routes/skills.js";
import authRoutes from "./routes/auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, "../../public");

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// API
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/skills", skillRoutes);

// Serve the static site (public/) including admin.html
app.use(express.static(PUBLIC_DIR));

app.use((err, _req, res, _next) => {
  console.error(err.message);
  res.status(err.status || 500).json({ error: err.message });
});

const PORT = process.env.PORT || 5000;
const URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/portfolio";

connectDB(URI)
  .then(() =>
    app.listen(PORT, () => {
      console.log(`Site:  http://localhost:${PORT}`);
      console.log(`Admin: http://localhost:${PORT}/admin.html`);
    })
  )
  .catch((err) => {
    console.error("Failed to start:", err.message);
    process.exit(1);
  });
