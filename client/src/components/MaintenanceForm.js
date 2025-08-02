import React, { useState } from "react";
import api from "../api";

const defaultForm = {
  equipmentName: "",
  description: "",
  maintenanceDate: "",
  performedBy: "",
  status: "Pending",
  notes: "",
};

export default function MaintenanceForm({ onSaved }) {
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/maintenance", form);
      setForm(defaultForm);
      if (onSaved) onSaved(); // notify parent
    } catch (err) {
      alert("Failed to save maintenance record");
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="card stack-16" style={{ maxWidth: "810px" }}>
      <div className="stack-8">
        <input
          className="input"
          name="equipmentName"
          placeholder="Equipment Name"
          value={form.equipmentName}
          onChange={handleChange}
          required
        />
        <textarea
          className="input"
          name="description"
          placeholder="Issue Description"
          value={form.description}
          onChange={handleChange}
          required
        />
        <input
          type="date"
          className="input"
          name="maintenanceDate"
          value={form.maintenanceDate}
          onChange={handleChange}
          required
        />
        <input
          className="input"
          name="performedBy"
          placeholder="Performed By"
          value={form.performedBy}
          onChange={handleChange}
          required
        />
        <select className="select" name="status" value={form.status} onChange={handleChange}>
          <option value="Pending">Pending</option>
          <option value="Completed">Completed</option>
        </select>
        <textarea
          className="input"
          name="notes"
          placeholder="Notes"
          value={form.notes}
          onChange={handleChange}
        />
        <button className="btn btn--primary" type="submit" disabled={loading}>
          {loading ? "Saving..." : "Save Record"}
        </button>
      </div>
    </form>
  );
}
