import { Router } from "express";
import Maintenance from "../models/Maintenance.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

router.post("/", protect, async (req, res) => {
  try {
    const maintenance = new Maintenance({
      equipmentName: req.body.equipmentName || req.body.assetName,
      description: req.body.description || req.body.issueDescription,
      maintenanceDate: req.body.maintenanceDate,
      performedBy: req.body.performedBy,
      status: req.body.status,
      notes: req.body.notes,
      createdBy: req.user.id,
      updatedBy: req.user.id,
    });
    await maintenance.save();
    res.status(201).json(maintenance);
  } catch (err) {
    res.status(400).json({ error: "Failed to save maintenance record" });
  }
});

//  Get records
router.get("/", protect, async (req, res) => {
  const query = req.user.role === "admin" ? {} : { createdBy: req.user.id };
  const records = await Maintenance.find(query).sort({ createdAt: -1 });
  res.json(records);
});

// ✅ Update status
router.patch("/:id/status", protect, adminOnly, async (req, res) => {
  const { status, notes } = req.body;
  const updated = await Maintenance.findByIdAndUpdate(
    req.params.id,
    { status, notes, updatedBy: req.user.id },
    { new: true }
  );
  res.json(updated);
});

export default router;
