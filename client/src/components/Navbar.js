
import React, { useEffect, useState } from "react";
import NotificationBell from "./NotificationBell";
import ProfileMenu from "./ProfileMenu";
import api from "../api";

export default function Navbar({
  onLogout,
  onToggleSidebar,
  bellTitle = "Notifications",
  bellCount = 0,
  bellItems = [],
  onBellOpen = () => {},
  onBellClose = () => {},
}) {
  const [bellOpen, setBellOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [me, setMe] = useState(null);

  useEffect(() => {
    // Fetch current user once when navbar mounts
    (async () => {
      try {
        const { data } = await api.get("/auth/me");
        setMe(data);
      } catch (_) {}
    })();
  }, []);

  const toggleBell = () => {
    const next = !bellOpen;
    setBellOpen(next);
    next ? onBellOpen() : onBellClose();
    if (next) setProfileOpen(false);
  };

  const toggleProfile = () => {
    const next = !profileOpen;
    setProfileOpen(next);
    if (next) setBellOpen(false);
  };

  return (
    <div className="navbar" style={{ height: "var(--nav-h)" }}>
      <div className="navbar__row">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {onToggleSidebar && (
            <button className="icon-btn" onClick={onToggleSidebar} aria-label="Open menu">☰</button>
          )}
          <h2 className="navbar__brand">Production</h2>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <NotificationBell
            title={bellTitle}
            count={bellCount}
            items={bellItems}
            open={bellOpen}
            onToggle={toggleBell}
            onClose={() => setBellOpen(false)}
          />
          <ProfileMenu user={me} open={profileOpen} onToggle={toggleProfile} onLogout={onLogout} />
        </div>
      </div>
    </div>
  );
}
