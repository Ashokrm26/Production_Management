import mongoose from "mongoose";

const maintenanceSchema = new mongoose.Schema(
  {
  equipmentName: { type: String, required: true },
  description: { type: String },
  maintenanceDate: { type: Date, required: true },
  performedBy: { type: String, required: true },
  status: { type: String, enum: ["Pending", "Completed"], default: "Pending" },
  notes: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
},
  { timestamps: true }
);

const Maintenance = mongoose.model("Maintenance", maintenanceSchema);
export default Maintenance;