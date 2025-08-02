import PDFDocument from "pdfkit";

export const createPOPdfStream = (po) => {
  const doc = new PDFDocument({ margin: 40 });
  doc.fontSize(18).text("Purchase Order", { align: "center" });
  doc.moveDown();

  const fields = [
    ["Item Name", po.itemName],
    ["Quantity", String(po.quantity)],
    ["Price", String(po.price)],
    ["Vendor", po.vendor],
    ["Delivery Date", new Date(po.deliveryDate).toDateString()],
    ["Shipping Address", po.shippingAddress],
    ["Payment Terms", po.paymentTerms],
    ["Department", po.department],
    ["Requested By", po.requestedBy],
    ["Notes", po.notes || "-"],
    ["Status", po.status],
    ["Created By", po.createdBy?.name || "-"],
  ];

  fields.forEach(([label, value]) => {
    doc.fontSize(12).text(`${label}: ${value}`);
  });

  doc.moveDown().text(`PO ID: ${po._id}`);
  doc.text(`Created: ${po.createdAt?.toLocaleString()}`);
  return doc;
};
