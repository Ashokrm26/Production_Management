import React from "react";

export default function NotificationBell({
  count = 0,
  open = false,
  onToggle = () => {},
  items = [],
  onClose = () => {},
  title = "Notifications",
}) {
  return (
    <div style={{ position: "relative" }}>
      <button className="icon-btn" onClick={onToggle} aria-label="Notifications">
        🔔
        {count > 0 && (
          <span style={{
            position: "absolute", top: -6, right: -6,
            background: "tomato", color: "#fff",
            borderRadius: 12, padding: "1px 6px", fontSize: 12, fontWeight: 800
          }}>{count}</span>
        )}
      </button>

      {open && (
        <div
          className="card"
          style={{
            position: "absolute", right: 0, top: "125%",
            width: 320, maxWidth: "90vw", zIndex: 70,
          }}
        >
          <div style={{ fontWeight: 800, marginBottom: 8 }}>{title}</div>
          <div style={{ maxHeight: 320, overflowY: "auto" }}>
            {items.length === 0 ? (
              <div style={{ color: "var(--muted)" }}>No notifications.</div>
            ) : (
              items.map((n, i) => (
                <div key={i} style={{
                  padding: "8px 6px",
                  borderTop: i ? "1px solid var(--border)" : "none",
                  display: "grid", gap: 4
                }}>
                  <div style={{ fontWeight: 700 }}>{n.text}</div>
                  {n.sub && <div style={{ color: "var(--muted)", fontSize: 12 }}>{n.sub}</div>}
                  {n.when && <div style={{ color: "var(--muted)", fontSize: 11 }}>{n.when}</div>}
                </div>
              ))
            )}
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
            <button className="btn btn--ghost btn--sm" onClick={onClose}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
