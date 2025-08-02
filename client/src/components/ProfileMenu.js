import React from "react";

export default function ProfileMenu({ user, open, onToggle, onLogout }) {
  const initials = (user?.name || "U")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div style={{ position: "relative" }}>
      <button className="icon-btn" onClick={onToggle} aria-label="Profile">
        <span style={{
          display: "inline-grid", placeItems: "center",
          width: 28, height: 28, borderRadius: "50%",
          background: "#475569", color: "#fff", fontWeight: 800
        }}>
          {initials}
        </span>
      </button>

      {open && (
        <div
          className="card"
          style={{
            position: "absolute", right: 0, top: "125%",
            width: 280, maxWidth: "90vw", zIndex: 70,
          }}
        >
          <div style={{ fontWeight: 800, marginBottom: 8 }}>Profile</div>
          <div className="stack-16">
            <div>
              <div style={{ fontSize: 18, fontWeight: 800 }}>{user?.name || "-"}</div>
              <div style={{ color: "var(--muted)", fontSize: 13 }}>{user?.email || "—"}</div>
              <div style={{ marginTop: 4, fontSize: 12 }}>
                <span className="badge" style={{ background: "#e5edff", color: "#1e40af" }}>
                  {user?.role || "-"}
                </span>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <button className="btn btn--danger btn--sm" onClick={onLogout}>Logout</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
