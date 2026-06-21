import { Router } from "express";
import Skill from "../models/Skill.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/", async (_req, res, next) => {
  try {
    res.json(await Skill.find().sort({ order: 1, createdAt: 1 }));
  } catch (err) {
    next(err);
  }
});

router.post("/", requireAdmin, async (req, res, next) => {
  try {
    res.status(201).json(await Skill.create(clean(req.body)));
  } catch (err) {
    next(err);
  }
});

router.put("/:id", requireAdmin, async (req, res, next) => {
  try {
    const doc = await Skill.findByIdAndUpdate(req.params.id, clean(req.body), { new: true });
    if (!doc) return res.status(404).json({ error: "Not found" });
    res.json(doc);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    await Skill.findByIdAndDelete(req.params.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

function clean(b = {}) {
  return { group: b.group, items: b.items, order: Number(b.order) || 0 };
}

export default router;
