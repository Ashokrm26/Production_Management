import React from "react";

export default function Sidebar({ title = "Menu", items = [], current, onSelect, isOpen, onClose }) {
  return (
    <>
      {/* Backdrop only on mobile when open */}
      {isOpen && <div className="backdrop" onClick={onClose} />}

      <aside className={`sidebar ${isOpen ? "sidebar--open" : ""}`}>
        <div className="sidebar__header">{title}</div>
        <nav className="sidebar__nav">
          {items.map((it) => (
            <button
              key={it.key}
              className={`sidebar__item ${current === it.key ? "sidebar__item--active" : ""}`}
              onClick={() => { onSelect(it.key); onClose && onClose(); }}
            >
              {it.label}
            </button>
          ))}
        </nav>
      </aside>
    </>
  );
}
