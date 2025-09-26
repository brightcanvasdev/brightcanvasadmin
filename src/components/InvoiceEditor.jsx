import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { InvoiceService } from "../services/firebaseServices";
import { PDFService } from "../services/pdfService";
import { toast } from "react-toastify";
import { useBusinessSettings } from "../hooks/useBusinessSettings";

const InvoiceEditor = ({ mode = "create" }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // Use business settings from Firestore
  const { businessInfo, loading: settingsLoading } = useBusinessSettings();

  const [formData, setFormData] = useState({
    billToName: "",
    billToEmail: "",
    billToAddress: "",
    billToPhone: "",
    invoiceDate: new Date().toISOString().split("T")[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    items: [
      {
        description: "",
        additionalDetails: "",
        quantity: 1,
        rate: 0,
        amount: 0,
      },
    ],
    accountNumber: "",
    bankName: "",
    swiftCode: "",
    country: "India",
    discount: 0,
    notes: "",
    status: "draft",
  });

  useEffect(() => {
    if (mode === "edit" && id) {
      fetchInvoice();
    }
  }, [mode, id]);

  // Pre-fill banking details from settings when businessInfo loads
  useEffect(() => {
    if (businessInfo && mode === "create") {
      setFormData((prev) => ({
        ...prev,
        accountNumber: businessInfo.accountNumber || "",
        bankName: businessInfo.bankName || "",
        swiftCode: businessInfo.swiftCode || "",
        country: businessInfo.country || "India",
      }));
    }
  }, [businessInfo, mode]);

  const fetchInvoice = async () => {
    try {
      const invoices = await InvoiceService.getAll();
      const invoice = invoices.find((inv) => inv.id === id);
      if (invoice) {
        setFormData({
          ...invoice,
          invoiceDate: invoice.invoiceDate
            ? new Date(invoice.invoiceDate).toISOString().split("T")[0]
            : new Date().toISOString().split("T")[0],
          dueDate: invoice.dueDate
            ? new Date(invoice.dueDate).toISOString().split("T")[0]
            : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                .toISOString()
                .split("T")[0],
        });
      }
    } catch (error) {
      console.error("Error fetching invoice:", error);
      toast.error("Error loading invoice");
    }
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [
        ...formData.items,
        {
          description: "",
          additionalDetails: "",
          quantity: 1,
          rate: 0,
          amount: 0,
        },
      ],
    });
  };

  const updateItem = (index, field, value) => {
    const updatedItems = [...formData.items];
    updatedItems[index][field] = value;

    if (field === "quantity" || field === "rate") {
      updatedItems[index].amount =
        updatedItems[index].quantity * updatedItems[index].rate;
    }

    setFormData({ ...formData, items: updatedItems });
  };

  const removeItem = (index) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  };

  const subtotal = formData.items.reduce((sum, item) => sum + item.amount, 0);
  const gst = subtotal * 0.18; // 18% GST
  const grandTotal = subtotal + gst - formData.discount;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const invoiceData = {
        ...formData,
        grandTotal,
        subtotal,
        gst,
        fromName: businessInfo.name,
        fromEmail: businessInfo.email,
        fromPhone: businessInfo.phone,
        fromAddress: businessInfo.address,
      };

      if (mode === "edit") {
        await InvoiceService.update(id, invoiceData);
        toast.success("Invoice updated successfully!");
      } else {
        await InvoiceService.create(invoiceData);
        toast.success("Invoice created successfully!");
      }

      navigate("/invoices");
    } catch (error) {
      console.error("Error saving invoice:", error);
      toast.error("Error saving invoice");
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = () => {
    navigate(`/invoices/preview/${id || "new"}`, {
      state: {
        invoiceData: { ...formData, grandTotal, subtotal },
        businessInfo,
        isPreview: true,
      },
    });
  };

  const handleSavePDF = async () => {
    try {
      await PDFService.generateInvoicePDF(
        { ...formData, grandTotal, subtotal, gst, invoiceNumber: "#PREVIEW" },
        businessInfo
      );
    } catch (error) {
      console.error("Error generating PDF:", error);
      toast.error("Error generating PDF");
    }
  };

  // Show loading if settings are still loading
  if (settingsLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-300 rounded w-64 mb-6"></div>
          <div className="h-96 bg-slate-300 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-slate-800">
          {mode === "edit" ? "Edit Invoice" : "Create New Invoice"}
        </h1>
        <Link to="/invoices" className="text-slate-600 hover:text-slate-800">
          ← Back to Invoices
        </Link>
      </div>

      {/* Business Info Display */}
      <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h3 className="text-sm font-medium text-blue-800 mb-2">
          Invoice From:
        </h3>
        <p className="text-sm text-blue-700">
          <strong>{businessInfo.name}</strong>
          <br />
          {businessInfo.address}
          <br />
          {businessInfo.email} • {businessInfo.phone}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Bill To Section */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4">Bill To</h3>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Client Name"
                value={formData.billToName}
                onChange={(e) =>
                  setFormData({ ...formData, billToName: e.target.value })
                }
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                type="email"
                placeholder="client@email.com"
                value={formData.billToEmail}
                onChange={(e) =>
                  setFormData({ ...formData, billToEmail: e.target.value })
                }
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                type="text"
                placeholder="Client Address"
                value={formData.billToAddress}
                onChange={(e) =>
                  setFormData({ ...formData, billToAddress: e.target.value })
                }
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={formData.billToPhone}
                onChange={(e) =>
                  setFormData({ ...formData, billToPhone: e.target.value })
                }
                className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Invoice Details */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4">Invoice Details</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Invoice Date
                </label>
                <input
                  type="date"
                  value={formData.invoiceDate}
                  onChange={(e) =>
                    setFormData({ ...formData, invoiceDate: e.target.value })
                  }
                  className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Due Date
                </label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) =>
                    setFormData({ ...formData, dueDate: e.target.value })
                  }
                  className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>
          </div>
        </div>

        {/* Items Section */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Items</h3>
            <button
              type="button"
              onClick={addItem}
              className="bg-blue-100 text-blue-700 px-3 py-2 rounded hover:bg-blue-200"
            >
              Add Item
            </button>
          </div>

          <div className="space-y-4">
            {formData.items.map((item, index) => (
              <div
                key={index}
                className="p-4 border border-slate-200 rounded-lg"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                  <div className="md:col-span-4">
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Description
                    </label>
                    <input
                      type="text"
                      placeholder="Item Description"
                      value={item.description}
                      onChange={(e) =>
                        updateItem(index, "description", e.target.value)
                      }
                      className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Quantity
                    </label>
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) =>
                        updateItem(
                          index,
                          "quantity",
                          parseFloat(e.target.value) || 0
                        )
                      }
                      className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Rate (₹)
                    </label>
                    <input
                      type="number"
                      value={item.rate}
                      onChange={(e) =>
                        updateItem(
                          index,
                          "rate",
                          parseFloat(e.target.value) || 0
                        )
                      }
                      className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Amount
                    </label>
                    <div className="p-2 bg-slate-100 rounded text-right font-medium">
                      ₹{item.amount.toLocaleString()}
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    {formData.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="w-full bg-red-100 text-red-700 p-2 rounded hover:bg-red-200"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-3">
                  <textarea
                    placeholder="Additional Details (optional)"
                    value={item.additionalDetails}
                    onChange={(e) =>
                      updateItem(index, "additionalDetails", e.target.value)
                    }
                    className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
                    rows="2"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 border-t pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Discount (₹)
                  </label>
                  <input
                    type="number"
                    value={formData.discount}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        discount: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-lg">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>₹{subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST (18%):</span>
                    <span>₹{gst.toLocaleString()}</span>
                  </div>
                  {formData.discount > 0 && (
                    <div className="flex justify-between text-red-600">
                      <span>Discount:</span>
                      <span>-₹{formData.discount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-lg border-t pt-2">
                    <span>Grand Total:</span>
                    <span>₹{grandTotal.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Details - Pre-filled from Settings */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4">Payment Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Bank Account Number"
              value={formData.accountNumber}
              onChange={(e) =>
                setFormData({ ...formData, accountNumber: e.target.value })
              }
              className="p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="Bank Name"
              value={formData.bankName}
              onChange={(e) =>
                setFormData({ ...formData, bankName: e.target.value })
              }
              className="p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="SWIFT Code"
              value={formData.swiftCode}
              onChange={(e) =>
                setFormData({ ...formData, swiftCode: e.target.value })
              }
              className="p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="Country"
              value={formData.country}
              onChange={(e) =>
                setFormData({ ...formData, country: e.target.value })
              }
              className="p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Notes */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4">Notes</h3>
          <textarea
            placeholder="Additional notes or terms..."
            value={formData.notes}
            onChange={(e) =>
              setFormData({ ...formData, notes: e.target.value })
            }
            className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            rows="4"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={handlePreview}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Preview
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save Invoice"}
          </button>
          <button
            type="button"
            onClick={handleSavePDF}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Save as PDF
          </button>
        </div>
      </form>
    </div>
  );
};

// const InvoiceEditor = ({ mode = "create" }) => {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const [loading, setLoading] = useState(false);
//   const [businessInfo, setBusinessInfo] = useState({
//     name: "Bright Canvas",
//     email: "info@brightcanvas.in",
//     phone: "(218) 356 9954",
//     address: "2161 Ferrell Street, MN, 56545",
//   });
//   const [formData, setFormData] = useState({
//     billToName: "",
//     billToEmail: "",
//     billToAddress: "",
//     billToPhone: "",
//     invoiceDate: new Date().toISOString().split("T")[0],
//     dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
//       .toISOString()
//       .split("T")[0],
//     items: [
//       {
//         description: "",
//         additionalDetails: "",
//         quantity: 1,
//         rate: 0,
//         amount: 0,
//       },
//     ],
//     accountNumber: "",
//     bankName: "",
//     swiftCode: "",
//     country: "India",
//     discount: 0,
//     notes: "",
//     status: "draft",
//   });

//   useEffect(() => {
//     if (mode === "edit" && id) {
//       fetchInvoice();
//     }
//   }, [mode, id]);

//   const fetchInvoice = async () => {
//     try {
//       const invoices = await InvoiceService.getAll();
//       const invoice = invoices.find((inv) => inv.id === id);
//       if (invoice) {
//         setFormData({
//           ...invoice,
//           invoiceDate: invoice.invoiceDate
//             ? new Date(invoice.invoiceDate).toISOString().split("T")[0]
//             : new Date().toISOString().split("T")[0],
//           dueDate: invoice.dueDate
//             ? new Date(invoice.dueDate).toISOString().split("T")[0]
//             : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
//                 .toISOString()
//                 .split("T")[0],
//         });
//       }
//     } catch (error) {
//       console.error("Error fetching invoice:", error);
//       toast.error("Error loading invoice");
//     }
//   };

//   const addItem = () => {
//     setFormData({
//       ...formData,
//       items: [
//         ...formData.items,
//         {
//           description: "",
//           additionalDetails: "",
//           quantity: 1,
//           rate: 0,
//           amount: 0,
//         },
//       ],
//     });
//   };

//   const updateItem = (index, field, value) => {
//     const updatedItems = [...formData.items];
//     updatedItems[index][field] = value;

//     if (field === "quantity" || field === "rate") {
//       updatedItems[index].amount =
//         updatedItems[index].quantity * updatedItems[index].rate;
//     }

//     setFormData({ ...formData, items: updatedItems });
//   };

//   const removeItem = (index) => {
//     setFormData({
//       ...formData,
//       items: formData.items.filter((_, i) => i !== index),
//     });
//   };

//   const subtotal = formData.items.reduce((sum, item) => sum + item.amount, 0);
//   const gst = subtotal * 0.18; // 18% GST
//   const grandTotal = subtotal + gst - formData.discount;

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);

//     try {
//       const invoiceData = {
//         ...formData,
//         grandTotal,
//         subtotal,
//         gst,
//         fromName: businessInfo.name,
//         fromEmail: businessInfo.email,
//         fromPhone: businessInfo.phone,
//         fromAddress: businessInfo.address,
//       };

//       if (mode === "edit") {
//         await InvoiceService.update(id, invoiceData);
//         toast.success("Invoice updated successfully!");
//       } else {
//         await InvoiceService.create(invoiceData);
//         toast.success("Invoice created successfully!");
//       }

//       navigate("/invoices");
//     } catch (error) {
//       console.error("Error saving invoice:", error);
//       toast.error("Error saving invoice");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handlePreview = () => {
//     navigate(`/invoices/preview/${id || "new"}`, {
//       state: {
//         invoiceData: { ...formData, grandTotal, subtotal },
//         businessInfo,
//         isPreview: true,
//       },
//     });
//   };

//   const handleSavePDF = async () => {
//     try {
//       await PDFService.generateInvoicePDF(
//         { ...formData, grandTotal, subtotal, gst, invoiceNumber: "#PREVIEW" },
//         businessInfo
//       );
//     } catch (error) {
//       console.error("Error generating PDF:", error);
//       toast.error("Error generating PDF");
//     }
//   };

//   return (
//     <div className="p-6">
//       <div className="flex justify-between items-center mb-6">
//         <h1 className="text-3xl font-bold text-slate-800">
//           {mode === "edit" ? "Edit Invoice" : "Create New Invoice"}
//         </h1>
//         <Link to="/invoices" className="text-slate-600 hover:text-slate-800">
//           ← Back to Invoices
//         </Link>
//       </div>

//       <form onSubmit={handleSubmit} className="space-y-6">
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//           {/* Bill To Section */}
//           <div className="bg-white rounded-lg shadow-md p-6">
//             <h3 className="text-lg font-semibold mb-4">Bill To</h3>
//             <div className="space-y-4">
//               <input
//                 type="text"
//                 placeholder="Client Name"
//                 value={formData.billToName}
//                 onChange={(e) =>
//                   setFormData({ ...formData, billToName: e.target.value })
//                 }
//                 className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//                 required
//               />
//               <input
//                 type="email"
//                 placeholder="client@email.com"
//                 value={formData.billToEmail}
//                 onChange={(e) =>
//                   setFormData({ ...formData, billToEmail: e.target.value })
//                 }
//                 className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//                 required
//               />
//               <input
//                 type="text"
//                 placeholder="Client Address"
//                 value={formData.billToAddress}
//                 onChange={(e) =>
//                   setFormData({ ...formData, billToAddress: e.target.value })
//                 }
//                 className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//                 required
//               />
//               <input
//                 type="tel"
//                 placeholder="Phone Number"
//                 value={formData.billToPhone}
//                 onChange={(e) =>
//                   setFormData({ ...formData, billToPhone: e.target.value })
//                 }
//                 className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//               />
//             </div>
//           </div>

//           {/* Invoice Details */}
//           <div className="bg-white rounded-lg shadow-md p-6">
//             <h3 className="text-lg font-semibold mb-4">Invoice Details</h3>
//             <div className="space-y-4">
//               <div>
//                 <label className="block text-sm font-medium text-slate-700 mb-2">
//                   Invoice Date
//                 </label>
//                 <input
//                   type="date"
//                   value={formData.invoiceDate}
//                   onChange={(e) =>
//                     setFormData({ ...formData, invoiceDate: e.target.value })
//                   }
//                   className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//                   required
//                 />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium text-slate-700 mb-2">
//                   Due Date
//                 </label>
//                 <input
//                   type="date"
//                   value={formData.dueDate}
//                   onChange={(e) =>
//                     setFormData({ ...formData, dueDate: e.target.value })
//                   }
//                   className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//                   required
//                 />
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Items Section */}
//         <div className="bg-white rounded-lg shadow-md p-6">
//           <div className="flex justify-between items-center mb-4">
//             <h3 className="text-lg font-semibold">Items</h3>
//             <button
//               type="button"
//               onClick={addItem}
//               className="bg-blue-100 text-blue-700 px-3 py-2 rounded hover:bg-blue-200"
//             >
//               Add Item
//             </button>
//           </div>

//           <div className="space-y-4">
//             {formData.items.map((item, index) => (
//               <div
//                 key={index}
//                 className="p-4 border border-slate-200 rounded-lg"
//               >
//                 <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
//                   <div className="md:col-span-4">
//                     <label className="block text-sm font-medium text-slate-700 mb-1">
//                       Description
//                     </label>
//                     <input
//                       type="text"
//                       placeholder="Item Description"
//                       value={item.description}
//                       onChange={(e) =>
//                         updateItem(index, "description", e.target.value)
//                       }
//                       className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
//                       required
//                     />
//                   </div>
//                   <div className="md:col-span-2">
//                     <label className="block text-sm font-medium text-slate-700 mb-1">
//                       Quantity
//                     </label>
//                     <input
//                       type="number"
//                       value={item.quantity}
//                       onChange={(e) =>
//                         updateItem(
//                           index,
//                           "quantity",
//                           parseFloat(e.target.value) || 0
//                         )
//                       }
//                       className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
//                       min="0"
//                       step="0.01"
//                     />
//                   </div>
//                   <div className="md:col-span-2">
//                     <label className="block text-sm font-medium text-slate-700 mb-1">
//                       Rate (₹)
//                     </label>
//                     <input
//                       type="number"
//                       value={item.rate}
//                       onChange={(e) =>
//                         updateItem(
//                           index,
//                           "rate",
//                           parseFloat(e.target.value) || 0
//                         )
//                       }
//                       className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
//                       min="0"
//                       step="0.01"
//                     />
//                   </div>
//                   <div className="md:col-span-2">
//                     <label className="block text-sm font-medium text-slate-700 mb-1">
//                       Amount
//                     </label>
//                     <div className="p-2 bg-slate-100 rounded text-right font-medium">
//                       ₹{item.amount.toLocaleString()}
//                     </div>
//                   </div>
//                   <div className="md:col-span-2">
//                     {formData.items.length > 1 && (
//                       <button
//                         type="button"
//                         onClick={() => removeItem(index)}
//                         className="w-full bg-red-100 text-red-700 p-2 rounded hover:bg-red-200"
//                       >
//                         Remove
//                       </button>
//                     )}
//                   </div>
//                 </div>

//                 <div className="mt-3">
//                   <textarea
//                     placeholder="Additional Details (optional)"
//                     value={item.additionalDetails}
//                     onChange={(e) =>
//                       updateItem(index, "additionalDetails", e.target.value)
//                     }
//                     className="w-full p-2 border border-slate-300 rounded focus:ring-2 focus:ring-blue-500"
//                     rows="2"
//                   />
//                 </div>
//               </div>
//             ))}
//           </div>

//           <div className="mt-6 border-t pt-6">
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               <div className="space-y-4">
//                 <div>
//                   <label className="block text-sm font-medium text-slate-700 mb-2">
//                     Discount (₹)
//                   </label>
//                   <input
//                     type="number"
//                     value={formData.discount}
//                     onChange={(e) =>
//                       setFormData({
//                         ...formData,
//                         discount: parseFloat(e.target.value) || 0,
//                       })
//                     }
//                     className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//                     min="0"
//                     step="0.01"
//                   />
//                 </div>
//               </div>

//               <div className="bg-slate-50 p-4 rounded-lg">
//                 <div className="space-y-2">
//                   <div className="flex justify-between">
//                     <span>Subtotal:</span>
//                     <span>₹{subtotal.toLocaleString()}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span>GST (18%):</span>
//                     <span>₹{gst.toLocaleString()}</span>
//                   </div>
//                   {formData.discount > 0 && (
//                     <div className="flex justify-between text-red-600">
//                       <span>Discount:</span>
//                       <span>-₹{formData.discount.toLocaleString()}</span>
//                     </div>
//                   )}
//                   <div className="flex justify-between font-bold text-lg border-t pt-2">
//                     <span>Grand Total:</span>
//                     <span>₹{grandTotal.toLocaleString()}</span>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Payment Details */}
//         <div className="bg-white rounded-lg shadow-md p-6">
//           <h3 className="text-lg font-semibold mb-4">Payment Details</h3>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//             <input
//               type="text"
//               placeholder="Bank Account Number"
//               value={formData.accountNumber}
//               onChange={(e) =>
//                 setFormData({ ...formData, accountNumber: e.target.value })
//               }
//               className="p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//             />
//             <input
//               type="text"
//               placeholder="Bank Name"
//               value={formData.bankName}
//               onChange={(e) =>
//                 setFormData({ ...formData, bankName: e.target.value })
//               }
//               className="p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//             />
//             <input
//               type="text"
//               placeholder="SWIFT Code"
//               value={formData.swiftCode}
//               onChange={(e) =>
//                 setFormData({ ...formData, swiftCode: e.target.value })
//               }
//               className="p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//             />
//             <input
//               type="text"
//               placeholder="Country"
//               value={formData.country}
//               onChange={(e) =>
//                 setFormData({ ...formData, country: e.target.value })
//               }
//               className="p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//             />
//           </div>
//         </div>

//         {/* Notes */}
//         <div className="bg-white rounded-lg shadow-md p-6">
//           <h3 className="text-lg font-semibold mb-4">Notes</h3>
//           <textarea
//             placeholder="Additional notes or terms..."
//             value={formData.notes}
//             onChange={(e) =>
//               setFormData({ ...formData, notes: e.target.value })
//             }
//             className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
//             rows="4"
//           />
//         </div>

//         {/* Action Buttons */}
//         <div className="flex justify-end space-x-4">
//           <button
//             type="button"
//             onClick={handlePreview}
//             className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
//           >
//             Preview
//           </button>
//           <button
//             type="submit"
//             disabled={loading}
//             className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
//           >
//             {loading ? "Saving..." : "Save Invoice"}
//           </button>
//           <button
//             type="button"
//             onClick={handleSavePDF}
//             className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
//           >
//             Save as PDF
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// };

export default InvoiceEditor;
