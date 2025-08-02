import React, { useEffect, useMemo, useState } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import PurchaseOrderForm from "./PurchaseOrderForm";
import { exportToCSV } from "../utils/csv";
import api from "../api";

const lsKeyMap = "poStatusMap";         // id -> status (for change detection)
const lsKeyNotifs = "userNotifItems";   // cached notifications array
const POLL_MS = 15000;

export default function UserDashboard({ onLogout }) {
  // Sidebar / tab state
  const [tab, setTab] = useState("create-po"); // "create-po" | "my-pos"
  const [open, setOpen] = useState(false);

  // Data
  const [pos, setPos] = useState([]);

  // Notifications (bell)
  const [notifs, setNotifs] = useState([]);
  const [unread, setUnread] = useState(0);

  // Filters for the table
  const [q, setQ] = useState("");
  const [fStatus, setFStatus] = useState("All");

  const items = [
    { key: "create-po", label: "Create PO" },
    { key: "my-pos",    label: "My Purchase Orders" },
  ];

  // Load POs for current user, track status changes for notifications
  const loadPOs = async () => {
    const { data } = await api.get("/pos"); // user gets only their POs
    setPos(data);

    // build notifications if Approved/Rejected changed
    const prevMap = JSON.parse(localStorage.getItem(lsKeyMap) || "{}");
    const nextMap = { ...prevMap };
    const newNotifs = [];

    data.forEach((p) => {
      const prev = prevMap[p._id];
      if (prev && prev !== p.status && (p.status === "Approved" || p.status === "Rejected")) {
        newNotifs.push({
          text: `PO ${p._id.slice(0,8)} ${p.status}`,
          sub: `${p.itemName} • Qty ${p.quantity}`,
          when: new Date().toLocaleString(),
        });
      }
      nextMap[p._id] = p.status;
    });

    if (newNotifs.length) {
      const arr = [...newNotifs, ...notifs].slice(0, 20);
      setNotifs(arr);
      setUnread((u) => u + newNotifs.length);
      localStorage.setItem(lsKeyNotifs, JSON.stringify(arr));
    }
    localStorage.setItem(lsKeyMap, JSON.stringify(nextMap));
  };

  useEffect(() => {
    const cached = JSON.parse(localStorage.getItem(lsKeyNotifs) || "[]");
    if (cached.length) setNotifs(cached);
    loadPOs();
    const iv = setInterval(loadPOs, POLL_MS);
    return () => clearInterval(iv);
    // eslint-disable-next-line
  }, []);

  // Bell open = mark notifications as read
  const onBellOpen = () => setUnread(0);

  // Derived lists and KPIs
  const filtered = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return pos.filter(p => {
      const okStatus = fStatus === "All" || p.status === fStatus;
      const hay = `${p._id} ${p.itemName} ${p.vendor}`.toLowerCase();
      const okQ = !ql || hay.includes(ql);
      return okStatus && okQ;
    });
  }, [pos, q, fStatus]);

  const kpis = useMemo(() => ({
    pending:  pos.filter(p => p.status === "Pending").length,
    approved: pos.filter(p => p.status === "Approved").length,
    rejected: pos.filter(p => p.status === "Rejected").length,
    total:    pos.length,
  }), [pos]);

  const exportPOs = () => {
    const rows = filtered.map(p => ({
      id: p._id,
      item: p.itemName,
      quantity: p.quantity,
      price: p.price,
      vendor: p.vendor,
      status: p.status,
      createdAt: new Date(p.createdAt).toLocaleString(),
    }));
    exportToCSV("my-purchase-orders.csv", rows);
  };

  // Download PDF for the current user's own approved PO
  const downloadPDF = async (id) => {
    try {
      const res = await api.get(`/pos/${id}/pdf`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url; a.download = `PO_${id}.pdf`; a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      const msg = err?.response?.data?.message || "Unable to download PDF.";
      alert(msg);
    }
  };

  return (
    <>
      <Navbar
        onLogout={onLogout}
        onToggleSidebar={() => setOpen(true)}
        bellTitle="PO Updates"
        bellCount={unread}
        bellItems={notifs}
        onBellOpen={onBellOpen}
        onBellClose={() => {}}
      />

      <div className="layout">
        <Sidebar
          title="User"
          items={items}
          current={tab}
          onSelect={setTab}
          isOpen={open}
          onClose={() => setOpen(false)}
        />

        <main className="content">
          {/* ===== Create PO ===== */}
          {tab === "create-po" && (
            <div className="card">
              <h3 className="section-title">Create Purchase Order</h3>
              {/* PurchaseOrderForm already shows toast on submit in your setup */}
              <PurchaseOrderForm onSubmitted={loadPOs} />
            </div>
          )}

          {/* ===== My Purchase Orders ===== */}
          {tab === "my-pos" && (
            <>
              {/* Summary tiles */}
              <div className="kpis">
                <div className="kpi"><div className="label">Pending</div><div className="value">{kpis.pending}</div></div>
                <div className="kpi"><div className="label">Approved</div><div className="value">{kpis.approved}</div></div>
                <div className="kpi"><div className="label">Rejected</div><div className="value">{kpis.rejected}</div></div>
                <div className="kpi"><div className="label">Total</div><div className="value">{kpis.total}</div></div>
              </div>

              <div className="card">
                <h3 className="section-title">My Purchase Orders</h3>

                {/* Filters */}
                <div className="filters">
                  <input
                    className="input"
                    placeholder="Search by ID / item / vendor"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                  />
                  <select
                    className="select"
                    value={fStatus}
                    onChange={(e) => setFStatus(e.target.value)}
                  >
                    <option>All</option>
                    <option>Pending</option>
                    <option>Approved</option>
                    <option>Rejected</option>
                  </select>
                  <button className="btn btn--ghost" onClick={exportPOs}>
                    Export CSV
                  </button>
                </div>

                {/* Table */}
                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Item</th>
                        <th>Qty</th>
                        <th>Price</th>
                        <th>Vendor</th>
                        <th>Status</th>
                        <th>Submitted</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((p) => {
                        const canDownload = p.status === "Approved";
                        return (
                          <tr key={p._id}>
                            <td style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco" }}>
                              {p._id.slice(0, 8)}…
                            </td>
                            <td>{p.itemName}</td>
                            <td>{p.quantity}</td>
                            <td>{p.price}</td>
                            <td>{p.vendor}</td>
                            <td>
                              <span
                                className={`badge ${
                                  p.status === "Approved"
                                    ? "badge--approved"
                                    : p.status === "Rejected"
                                    ? "badge--rejected"
                                    : "badge--pending"
                                }`}
                              >
                                {p.status}
                              </span>
                            </td>
                            <td>{new Date(p.createdAt).toLocaleString()}</td>
                            <td>
                              <button
                                className="btn btn--ghost btn--sm"
                                disabled={!canDownload}
                                title={canDownload ? "Download PDF" : "Available after approval"}
                                onClick={() => canDownload && downloadPDF(p._id)}
                              >
                                Download
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {filtered.length === 0 && (
                        <tr>
                          <td colSpan="8" style={{ color: "var(--muted)" }}>
                            No matching purchase orders.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </>
  );
}
