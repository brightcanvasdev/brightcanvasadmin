// Shared by the invoice preview and the PDF, so both always show the same thing.
export const DEFAULT_BUSINESS = {
  name: "Bright Canvas",
  email: "info@brightcanvas.in",
  phone: "9660040051",
  address: "",
  gstin: "",
  accountNumber: "",
  bankName: "",
  ifsc: "",
  country: "India",
  signature: "",
};

export const money = (value) =>
  (Number(value) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

export const day = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value || ""
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

export const totals = (invoice) => {
  const subtotal = (invoice.items || []).reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
  );
  const gst = Math.round(subtotal * 18) / 100;
  const discount = Number(invoice.discount) || 0;
  return { subtotal, gst, discount, grandTotal: subtotal + gst - discount };
};

export const paymentLines = (business) =>
  [
    ["Account number", business.accountNumber],
    ["IFSC code", business.ifsc],
    ["Bank", business.bankName],
  ].filter(([, value]) => value);
