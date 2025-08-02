// import React from "react";
import api from "../api";

export default function MaintenanceList({ list, onStatusChange }) {
  const updateStatus = async (id, status) => {
    await api.patch(`/maintenance/${id}/status`, { status });
    if (onStatusChange) onStatusChange(); // trigger parent refresh
  };

  return (
    <div className="stack-16">
      <h2>Maintenance Records</h2>
      {list.map((m) => (
        <div key={m._id} className="card">
          <p><strong>Equipment:</strong> {m.equipmentName}</p>
          <p><strong>Description:</strong> {m.description}</p>
          <p><strong>Date:</strong> {new Date(m.maintenanceDate).toLocaleDateString()}</p>
          <p><strong>Status:</strong> {m.status}</p>
          {m.status !== "Completed" && (
            <button onClick={() => updateStatus(m._id, "Completed")}>
              Mark Completed
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
