import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { InvoiceService } from "../services/firebaseServices";
import { PDFService } from "../services/pdfService";
import { toast } from "react-toastify";
import { useBusinessSettings } from "../hooks/useBusinessSettings";

const InvoicePreview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);

  // const [businessInfo] = useState({
  //   name: "Bright Canvas",
  //   address: "2161 Ferrell Street, MN, 56545",
  //   email: "info@brightcanvas.in",
  //   phone: "(218) 356 9954",
  // });

  // Get business settings from Firestore
  const { businessInfo, loading: settingsLoading } = useBusinessSettings();

  useEffect(() => {
    if (id && id !== "new") {
      fetchInvoice();
    } else {
      setLoading(false);
    }
  }, [id]);

  const fetchInvoice = async () => {
    try {
      const invoices = await InvoiceService.getAll();
      const invoiceData = invoices.find((inv) => inv.id === id);
      if (invoiceData) {
        setInvoice(invoiceData);
      }
    } catch (error) {
      console.error("Error fetching invoice:", error);
      toast.error("Error loading invoice");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!invoice) return;
    try {
      await PDFService.generateInvoicePDF(invoice, businessInfo);
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Error generating PDF");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Show loading if either invoice or settings are loading
  if (loading || settingsLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-300 rounded w-64 mb-6"></div>
          <div className="h-96 bg-slate-300 rounded"></div>
        </div>
      </div>
    );
  }

  if (!invoice && id !== "new") {
    return (
      <div className="p-6">
        <div className="text-center">
          <p className="text-slate-600">Invoice not found</p>
          <Link to="/invoices" className="text-blue-600 hover:text-blue-800">
            ← Back to Invoices
          </Link>
        </div>
      </div>
    );
  }

  // Use sample data if no invoice found (for preview from editor)
  const displayInvoice = invoice || {
    invoiceNumber: "#PREVIEW",
    invoiceDate: new Date().toLocaleDateString(),
    dueDate: new Date(
      Date.now() + 30 * 24 * 60 * 60 * 1000
    ).toLocaleDateString(),
    billToName: "Sample Client",
    billToAddress: "Sample Address",
    billToEmail: "client@email.com",
    billToPhone: "(123) 456-7890",
    items: [
      { description: "Sample Service", quantity: 1, rate: 1000, amount: 1000 },
    ],
    subtotal: 1000,
    gst: 180, // 18% of 1000
    discount: 0,
    grandTotal: 1180,
    notes: "Thank you for your business!",
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6 print:hidden">
        <h1 className="text-3xl font-bold text-slate-800">Invoice Preview</h1>
        <div className="flex space-x-4">
          <Link to="/invoices" className="text-slate-600 hover:text-slate-800">
            ← Back to Invoices
          </Link>
          {invoice && (
            <button
              onClick={() => navigate(`/invoices/edit/${id}`)}
              className="px-4 py-2 bg-slate-600 text-white rounded-lg hover:bg-slate-700"
            >
              Edit
            </button>
          )}
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            Print
          </button>
          <button
            onClick={handleDownloadPDF}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Download PDF
          </button>
        </div>
      </div>

      {/* Invoice Preview */}
      <div
        className="bg-white rounded-lg shadow-lg p-8 max-w-4xl mx-auto"
        id="invoice-content"
      >
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              {businessInfo.name}
            </h2>
            <p className="text-slate-600">{businessInfo.address}</p>
            <p className="text-slate-600">{businessInfo.email}</p>
            <p className="text-slate-600">{businessInfo.phone}</p>
          </div>
          <div className="text-right">
            <h1 className="text-3xl font-bold text-blue-600 mb-2">
              Invoice : {displayInvoice.invoiceNumber}
            </h1>
            <p className="text-slate-600">
              Invoice Date : {displayInvoice.invoiceDate}
            </p>
            <p className="text-slate-600">
              Due Date : {displayInvoice.dueDate}
            </p>
          </div>
        </div>

        {/* Client Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="text-lg font-semibold text-slate-800 mb-2">
              Invoice To
            </h3>
            <p className="font-medium">{displayInvoice.billToName}</p>
            <p className="text-slate-600">{displayInvoice.billToAddress}</p>
            <p className="text-slate-600">{displayInvoice.billToEmail}</p>
            <p className="text-slate-600">{displayInvoice.billToPhone}</p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-800 mb-2">
              Invoice From
            </h3>
            <p className="font-medium">{businessInfo.name}</p>
            <p className="text-slate-600">{businessInfo.address}</p>
            <p className="text-slate-600">{businessInfo.email}</p>
            <p className="text-slate-600">{businessInfo.phone}</p>
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-8">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50">
                <th className="text-left p-4 border-b font-semibold">S.No</th>
                <th className="text-left p-4 border-b font-semibold">Items</th>
                <th className="text-center p-4 border-b font-semibold">Qty</th>
                <th className="text-right p-4 border-b font-semibold">Price</th>
                <th className="text-right p-4 border-b font-semibold">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {displayInvoice.items?.map((item, index) => (
                <tr key={index}>
                  <td className="p-4 border-b">{index + 1}</td>
                  <td className="p-4 border-b">
                    <div>
                      <p className="font-medium">{item.description}</p>
                      {item.additionalDetails && (
                        <p className="text-sm text-slate-500 mt-1">
                          {item.additionalDetails}
                        </p>
                      )}
                    </div>
                  </td>
                  <td className="p-4 border-b text-center">{item.quantity}</td>
                  <td className="p-4 border-b text-right">
                    ₹{item.rate?.toLocaleString()}
                  </td>
                  <td className="p-4 border-b text-right font-medium">
                    ₹{item.amount?.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="flex justify-end mb-8">
          <div className="w-64">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Sub Total :</span>
                <span>₹{displayInvoice.subtotal?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>GST (18%) :</span>
                <span>₹{displayInvoice.gst?.toLocaleString()}</span>
              </div>
              {displayInvoice.discount > 0 && (
                <div className="flex justify-between text-red-600">
                  <span>Discount :</span>
                  <span>₹{displayInvoice.discount?.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>Grand Total :</span>
                <span>₹{displayInvoice.grandTotal?.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Details - Show from Settings if available */}
        {(businessInfo.accountNumber || businessInfo.bankName) && (
          <div className="mb-8 border-t pt-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">
              Payment Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              {businessInfo.accountNumber && (
                <div>
                  <span className="font-medium">Account Number:</span>
                  <span className="ml-2 text-slate-600">
                    {businessInfo.accountNumber}
                  </span>
                </div>
              )}
              {businessInfo.bankName && (
                <div>
                  <span className="font-medium">Bank Name:</span>
                  <span className="ml-2 text-slate-600">
                    {businessInfo.bankName}
                  </span>
                </div>
              )}
              {businessInfo.swiftCode && (
                <div>
                  <span className="font-medium">SWIFT Code:</span>
                  <span className="ml-2 text-slate-600">
                    {businessInfo.swiftCode}
                  </span>
                </div>
              )}
              {businessInfo.country && (
                <div>
                  <span className="font-medium">Country:</span>
                  <span className="ml-2 text-slate-600">
                    {businessInfo.country}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Notes */}
        {displayInvoice.notes && (
          <div className="border-t pt-6">
            <p className="text-sm text-slate-600">
              <span className="font-medium">Note:</span> {displayInvoice.notes}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default InvoicePreview;
