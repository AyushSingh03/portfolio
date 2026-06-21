import { Router } from "express";

const router = Router();

// Lets the admin panel verify the password before showing the dashboard.
router.post("/login", (req, res) => {
  if (!process.env.ADMIN_TOKEN) {
    return res.status(500).json({ error: "ADMIN_TOKEN not configured" });
  }
  if (req.body.token === process.env.ADMIN_TOKEN) {
    return res.json({ ok: true });
  }
  res.status(401).json({ error: "Wrong password" });
});

export default router;
