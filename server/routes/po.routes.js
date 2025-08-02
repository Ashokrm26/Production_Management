import { Router } from "express";
import PurchaseOrder from "../models/PurchaseOrder.js";
import { protect, adminOnly } from "../middleware/auth.js";
import { createPOPdfStream } from "../utils/pdf.js";

const router = Router();

const makeFingerprintQuery = (data, userId) => ({
  createdBy: userId,
  itemName: data.itemName,
  quantity: data.quantity,
  price: data.price,
  vendor: data.vendor,
  deliveryDate: data.deliveryDate,
  shippingAddress: data.shippingAddress,
  paymentTerms: data.paymentTerms,
  department: data.department,
  requestedBy: data.requestedBy,
  status: "Pending",
});

// Create PO (user) with a 30s idempotency window to avoid accidental duplicates
router.post("/", protect, async (req, res) => {
  try {
    const data = req.body;

    // 30s window: if an identical Pending PO exists from same user, return it
    const windowMs = 30 * 1000;
    const since = new Date(Date.now() - windowMs);

    const fingerprint = makeFingerprintQuery(data, req.user.id);
    const existing = await PurchaseOrder.findOne({
      ...fingerprint,
      createdAt: { $gte: since },
    });

    if (existing) {
      // Return existing record (idempotent response)
      return res.status(200).json(existing);
    }

    const po = await PurchaseOrder.create({ ...data, createdBy: req.user.id });
    res.status(201).json(po);
  } catch (err) {
    console.error("Create PO error:", err);
    res.status(500).json({ message: "Failed to create purchase order" });
  }
});

// Get POs (admin gets all, user gets own) with sorting + optional filters
// Query params:
//   ?status=Pending|Approved|Rejected
//   ?q=text   (matches id, itemName, vendor)
router.get("/", protect, async (req, res) => {
  try {
    const { status, q } = req.query;

    const baseQuery =
      req.user.role === "admin" ? {} : { createdBy: req.user.id };

    if (status && ["Pending", "Approved", "Rejected"].includes(status)) {
      baseQuery.status = status;
    }

    // Lightweight text search on a few fields
    let mongoQuery = PurchaseOrder.find(baseQuery)
      .sort({ createdAt: -1 }) // newest first
      .populate("createdBy", "name email");

    if (q && q.trim()) {
      const text = q.trim();
      // If q looks like an ObjectId prefix, match _id startsWith
      const idRegex = new RegExp("^" + text);
      const regex = new RegExp(text, "i");
      mongoQuery = PurchaseOrder.find({
        ...baseQuery,
        $or: [
          { _id: { $regex: idRegex } },
          { itemName: regex },
          { vendor: regex },
        ],
      })
        .sort({ createdAt: -1 })
        .populate("createdBy", "name email");
    }

    const list = await mongoQuery.lean();
    res.json(list);
  } catch (err) {
    console.error("Get POs error:", err);
    res.status(500).json({ message: "Failed to fetch purchase orders" });
  }
});

// Admin: edit a PO (fields)
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const updated = await PurchaseOrder.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedBy: req.user.id },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  } catch (err) {
    console.error("Update PO error:", err);
    res.status(500).json({ message: "Failed to update purchase order" });
  }
});

// Admin: set status (approve/reject/pending)
router.patch("/:id/status", protect, adminOnly, async (req, res) => {
  try {
    const { status, adminNotes = "" } = req.body;
    const allowed = ["Pending", "Approved", "Rejected"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    const updated = await PurchaseOrder.findByIdAndUpdate(
      req.params.id,
      { status, adminNotes, updatedBy: req.user.id },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  } catch (err) {
    console.error("Set PO status error:", err);
    res.status(500).json({ message: "Failed to update status" });
  }
});

router.get("/purchaseorders", async (req, res) => {
  const orders = await PurchaseOrder.find({ status: "Pending" }); // or similar
  res.json(orders);
});

// Admin or PO owner: download PDF (only after approved)
router.get("/:id/pdf", protect, async (req, res) => {
  try {
    const po = await PurchaseOrder.findById(req.params.id).populate(
      "createdBy",
      "name email"
    );
    if (!po) return res.status(404).json({ message: "Not found" });

    if (po.status !== "Approved") {
      return res.status(409).json({ message: "PO not approved yet" });
    }

    const isAdmin = req.user.role === "admin";
    const isOwner = String(po.createdBy?._id) === String(req.user.id);

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ message: "Forbidden" });
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=PO_${po._id}.pdf`
    );
    const doc = createPOPdfStream(po);
    doc.pipe(res);
    doc.end();
  } catch (err) {
    console.error("Download PDF error:", err);
    res.status(500).json({ message: "Failed to generate PDF" });
  }
});

// GET /api/purchase-orders?page=1&limit=5
router.get("/", async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const skip = (page - 1) * limit;

  try {
    const orders = await PurchaseOrder.find().skip(skip).limit(limit).sort({ createdAt: -1 });
    const total = await PurchaseOrder.countDocuments();
    res.json({ orders, total });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch purchase orders" });
  }
});


export default router;
