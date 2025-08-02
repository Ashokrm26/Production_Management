import { Router } from "express";
import User from "../models/User.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

// Admin: list all users
router.get("/", protect, adminOnly, async (_req, res) => {
  const users = await User.find().select("-password");
  res.json(users);
});

// Admin: update a user
router.put("/:id", protect, adminOnly, async (req, res) => {
  const { name, email, role } = req.body;
  const user = await User.findByIdAndUpdate(
    req.params.id, { name, email, role }, { new: true }
  ).select("-password");
  res.json(user);
});

router.get("/", protect, adminOnly, async (req, res) => {
  const { q } = req.query;
  const filter = {};
  if (q && q.trim()) {
    const r = new RegExp(q.trim(), "i");
    filter.$or = [{ name: r }, { email: r }, { role: r }];
  }
  const users = await User.find(filter).select("-password").sort({ createdAt: -1 });
  res.json(users);
});

// Admin: delete user
router.delete("/:id", protect, adminOnly, async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});

export default router;
