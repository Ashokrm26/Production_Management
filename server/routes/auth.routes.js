import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { protect, adminOnly } from "../middleware/auth.js";
// import { protect } from "../middleware/auth.js";

const router = Router();

// Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) {
    return res.status(400).json({ message: "Invalid credentials" });
  }
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES || "1d",
  });
  res.json({ token, role: user.role, name: user.name });
});

// Admin creates users
router.post("/register", protect, adminOnly, async (req, res) => {
  const { name, email, password, role = "user" } = req.body;
  const exists = await User.findOne({ email });
  if (exists) return res.status(400).json({ message: "Email already in use" });
  const user = await User.create({ name, email, password, role });
  res.status(201).json({ id: user._id, name: user.name, email: user.email, role: user.role });
});

router.get("/me", protect, async (req, res) => {
  const user = await User.findById(req.user.id).select("name email role");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
});

export default router;
