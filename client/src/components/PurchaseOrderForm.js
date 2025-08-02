// src/components/PurchaseOrderForm.js
import React, { useMemo, useState } from "react";
import api from "../api";
import Toast from "./Toast";

export default function PurchaseOrderForm({ onSubmitted }) {
  const [form, setForm] = useState({
    itemName: "",
    quantity: "",
    price: "",
    vendor: "",
    deliveryDate: "",
    shippingAddress: "",
    paymentTerms: "Net 30", // default
    customTerms: "",
    department: "",
    requestedBy: "",
    notes: "",
  });

  // const [orders, setOrders] = useState([]);
  // const [page, setPage] = useState(1);
  // const [totall, setTotall] = useState(0);
  // const limit = 5;

  // useEffect(() => {
  //   fetchOrders();
  // }, [page]);
  
  // toast
  const [toast, setToast] = useState({ open: false, message: "", type: "success" });
  const showToast = (message, type = "success") => {
    setToast({ open: true, message, type });
  };

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const reset = () =>
    setForm({
      itemName: "",
      quantity: "",
      price: "",
      vendor: "",
      deliveryDate: "",
      shippingAddress: "",
      paymentTerms: "Net 30",
      customTerms: "",
      department: "",
      requestedBy: "",
      notes: "",
    });

  const today = useMemo(() => new Date().toISOString().split("T")[0], []);
  const total = useMemo(() => {
    const q = Number(form.quantity) || 0;
    const p = Number(form.price) || 0;
    return q * p;
  }, [form.quantity, form.price]);

  const validate = () => {
    if (!form.itemName.trim()) return "Item Name is required.";
    if (!form.vendor.trim()) return "Vendor is required.";
    if (!form.shippingAddress.trim()) return "Shipping Address is required.";
    if (!form.department.trim()) return "Department is required.";
    if (!form.requestedBy.trim()) return "Requested By is required.";

    const q = Number(form.quantity);
    const p = Number(form.price);
    if (!(q > 0)) return "Quantity must be greater than 0.";
    if (!(p > 0)) return "Price must be greater than 0.";

    if (!form.deliveryDate) return "Delivery Date is required.";
    if (form.deliveryDate < today)
      return "Delivery Date cannot be in the past.";

    if (form.paymentTerms === "Custom" && !form.customTerms.trim())
      return "Please enter custom payment terms.";

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const err = validate();
    if (err) {
      setError(err);
      return;
    }

    const paymentTermsFinal =
      form.paymentTerms === "Custom" ? form.customTerms : form.paymentTerms;

    const payload = {
      itemName: form.itemName.trim(),
      quantity: Number(form.quantity),
      price: Number(form.price),
      vendor: form.vendor.trim(),
      deliveryDate: form.deliveryDate,
      shippingAddress: form.shippingAddress.trim(),
      paymentTerms: paymentTermsFinal.trim(),
      department: form.department.trim(),
      requestedBy: form.requestedBy.trim(),
      notes: form.notes.trim(),
    };

    // try {
    //   setSubmitting(true);
    //   await api.post("/pos", payload);
    //   // simple UX: inline message could be used instead of alert
    //   // alert("Submitted for admin approval!");
    //   reset();
    //   onSubmitted && onSubmitted();
    // } catch (e2) {
    //   setError(e2?.response?.data?.message || "Could not submit the order.");
    // } finally {
    //   setSubmitting(false);
    // }


    try {
      await api.post("/pos", payload);
      showToast("Purchase order submitted for admin approval!", "success");
      reset();
      onSubmitted && onSubmitted();
    } catch (e2) {
      showToast(e2?.response?.data?.message || "Could not submit the order.", "error");
    }

  };

  return (
    <>
    {/* toast */}
        <Toast
        open={toast.open}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ ...toast, open: false })}
      />

    <form className="stack-16" onSubmit={handleSubmit} noValidate>
      {/* Top info row: live total + (optional) error */}
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <span
            style={{
              display: "inline-block",
              padding: "6px 12px",
              borderRadius: 999,
              background: "var(--surface-2)",
              border: "1px solid var(--border)",
              fontWeight: 700,
            }}
            title="Quantity × Price"
          >
            Total: {isFinite(total) ? total : 0}
          </span>
        </div>
        {error && (
          <div style={{ color: "#dc2626", fontSize: 13, fontWeight: 600 }}>
            {error}
          </div>
        )}
      </div>

      <div className="grid grid--3">
        <div>
          <label>Item Name</label>
          <input
            className="input"
            name="itemName"
            value={form.itemName}
            onChange={handleChange}
            required
            placeholder="e.g., Laptop"
          />
        </div>

        <div>
          <label>Quantity</label>
          <input
            className="input"
            type="number"
            name="quantity"
            min="1"
            step="1"
            value={form.quantity}
            onChange={handleChange}
            required
            placeholder="e.g., 3"
          />
        </div>

        <div>
          <label>Price</label>
          <input
            className="input"
            type="number"
            name="price"
            min="0.01"
            step="0.01"
            value={form.price}
            onChange={handleChange}
            required
            placeholder="e.g., 1200"
          />
        </div>

        <div>
          <label>Vendor</label>
          <input
            className="input"
            name="vendor"
            value={form.vendor}
            onChange={handleChange}
            required
            placeholder="e.g., Acme Supplies"
          />
        </div>

        <div>
          <label>Delivery Date</label>
          <input
            className="input"
            type="date"
            name="deliveryDate"
            value={form.deliveryDate}
            onChange={handleChange}
            min={today}
            required
          />
        </div>

        <div>
          <label>Shipping Address</label>
          <textarea
            className="input"
            name="shippingAddress"
            value={form.shippingAddress}
            onChange={handleChange}
            rows={2}
            required
            placeholder="Street, City, ZIP"
            style={{ resize: "vertical" }}
          />
        </div>

        <div>
          <label>Payment Terms</label>
          <select
            className="select"
            name="paymentTerms"
            value={form.paymentTerms}
            onChange={handleChange}
            required
          >
            <option>Net 15</option>
            <option>Net 30</option>
            <option>Net 45</option>
            <option>Advance</option>
            <option>On Delivery</option>
            <option>Custom</option>
          </select>
        </div>

        {form.paymentTerms === "Custom" && (
          <div>
            <label>Custom Terms</label>
            <input
              className="input"
              name="customTerms"
              value={form.customTerms}
              onChange={handleChange}
              placeholder="e.g., 20% advance, 80% after delivery"
              required
            />
          </div>
        )}

        <div>
          <label>Department</label>
          <input
            className="input"
            name="department"
            value={form.department}
            onChange={handleChange}
            required
            placeholder="e.g., IT"
          />
        </div>

        <div>
          <label>Requested By</label>
          <input
            className="input"
            name="requestedBy"
            value={form.requestedBy}
            onChange={handleChange}
            required
            placeholder="Your name"
          />
        </div>
      </div>

      <div>
        <label>Notes</label>
        <textarea
          className="input"
          name="notes"
          value={form.notes}
          onChange={handleChange}
          rows={2}
          placeholder="Optional notes"
          style={{ resize: "vertical" }}
        />
      </div>

      <div className="row">
        <button className="btn btn--primary" type="submit" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit"}
        </button>
        <button className="btn btn--ghost" type="button" onClick={reset} disabled={submitting}>
          Clear
        </button>
      </div>
    </form>
    </>
  );
}
