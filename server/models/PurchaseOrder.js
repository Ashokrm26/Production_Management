import mongoose from "mongoose";

const purchaseOrderSchema = new mongoose.Schema(
  {
    itemName: { type: String, required: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true },
    vendor: { type: String, required: true },
    deliveryDate: { type: Date, required: true },
    shippingAddress: { type: String, required: true },
    paymentTerms: { type: String, required: true },
    department: { type: String, required: true },
    requestedBy: { type: String, required: true },
    notes: { type: String, default: "" },

    status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
    adminNotes: { type: String, default: "" },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

purchaseOrderSchema.index({ createdAt: -1 });
purchaseOrderSchema.index({ createdBy: 1, createdAt: -1 });
purchaseOrderSchema.index({ itemName: "text", vendor: "text" }); // for text search, optional

export default mongoose.model("PurchaseOrder", purchaseOrderSchema);
