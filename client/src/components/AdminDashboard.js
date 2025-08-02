// src/components/AdminDashboard.js
import React, { useEffect, useMemo, useState } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import MaintenanceList from "./MaintenanceList";
import MaintenanceForm from "./MaintenanceForm";
import api from "../api";

const StatusBadge = ({ status }) => {
  const key = (status || "").toLowerCase();
  const cls =
    key === "approved"
      ? "badge badge--approved"
      : key === "rejected"
      ? "badge badge--rejected"
      : "badge badge--pending";
  return <span className={cls}>{status}</span>;
};

export default function AdminDashboard({ onLogout }) {
  const [tab, setTab] = useState("pos");
  const [open, setOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [pos, setPos] = useState([]);
  const [maintenanceRecords, setMaintenanceRecords] = useState([]);
  const [notifications, setNotifications] = useState([]);
  // const [refreshMaintenance, setRefreshMaintenance] = useState(false);
  const [poQuery, setPoQuery] = useState("");
  // 1
  const [currentPage, setCurrentPage] = useState(1);
  // 2
  const usersPerPage = 7;

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
  });
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({
    name: "",
    email: "",
    role: "user",
  });
  const [userQ, setUserQ] = useState("");

  const handleSaved = () => {
    fetchMaintenance();
  };

  const fetchMaintenance = async () => {
    try {
      const res = await api.get("/maintenance");
      setMaintenanceRecords(res.data);
    } catch (err) {
      console.error("Failed to load maintenance records");
    }
  };

  useEffect(() => {
    fetchMaintenance();
  }, []);

  useEffect(() => {
    const fetchNotifications = async () => {
      const { data } = await api.get("/purchaseorders?status=pending");
      setNotifications(data);
    };
    fetchNotifications();
  }, []);

  const loadAll = async () => {
    try {
      const [{ data: poData }, { data: userData }] = await Promise.all([
        api.get("/pos"),
        api.get("/users"),
      ]);
      const uniquePOs = Array.from(
        new Map(poData.map((p) => [p._id, p])).values()
      ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setPos(uniquePOs);
      setUsers(userData);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const addUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.password) return;
    await api.post("/auth/register", newUser);
    setNewUser({ name: "", email: "", password: "", role: "user" });
    setTab("users");
    loadAll();
  };

  const startEdit = (u) => {
    setEditId(u._id);
    setEditData({ name: u.name, email: u.email, role: u.role });
  };

  const cancelEdit = () => {
    setEditId(null);
    setEditData({ name: "", email: "", role: "user" });
  };

  const saveEdit = async (id) => {
    await api.put(`/users/${id}`, editData);
    cancelEdit();
    loadAll();
  };

  const deleteUser = async (id) => {
    await api.delete(`/users/${id}`);
    loadAll();
  };

  const approve = async (id) => {
    await api.patch(`/pos/${id}/status`, { status: "Approved" });
    loadAll();
  };

  const reject = async (id) => {
    await api.patch(`/pos/${id}/status`, { status: "Rejected" });
    loadAll();
  };

  const downloadPDF = async (id) => {
    try {
      const res = await api.get(`/pos/${id}/pdf`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = `PO_${id}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(err?.response?.data?.message || "Unable to download PDF.");
    }
  };

  const items = [
    { key: "pos", label: "Purchase Orders" },
    { key: "create", label: "Create Users" },
    { key: "users", label: "Users" },
    { key: "maintenance", label: "Maintenance" },
  ];

  const filteredUsers = useMemo(() => {
    const q = userQ.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => {
      const name = (u.name || "").toLowerCase();
      const email = (u.email || "").toLowerCase();
      const role = (u.role || "").toLowerCase();
      return name.includes(q) || email.includes(q) || role.includes(q);
    });
  }, [users, userQ]);

  const filteredPOs = useMemo(() => {
    const q = poQuery.trim().toLowerCase();
    if (!q) return pos;
    return pos.filter((p) => {
      return (
        (p.itemName || "").toLowerCase().includes(q) ||
        (p.vendor || "").toLowerCase().includes(q) ||
        (p.status || "").toLowerCase().includes(q)
      );
    });
  }, [pos, poQuery]);

  // Pagination Logic -3
  const totalUsers = filteredUsers.length;
  const totalPages = Math.ceil(totalUsers / usersPerPage);

  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);


  // pagination
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);
  const limit = 5;

  const fetchOrders = async () => {
    try {
      const { data } = await api.get(`/purchase-orders?page=${page}&limit=${limit}`);
      setOrders(data.orders);
      setTotalOrders(data.total);
    } catch (err) {
      console.error("Error fetching orders:", err);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page]);

  const totalPagess = Math.ceil(totalOrders / limit);
  const filteredOrders = orders.filter(
    (order) =>
      order.itemName.toLowerCase().includes(search.toLowerCase()) ||
      order.vendor.toLowerCase().includes(search.toLowerCase()) ||
      order.status.toLowerCase().includes(search.toLowerCase())
  );
// pagination

  return (
    <>
      <Navbar onLogout={onLogout} onToggleSidebar={() => setOpen(true)} />
      <div className="layout">
        <Sidebar
          title="Admin"
          items={items}
          current={tab}
          onSelect={setTab}
          isOpen={open}
          onClose={() => setOpen(false)}
        />
        <main className="content">
          {tab === "pos" && (
            <div className="card stack-16">
              <h3 className="section-title">
                Purchase Orders{" "}
                {notifications.length > 0 && (
                  <span className="badge badge--pending">
                    {notifications.length} pending
                  </span>
                )}
              </h3>

              <div className="filters">
                <input
                  className="input"
                  placeholder="Search by item, vendor, or status"
                  value={poQuery}
                  onChange={(e) => setPoQuery(e.target.value)}
                />
              </div>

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
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPOs.map((p) => {
                      const canDownload = p.status === "Approved";
                      return (
                        <tr key={p._id}>
                          <td>{p._id.slice(0, 8)}…</td>
                          <td>{p.itemName}</td>
                          <td>{p.quantity}</td>
                          <td>{p.price}</td>
                          <td>{p.vendor}</td>
                          <td>
                            <StatusBadge status={p.status} />
                          </td>
                          <td className="row">
                            <button
                              className="btn btn--primary btn--sm"
                              disabled={p.status === "Approved"}
                              onClick={() => approve(p._id)}
                            >
                              Approve
                            </button>
                            <button
                              className="btn btn--danger btn--sm"
                              disabled={p.status === "Rejected"}
                              onClick={() => reject(p._id)}
                            >
                              Reject
                            </button>
                            <button
                              className="btn btn--ghost btn--sm"
                              disabled={!canDownload}
                              onClick={() => canDownload && downloadPDF(p._id)}
                            >
                              Download PDF
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredPOs.length === 0 && (
                      <tr>
                        <td colSpan="7" style={{ color: "var(--muted)" }}>
                          No purchase orders match “{poQuery}”.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                {/* Pagination */}
                <div className="mt-4 flex gap-2 justify-center">
                  {Array.from({ length: totalPagess }, (_, i) => (
                    <button
                      key={i}
                      onClick={() => setPage(i + 1)}
                      className={`btn ${page === i + 1 ? "btn-primary" : "btn-outline"}`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>


              </div>
            </div>
          )}

          {tab === "create" && (
            <div className="card stack-16">
              <h3 className="section-title">Create User</h3>
              <div className="row">
                <input
                  className="input"
                  placeholder="Name"
                  value={newUser.name}
                  onChange={(e) =>
                    setNewUser({ ...newUser, name: e.target.value })
                  }
                />
                <input
                  className="input"
                  placeholder="Email"
                  value={newUser.email}
                  onChange={(e) =>
                    setNewUser({ ...newUser, email: e.target.value })
                  }
                />
                <input
                  className="input"
                  placeholder="Password"
                  type="password"
                  value={newUser.password}
                  onChange={(e) =>
                    setNewUser({ ...newUser, password: e.target.value })
                  }
                />
                <select
                  className="select"
                  value={newUser.role}
                  onChange={(e) =>
                    setNewUser({ ...newUser, role: e.target.value })
                  }
                >
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                </select>
                <button className="btn btn--primary" onClick={addUser}>
                  Add
                </button>
              </div>
            </div>
          )}

          {tab === "users" && (
            <div className="card stack-16" >
              <h3 className="section-title">Users</h3>
              <div className="filters">
                <input
                  className="input"
                  placeholder="Search users by name, email, or role"
                  value={userQ}
                  onChange={(e) => setUserQ(e.target.value)}
                />
              </div>
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* {filteredUsers.map((u) => ( */}
                    {currentUsers.map((u) => (
                      <tr key={u._id}>
                        <td>
                          {editId === u._id ? (
                            <input
                              className="input"
                              value={editData.name}
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  name: e.target.value,
                                })
                              }
                            />
                          ) : (
                            u.name
                          )}
                        </td>
                        <td>
                          {editId === u._id ? (
                            <input
                              className="input"
                              value={editData.email}
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  email: e.target.value,
                                })
                              }
                            />
                          ) : (
                            u.email
                          )}
                        </td>
                        <td>
                          {editId === u._id ? (
                            <select
                              className="select"
                              value={editData.role}
                              onChange={(e) =>
                                setEditData({
                                  ...editData,
                                  role: e.target.value,
                                })
                              }
                            >
                              <option value="user">user</option>
                              <option value="admin">admin</option>
                            </select>
                          ) : (
                            u.role
                          )}
                        </td>
                        <td className="row">
                          {editId === u._id ? (
                            <>
                              <button
                                className="btn btn--primary btn--sm"
                                onClick={() => saveEdit(u._id)}
                              >
                                Save
                              </button>
                              <button
                                className="btn btn--ghost btn--sm"
                                onClick={cancelEdit}
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                className="btn btn--ghost btn--sm"
                                onClick={() => startEdit(u)}
                              >
                                Edit
                              </button>
                              <button
                                className="btn btn--danger btn--sm"
                                onClick={() => deleteUser(u._id)}
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                    {filteredUsers.length === 0 && (
                      <tr>
                        <td colSpan="4" style={{ color: "var(--muted)" }}>
                          No users match “{userQ}”.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
                <div style={{ marginTop: "1rem", textAlign: "center" }}>
                  {pageNumbers.map((num) => (
                    <button
                      key={num}
                      onClick={() => setCurrentPage(num)}
                      className={`btn btn--sm ${
                        currentPage === num ? "btn--primary" : "btn--ghost"
                      }`}
                      style={{ margin: "0 4px", marginBottom: "10px" }}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "maintenance" && (
            <>
              <h2 className="text-xl font-bold mb-4">Add Maintenance Record</h2>
              <MaintenanceForm onSaved={handleSaved} />
              <MaintenanceList
                list={maintenanceRecords}
                onStatusChange={handleSaved}
              />
            </>
          )}
        </main>
      </div>
    </>
  );
}
