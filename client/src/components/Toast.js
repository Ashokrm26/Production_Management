import React, { useEffect } from "react";

export default function Toast({ open, message, type = "success", onClose, duration = 2500 }) {
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(onClose, duration);
    return () => clearTimeout(t);
  }, [open, duration, onClose]);

  if (!open) return null;

  const bg = type === "success" ? "rgba(16,185,129,.95)"
           : type === "error" ? "rgba(239,68,68,.95)"
           : "rgba(59,130,246,.95)";

  return (
    <div style={{
      position: "fixed", right: 16, bottom: 16, zIndex: 80,
      background: bg, color: "#fff",
      boxShadow: "0 10px 30px rgba(0,0,0,.18)",
      padding: "10px 14px", borderRadius: 12, fontWeight: 700
    }}>
      {message}
    </div>
  );
}
