import { Router } from "express";
import Project from "../models/Project.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

// Public: list projects
router.get("/", async (_req, res, next) => {
  try {
    res.json(await Project.find().sort({ order: 1, createdAt: 1 }));
  } catch (err) {
    next(err);
  }
});

// Admin: create
router.post("/", requireAdmin, async (req, res, next) => {
  try {
    res.status(201).json(await Project.create(clean(req.body)));
  } catch (err) {
    next(err);
  }
});

// Admin: update
router.put("/:id", requireAdmin, async (req, res, next) => {
  try {
    const doc = await Project.findByIdAndUpdate(req.params.id, clean(req.body), { new: true });
    if (!doc) return res.status(404).json({ error: "Not found" });
    res.json(doc);
  } catch (err) {
    next(err);
  }
});

// Admin: delete
router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

function clean(b = {}) {
  return {
    title: b.title,
    description: b.description,
    link: b.link,
    order: Number(b.order) || 0,
    tags: toArray(b.tags),
    categories: toArray(b.categories).map((c) => c.toLowerCase()),
  };
}
function toArray(v) {
  if (Array.isArray(v)) return v.map((s) => String(s).trim()).filter(Boolean);
  return String(v || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export default router;
