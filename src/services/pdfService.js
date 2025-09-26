// src/services/pdfService.js
import jsPDF from "jspdf";

export const PDFService = {
  generateInvoicePDF: async (invoice, businessInfo) => {
    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.width;

    // Header - Business Name (black)
    pdf.setFontSize(22);
    pdf.setTextColor(0, 0, 0);
    pdf.text(businessInfo.name || "Bright Canvas", 20, 25);

    // Business details (gray)
    pdf.setFontSize(11);
    pdf.setTextColor(100, 100, 100);
    pdf.text(businessInfo.address || "", 20, 35);
    pdf.text(businessInfo.email || "", 20, 42);
    pdf.text(businessInfo.phone || "", 20, 49);

    // Invoice Title and Number (blue)
    pdf.setFontSize(22);
    pdf.setTextColor(59, 130, 246);
    pdf.text(`Invoice : ${invoice.invoiceNumber}`, pageWidth - 20, 25, {
      align: "right",
    });

    // Invoice dates (gray)
    pdf.setFontSize(11);
    pdf.setTextColor(100, 100, 100);
    pdf.text(
      `Invoice Date : ${new Date(invoice.invoiceDate).toLocaleDateString()}`,
      pageWidth - 20,
      35,
      { align: "right" }
    );
    pdf.text(
      `Due Date : ${new Date(invoice.dueDate).toLocaleDateString()}`,
      pageWidth - 20,
      42,
      { align: "right" }
    );

    // Invoice To/From headings
    pdf.setFontSize(14);
    pdf.setTextColor(0, 0, 0);
    pdf.text("Invoice To", 20, 65);
    pdf.text("Invoice From", pageWidth - 20, 65, { align: "right" });

    // Client details
    pdf.setFontSize(11);
    pdf.setTextColor(0, 0, 0);
    pdf.text(invoice.billToName, 20, 75);
    pdf.setTextColor(100, 100, 100);
    pdf.text(invoice.billToAddress, 20, 82);
    pdf.text(invoice.billToEmail, 20, 89);
    if (invoice.billToPhone) pdf.text(invoice.billToPhone, 20, 96);

    // Business details (right side)
    pdf.setTextColor(0, 0, 0);
    pdf.text(businessInfo.name, pageWidth - 20, 75, { align: "right" });
    pdf.setTextColor(100, 100, 100);
    pdf.text(businessInfo.address, pageWidth - 20, 82, { align: "right" });
    pdf.text(businessInfo.email, pageWidth - 20, 89, { align: "right" });
    pdf.text(businessInfo.phone, pageWidth - 20, 96, { align: "right" });

    // Items Table
    let yPos = 115;

    // Table header background
    pdf.setFillColor(248, 250, 252);
    pdf.rect(20, yPos, pageWidth - 40, 12, "F");

    // Table borders
    pdf.setDrawColor(200, 200, 200);
    pdf.setLineWidth(0.5);
    pdf.rect(20, yPos, pageWidth - 40, 12);

    // Table headers
    pdf.setFontSize(11);
    pdf.setTextColor(0, 0, 0);
    pdf.text("S.No", 25, yPos + 8);
    pdf.text("Items", 50, yPos + 8);
    pdf.text("Qty", 110, yPos + 8, { align: "center" });
    pdf.text("Price", 135, yPos + 8, { align: "center" });
    pdf.text("Amount", pageWidth - 25, yPos + 8, { align: "right" });

    yPos += 12;

    // Table items
    invoice.items.forEach((item, index) => {
      // Row separator
      if (index > 0) {
        pdf.setDrawColor(220, 220, 220);
        pdf.setLineWidth(0.3);
        pdf.line(20, yPos, pageWidth - 20, yPos);
      }

      yPos += 10;

      pdf.setFontSize(10);
      pdf.setTextColor(0, 0, 0);
      pdf.text(`${index + 1}`, 25, yPos);
      pdf.text(item.description, 50, yPos);
      pdf.text(`${item.quantity}`, 110, yPos, { align: "center" });
      pdf.text(`Rs.${item.rate}`, 135, yPos, { align: "center" });
      pdf.text(`Rs.${item.amount}`, pageWidth - 25, yPos, { align: "right" });

      if (item.additionalDetails) {
        yPos += 8;
        pdf.setFontSize(9);
        pdf.setTextColor(128, 128, 128);
        pdf.text(item.additionalDetails, 50, yPos);
        pdf.setTextColor(0, 0, 0);
      }

      yPos += 2;
    });

    // Bottom border of table
    yPos += 5;
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.5);
    pdf.line(20, yPos, pageWidth - 20, yPos);

    // Calculations
    const subtotal = invoice.items.reduce((sum, item) => sum + item.amount, 0);
    const gst = Math.round(subtotal * 0.18);
    const discount = invoice.discount || 0;
    const grandTotal = subtotal + gst - discount;

    // Totals section (aligned to rightmost edge)
    yPos += 15;
    const totalsX = pageWidth - 25;

    pdf.setFontSize(10);
    pdf.setTextColor(0, 0, 0);

    // Sub Total
    pdf.text("Sub Total :", totalsX - 55, yPos);
    pdf.text(`Rs.${subtotal}`, totalsX, yPos, { align: "right" });
    yPos += 12;

    // GST
    pdf.text("GST (18%) :", totalsX - 55, yPos);
    pdf.text(`Rs.${gst}`, totalsX, yPos, { align: "right" });
    yPos += 12;

    // Discount (if present)
    if (discount > 0) {
      pdf.setTextColor(255, 0, 0);
      pdf.text("Discount :", totalsX - 55, yPos);
      pdf.text(`Rs.${discount}`, totalsX, yPos, { align: "right" });
      pdf.setTextColor(0, 0, 0);
      yPos += 12;
    }

    // Separator line before Grand Total
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.5);
    pdf.line(totalsX - 55, yPos - 2, totalsX, yPos - 2);

    // Grand Total with proper spacing (fixed gap issue)
    pdf.setFontSize(12);
    pdf.setFont("helvetica", "bold");
    pdf.text("Grand Total :", totalsX - 55, yPos + 8);
    pdf.text(`Rs.${grandTotal}`, totalsX, yPos + 8, { align: "right" });
    pdf.setFont("helvetica", "normal");

    // Final separator line
    yPos += 20;
    pdf.setDrawColor(0, 0, 0);
    pdf.setLineWidth(0.5);
    pdf.line(20, yPos, pageWidth - 20, yPos);

    // Notes
    if (invoice.notes) {
      yPos += 15;
      pdf.setFontSize(9);
      pdf.setTextColor(100, 100, 100);
      pdf.text(`Note: ${invoice.notes}`, 20, yPos);
    }

    // Save PDF
    pdf.save(`Invoice-${invoice.invoiceNumber}.pdf`);
  },
};

// export const PDFService = {
//   generateInvoicePDF: async (invoice, businessInfo) => {
//     const pdf = new jsPDF();
//     const pageWidth = pdf.internal.pageSize.width;

//     // Header - Business Name (black)
//     pdf.setFontSize(22);
//     pdf.setTextColor(0, 0, 0);
//     pdf.text(businessInfo.name || "Bright Canvas", 20, 25);

//     // Business details (gray)
//     pdf.setFontSize(11);
//     pdf.setTextColor(100, 100, 100);
//     pdf.text(businessInfo.address || "", 20, 35);
//     pdf.text(businessInfo.email || "", 20, 42);
//     pdf.text(businessInfo.phone || "", 20, 49);

//     // Invoice Title and Number (blue)
//     pdf.setFontSize(22);
//     pdf.setTextColor(59, 130, 246);
//     pdf.text(`Invoice : ${invoice.invoiceNumber}`, pageWidth - 20, 25, {
//       align: "right",
//     });

//     // Invoice dates (gray)
//     pdf.setFontSize(11);
//     pdf.setTextColor(100, 100, 100);
//     pdf.text(
//       `Invoice Date : ${new Date(invoice.invoiceDate).toLocaleDateString()}`,
//       pageWidth - 20,
//       35,
//       { align: "right" }
//     );
//     pdf.text(
//       `Due Date : ${new Date(invoice.dueDate).toLocaleDateString()}`,
//       pageWidth - 20,
//       42,
//       { align: "right" }
//     );

//     // Invoice To/From headings
//     pdf.setFontSize(14);
//     pdf.setTextColor(0, 0, 0);
//     pdf.text("Invoice To", 20, 65);
//     pdf.text("Invoice From", pageWidth - 20, 65, { align: "right" });

//     // Client details
//     pdf.setFontSize(11);
//     pdf.setTextColor(0, 0, 0);
//     pdf.text(invoice.billToName, 20, 75);
//     pdf.setTextColor(100, 100, 100);
//     pdf.text(invoice.billToAddress, 20, 82);
//     pdf.text(invoice.billToEmail, 20, 89);
//     if (invoice.billToPhone) pdf.text(invoice.billToPhone, 20, 96);

//     // Business details (right side)
//     pdf.setTextColor(0, 0, 0);
//     pdf.text(businessInfo.name, pageWidth - 20, 75, { align: "right" });
//     pdf.setTextColor(100, 100, 100);
//     pdf.text(businessInfo.address, pageWidth - 20, 82, { align: "right" });
//     pdf.text(businessInfo.email, pageWidth - 20, 89, { align: "right" });
//     pdf.text(businessInfo.phone, pageWidth - 20, 96, { align: "right" });

//     // Items Table
//     let yPos = 115;

//     // Table header background
//     pdf.setFillColor(248, 250, 252);
//     pdf.rect(20, yPos, pageWidth - 40, 12, "F");

//     // Table borders
//     pdf.setDrawColor(200, 200, 200);
//     pdf.setLineWidth(0.5);
//     pdf.rect(20, yPos, pageWidth - 40, 12);

//     // Table headers
//     pdf.setFontSize(11);
//     pdf.setTextColor(0, 0, 0);
//     pdf.text("S.No", 25, yPos + 8);
//     pdf.text("Items", 50, yPos + 8);
//     pdf.text("Qty", 110, yPos + 8, { align: "center" });
//     pdf.text("Price", 135, yPos + 8, { align: "center" });
//     pdf.text("Amount", pageWidth - 25, yPos + 8, { align: "right" });

//     yPos += 12;

//     // Table items
//     invoice.items.forEach((item, index) => {
//       // Row separator
//       if (index > 0) {
//         pdf.setDrawColor(220, 220, 220);
//         pdf.setLineWidth(0.3);
//         pdf.line(20, yPos, pageWidth - 20, yPos);
//       }

//       yPos += 10;

//       pdf.setFontSize(10);
//       pdf.setTextColor(0, 0, 0);
//       pdf.text(`${index + 1}`, 25, yPos);
//       pdf.text(item.description, 50, yPos);
//       pdf.text(`${item.quantity}`, 110, yPos, { align: "center" });
//       pdf.text(`Rs.${item.rate}`, 135, yPos, { align: "center" });
//       pdf.text(`Rs.${item.amount}`, pageWidth - 25, yPos, { align: "right" });

//       if (item.additionalDetails) {
//         yPos += 8;
//         pdf.setFontSize(9);
//         pdf.setTextColor(128, 128, 128);
//         pdf.text(item.additionalDetails, 50, yPos);
//         pdf.setTextColor(0, 0, 0);
//       }

//       yPos += 2;
//     });

//     // Bottom border of table
//     yPos += 5;
//     pdf.setDrawColor(0, 0, 0);
//     pdf.setLineWidth(0.5);
//     pdf.line(20, yPos, pageWidth - 20, yPos);

//     // Calculations
//     const subtotal = invoice.items.reduce((sum, item) => sum + item.amount, 0);
//     const gst = Math.round(subtotal * 0.18);
//     const discount = invoice.discount || 0;
//     const grandTotal = subtotal + gst - discount;

//     // Totals section (shifted more to the right)
//     yPos += 15;
//     const totalsX = pageWidth - 60;

//     pdf.setFontSize(10);
//     pdf.setTextColor(0, 0, 0);

//     // Sub Total
//     pdf.text("Sub Total :", totalsX - 40, yPos);
//     pdf.text(`Rs.${subtotal}`, totalsX, yPos, { align: "right" });
//     yPos += 12;

//     // GST
//     pdf.text("GST (18%) :", totalsX - 40, yPos);
//     pdf.text(`Rs.${gst}`, totalsX, yPos, { align: "right" });
//     yPos += 12;

//     // Discount (if present)
//     if (discount > 0) {
//       pdf.setTextColor(255, 0, 0);
//       pdf.text("Discount :", totalsX - 40, yPos);
//       pdf.text(`Rs.${discount}`, totalsX, yPos, { align: "right" });
//       pdf.setTextColor(0, 0, 0);
//       yPos += 12;
//     }

//     // Separator line before Grand Total
//     pdf.setDrawColor(0, 0, 0);
//     pdf.setLineWidth(0.5);
//     pdf.line(totalsX - 40, yPos - 2, totalsX, yPos - 2);

//     // Grand Total with proper spacing
//     pdf.setFontSize(12);
//     pdf.setFont("helvetica", "bold");
//     pdf.text("Grand Total :", totalsX - 40, yPos + 8);
//     pdf.text(`Rs.${grandTotal}`, totalsX, yPos + 8, { align: "right" });
//     pdf.setFont("helvetica", "normal");

//     // Final separator line
//     yPos += 20;
//     pdf.setDrawColor(0, 0, 0);
//     pdf.setLineWidth(0.5);
//     pdf.line(20, yPos, pageWidth - 20, yPos);

//     // Notes
//     if (invoice.notes) {
//       yPos += 15;
//       pdf.setFontSize(9);
//       pdf.setTextColor(100, 100, 100);
//       pdf.text(`Note: ${invoice.notes}`, 20, yPos);
//     }

//     // Save PDF
//     pdf.save(`Invoice-${invoice.invoiceNumber}.pdf`);
//   },
// };

// export const PDFService = {
//   generateInvoicePDF: async (invoice, businessInfo) => {
//     const pdf = new jsPDF();
//     const pageWidth = pdf.internal.pageSize.width;

//     // Header - Business Name (black)
//     pdf.setFontSize(22);
//     pdf.setTextColor(0, 0, 0);
//     pdf.text(businessInfo.name || "Bright Canvas", 20, 25);

//     // Business details (gray)
//     pdf.setFontSize(11);
//     pdf.setTextColor(100, 100, 100);
//     pdf.text(businessInfo.address || "", 20, 35);
//     pdf.text(businessInfo.email || "", 20, 42);
//     pdf.text(businessInfo.phone || "", 20, 49);

//     // Invoice Title and Number (blue)
//     pdf.setFontSize(22);
//     pdf.setTextColor(59, 130, 246);
//     pdf.text(`Invoice : ${invoice.invoiceNumber}`, pageWidth - 20, 25, {
//       align: "right",
//     });

//     // Invoice dates (gray)
//     pdf.setFontSize(11);
//     pdf.setTextColor(100, 100, 100);
//     pdf.text(
//       `Invoice Date : ${new Date(invoice.invoiceDate).toLocaleDateString()}`,
//       pageWidth - 20,
//       35,
//       { align: "right" }
//     );
//     pdf.text(
//       `Due Date : ${new Date(invoice.dueDate).toLocaleDateString()}`,
//       pageWidth - 20,
//       42,
//       { align: "right" }
//     );

//     // Invoice To/From headings
//     pdf.setFontSize(14);
//     pdf.setTextColor(0, 0, 0);
//     pdf.text("Invoice To", 20, 65);
//     pdf.text("Invoice From", pageWidth - 20, 65, { align: "right" });

//     // Client details
//     pdf.setFontSize(11);
//     pdf.setTextColor(0, 0, 0);
//     pdf.text(invoice.billToName, 20, 75);
//     pdf.setTextColor(100, 100, 100);
//     pdf.text(invoice.billToAddress, 20, 82);
//     pdf.text(invoice.billToEmail, 20, 89);
//     if (invoice.billToPhone) pdf.text(invoice.billToPhone, 20, 96);

//     // Business details (right side)
//     pdf.setTextColor(0, 0, 0);
//     pdf.text(businessInfo.name, pageWidth - 20, 75, { align: "right" });
//     pdf.setTextColor(100, 100, 100);
//     pdf.text(businessInfo.address, pageWidth - 20, 82, { align: "right" });
//     pdf.text(businessInfo.email, pageWidth - 20, 89, { align: "right" });
//     pdf.text(businessInfo.phone, pageWidth - 20, 96, { align: "right" });

//     // Items Table
//     let yPos = 115;

//     // Table header background
//     pdf.setFillColor(248, 250, 252);
//     pdf.rect(20, yPos, pageWidth - 40, 12, "F");

//     // Table borders
//     pdf.setDrawColor(200, 200, 200);
//     pdf.setLineWidth(0.5);
//     pdf.rect(20, yPos, pageWidth - 40, 12);

//     // Table headers
//     pdf.setFontSize(11);
//     pdf.setTextColor(0, 0, 0);
//     pdf.text("S.No", 25, yPos + 8);
//     pdf.text("Items", 50, yPos + 8);
//     pdf.text("Qty", 110, yPos + 8, { align: "center" });
//     pdf.text("Price", 135, yPos + 8, { align: "center" });
//     pdf.text("Amount", pageWidth - 25, yPos + 8, { align: "right" });

//     yPos += 12;

//     // Table items
//     invoice.items.forEach((item, index) => {
//       // Row separator
//       if (index > 0) {
//         pdf.setDrawColor(220, 220, 220);
//         pdf.setLineWidth(0.3);
//         pdf.line(20, yPos, pageWidth - 20, yPos);
//       }

//       yPos += 10;

//       pdf.setFontSize(10);
//       pdf.setTextColor(0, 0, 0);
//       pdf.text(`${index + 1}`, 25, yPos);
//       pdf.text(item.description, 50, yPos);
//       pdf.text(`${item.quantity}`, 110, yPos, { align: "center" });
//       pdf.text(`Rs.${item.rate}`, 135, yPos, { align: "center" });
//       pdf.text(`Rs.${item.amount}`, pageWidth - 25, yPos, { align: "right" });

//       if (item.additionalDetails) {
//         yPos += 8;
//         pdf.setFontSize(9);
//         pdf.setTextColor(128, 128, 128);
//         pdf.text(item.additionalDetails, 50, yPos);
//         pdf.setTextColor(0, 0, 0);
//       }

//       yPos += 2;
//     });

//     // Bottom border of table
//     yPos += 5;
//     pdf.setDrawColor(0, 0, 0);
//     pdf.setLineWidth(0.5);
//     pdf.line(20, yPos, pageWidth - 20, yPos);

//     // Calculations
//     const subtotal = invoice.items.reduce((sum, item) => sum + item.amount, 0);
//     const gst = Math.round(subtotal * 0.18);
//     const discount = invoice.discount || 0;
//     const grandTotal = subtotal + gst - discount;

//     // Totals section
//     yPos += 15;
//     const totalsX = pageWidth - 85;

//     pdf.setFontSize(10);
//     pdf.setTextColor(0, 0, 0);

//     // Sub Total
//     pdf.text("Sub Total :", totalsX - 40, yPos);
//     pdf.text(`Rs.${subtotal}`, totalsX, yPos, { align: "right" });
//     yPos += 12;

//     // GST
//     pdf.text("GST (18%) :", totalsX - 40, yPos);
//     pdf.text(`Rs.${gst}`, totalsX, yPos, { align: "right" });
//     yPos += 12;

//     // Discount (if present)
//     if (discount > 0) {
//       pdf.setTextColor(255, 0, 0);
//       pdf.text("Discount :", totalsX - 40, yPos);
//       pdf.text(`Rs.${discount}`, totalsX, yPos, { align: "right" });
//       pdf.setTextColor(0, 0, 0);
//       yPos += 12;
//     }

//     // Separator line before Grand Total
//     pdf.setDrawColor(0, 0, 0);
//     pdf.setLineWidth(0.5);
//     pdf.line(totalsX - 40, yPos - 2, totalsX, yPos - 2);

//     // Grand Total with proper spacing
//     pdf.setFontSize(12);
//     pdf.setFont("helvetica", "bold");
//     pdf.text("Grand Total :", totalsX - 40, yPos + 8);
//     pdf.text(`Rs.${grandTotal}`, totalsX, yPos + 8, { align: "right" });
//     pdf.setFont("helvetica", "normal");

//     // Final separator line
//     yPos += 20;
//     pdf.setDrawColor(0, 0, 0);
//     pdf.setLineWidth(0.5);
//     pdf.line(20, yPos, pageWidth - 20, yPos);

//     // Notes
//     if (invoice.notes) {
//       yPos += 15;
//       pdf.setFontSize(9);
//       pdf.setTextColor(100, 100, 100);
//       pdf.text(`Note: ${invoice.notes}`, 20, yPos);
//     }

//     // Save PDF
//     pdf.save(`Invoice-${invoice.invoiceNumber}.pdf`);
//   },
// };

// export const PDFService = {
//   generateInvoicePDF: async (invoice, businessInfo) => {
//     const pdf = new jsPDF();
//     const pageWidth = pdf.internal.pageSize.width;

//     // Header - Business Name (black)
//     pdf.setFontSize(22);
//     pdf.setTextColor(0, 0, 0);
//     pdf.text(businessInfo.name || "Bright Canvas", 20, 25);

//     // Business details (gray)
//     pdf.setFontSize(11);
//     pdf.setTextColor(100, 100, 100);
//     pdf.text(businessInfo.address || "", 20, 35);
//     pdf.text(businessInfo.email || "", 20, 42);
//     pdf.text(businessInfo.phone || "", 20, 49);

//     // Invoice Title and Number (blue)
//     pdf.setFontSize(22);
//     pdf.setTextColor(59, 130, 246);
//     pdf.text(`Invoice : ${invoice.invoiceNumber}`, pageWidth - 20, 25, {
//       align: "right",
//     });

//     // Invoice dates (gray)
//     pdf.setFontSize(11);
//     pdf.setTextColor(100, 100, 100);
//     pdf.text(
//       `Invoice Date : ${new Date(invoice.invoiceDate).toLocaleDateString()}`,
//       pageWidth - 20,
//       35,
//       { align: "right" }
//     );
//     pdf.text(
//       `Due Date : ${new Date(invoice.dueDate).toLocaleDateString()}`,
//       pageWidth - 20,
//       42,
//       { align: "right" }
//     );

//     // Invoice To/From headings
//     pdf.setFontSize(14);
//     pdf.setTextColor(0, 0, 0);
//     pdf.text("Invoice To", 20, 65);
//     pdf.text("Invoice From", pageWidth - 20, 65, { align: "right" });

//     // Client details
//     pdf.setFontSize(11);
//     pdf.setTextColor(0, 0, 0);
//     pdf.text(invoice.billToName, 20, 75);
//     pdf.setTextColor(100, 100, 100);
//     pdf.text(invoice.billToAddress, 20, 82);
//     pdf.text(invoice.billToEmail, 20, 89);
//     if (invoice.billToPhone) pdf.text(invoice.billToPhone, 20, 96);

//     // Business details (right side)
//     pdf.setTextColor(0, 0, 0);
//     pdf.text(businessInfo.name, pageWidth - 20, 75, { align: "right" });
//     pdf.setTextColor(100, 100, 100);
//     pdf.text(businessInfo.address, pageWidth - 20, 82, { align: "right" });
//     pdf.text(businessInfo.email, pageWidth - 20, 89, { align: "right" });
//     pdf.text(businessInfo.phone, pageWidth - 20, 96, { align: "right" });

//     // Items Table
//     let yPos = 115;

//     // Table header background
//     pdf.setFillColor(248, 250, 252);
//     pdf.rect(20, yPos, pageWidth - 40, 12, "F");

//     // Table borders
//     pdf.setDrawColor(200, 200, 200);
//     pdf.setLineWidth(0.5);
//     pdf.rect(20, yPos, pageWidth - 40, 12);

//     // Table headers
//     pdf.setFontSize(11);
//     pdf.setTextColor(0, 0, 0);
//     pdf.text("S.No", 25, yPos + 8);
//     pdf.text("Items", 50, yPos + 8);
//     pdf.text("Qty", 110, yPos + 8, { align: "center" });
//     pdf.text("Price", 135, yPos + 8, { align: "center" });
//     pdf.text("Amount", pageWidth - 25, yPos + 8, { align: "right" });

//     yPos += 12;

//     // Table items
//     invoice.items.forEach((item, index) => {
//       // Row separator
//       if (index > 0) {
//         pdf.setDrawColor(220, 220, 220);
//         pdf.setLineWidth(0.3);
//         pdf.line(20, yPos, pageWidth - 20, yPos);
//       }

//       yPos += 10;

//       pdf.setFontSize(10);
//       pdf.setTextColor(0, 0, 0);
//       pdf.text(`${index + 1}`, 25, yPos);
//       pdf.text(item.description, 50, yPos);
//       pdf.text(`${item.quantity}`, 110, yPos, { align: "center" });
//       pdf.text(`Rs.${item.rate}`, 135, yPos, { align: "center" });
//       pdf.text(`Rs.${item.amount}`, pageWidth - 25, yPos, { align: "right" });

//       if (item.additionalDetails) {
//         yPos += 8;
//         pdf.setFontSize(9);
//         pdf.setTextColor(128, 128, 128);
//         pdf.text(item.additionalDetails, 50, yPos);
//         pdf.setTextColor(0, 0, 0);
//       }

//       yPos += 2;
//     });

//     // Bottom border of table
//     yPos += 5;
//     pdf.setDrawColor(0, 0, 0);
//     pdf.setLineWidth(0.5);
//     pdf.line(20, yPos, pageWidth - 20, yPos);

//     // Calculations
//     const subtotal = invoice.items.reduce((sum, item) => sum + item.amount, 0);
//     const gst = Math.round(subtotal * 0.18);
//     const discount = invoice.discount || 0;
//     const grandTotal = subtotal + gst - discount;

//     // Totals section
//     yPos += 15;
//     const totalsX = pageWidth - 70;

//     pdf.setFontSize(10);
//     pdf.setTextColor(0, 0, 0);

//     // Sub Total
//     pdf.text("Sub Total :", totalsX - 35, yPos);
//     pdf.text(`Rs.${subtotal}`, totalsX, yPos, { align: "right" });
//     yPos += 10;

//     // GST
//     pdf.text("GST (18%) :", totalsX - 35, yPos);
//     pdf.text(`Rs.${gst}`, totalsX, yPos, { align: "right" });
//     yPos += 10;

//     // Discount (if present)
//     if (discount > 0) {
//       pdf.setTextColor(255, 0, 0);
//       pdf.text("Discount :", totalsX - 35, yPos);
//       pdf.text(`Rs.${discount}`, totalsX, yPos, { align: "right" });
//       pdf.setTextColor(0, 0, 0);
//       yPos += 10;
//     }

//     // Separator line before Grand Total
//     pdf.setDrawColor(0, 0, 0);
//     pdf.setLineWidth(0.5);
//     pdf.line(totalsX - 35, yPos - 2, totalsX, yPos - 2);

//     // Grand Total
//     pdf.setFontSize(12);
//     pdf.setFont("helvetica", "bold");
//     pdf.text("Grand Total :", totalsX - 35, yPos + 5);
//     pdf.text(`Rs.${grandTotal}`, totalsX, yPos + 5, { align: "right" });
//     pdf.setFont("helvetica", "normal");

//     // Final separator line
//     yPos += 20;
//     pdf.setDrawColor(0, 0, 0);
//     pdf.setLineWidth(0.5);
//     pdf.line(20, yPos, pageWidth - 20, yPos);

//     // Notes
//     if (invoice.notes) {
//       yPos += 15;
//       pdf.setFontSize(9);
//       pdf.setTextColor(100, 100, 100);
//       pdf.text(`Note: ${invoice.notes}`, 20, yPos);
//     }

//     // Save PDF
//     pdf.save(`Invoice-${invoice.invoiceNumber}.pdf`);
//   },
// };

// export const PDFService = {
//   generateInvoicePDF: async (invoice, businessInfo) => {
//     const pdf = new jsPDF();
//     const pageWidth = pdf.internal.pageSize.width;

//     // Helper function for rupee symbol (use Unicode escape)
//     const rupee = "\u20B9"; // Unicode for ₹

//     // Header - Business Name (black like admin panel)
//     pdf.setFontSize(24);
//     pdf.setTextColor(0, 0, 0);
//     pdf.text(businessInfo.name || "Bright Canvas", 20, 30);

//     // Business details (gray like admin panel)
//     pdf.setFontSize(12);
//     pdf.setTextColor(100, 100, 100);
//     pdf.text(businessInfo.address || "", 20, 40);
//     pdf.text(businessInfo.email || "", 20, 50);
//     pdf.text(businessInfo.phone || "", 20, 60);

//     // Invoice Title and Number (blue like admin panel)
//     pdf.setFontSize(28);
//     pdf.setTextColor(59, 130, 246);
//     pdf.text(`Invoice : ${invoice.invoiceNumber}`, pageWidth - 20, 30, {
//       align: "right",
//     });

//     // Invoice and Due dates (gray like admin panel)
//     pdf.setFontSize(12);
//     pdf.setTextColor(100, 100, 100);
//     pdf.text(
//       `Invoice Date : ${new Date(invoice.invoiceDate).toLocaleDateString()}`,
//       pageWidth - 20,
//       45,
//       { align: "right" }
//     );
//     pdf.text(
//       `Due Date : ${new Date(invoice.dueDate).toLocaleDateString()}`,
//       pageWidth - 20,
//       55,
//       { align: "right" }
//     );

//     // Client Information Section
//     pdf.setFontSize(16);
//     pdf.setTextColor(0, 0, 0);
//     pdf.text("Invoice To", 20, 85);
//     pdf.text("Invoice From", pageWidth - 20, 85, { align: "right" });

//     // Client details (black name, gray details)
//     pdf.setFontSize(12);
//     pdf.setTextColor(0, 0, 0);
//     pdf.text(invoice.billToName, 20, 100);
//     pdf.setTextColor(100, 100, 100);
//     pdf.text(invoice.billToAddress, 20, 110);
//     pdf.text(invoice.billToEmail, 20, 120);
//     if (invoice.billToPhone) pdf.text(invoice.billToPhone, 20, 130);

//     // Business details on right
//     pdf.setTextColor(0, 0, 0);
//     pdf.text(businessInfo.name, pageWidth - 20, 100, { align: "right" });
//     pdf.setTextColor(100, 100, 100);
//     pdf.text(businessInfo.address, pageWidth - 20, 110, { align: "right" });
//     pdf.text(businessInfo.email, pageWidth - 20, 120, { align: "right" });
//     pdf.text(businessInfo.phone, pageWidth - 20, 130, { align: "right" });

//     // Items Table
//     let yPos = 160;

//     // Table Headers with background
//     pdf.setFillColor(248, 250, 252);
//     pdf.rect(20, yPos - 5, pageWidth - 40, 15, "F");

//     // Table border
//     pdf.setLineWidth(0.5);
//     pdf.setDrawColor(200, 200, 200);
//     pdf.rect(20, yPos - 5, pageWidth - 40, 15);

//     pdf.setFontSize(12);
//     pdf.setTextColor(0, 0, 0);
//     pdf.text("S.No", 25, yPos + 5);
//     pdf.text("Items", 50, yPos + 5);
//     pdf.text("Qty", 115, yPos + 5);
//     pdf.text("Price", 135, yPos + 5);
//     pdf.text("Amount", pageWidth - 25, yPos + 5, { align: "right" });

//     yPos += 15;

//     // Table Items with borders
//     invoice.items.forEach((item, index) => {
//       // Row border
//       pdf.setDrawColor(200, 200, 200);
//       pdf.setLineWidth(0.3);
//       pdf.line(20, yPos + 10, pageWidth - 20, yPos + 10);

//       pdf.setTextColor(0, 0, 0);
//       pdf.text(`${index + 1}`, 25, yPos + 5);
//       pdf.text(item.description, 50, yPos + 5);
//       pdf.text(`${item.quantity}`, 115, yPos + 5);
//       pdf.text(`${rupee}${item.rate.toLocaleString()}`, 135, yPos + 5);
//       pdf.text(
//         `${rupee}${item.amount.toLocaleString()}`,
//         pageWidth - 25,
//         yPos + 5,
//         { align: "right" }
//       );
//       yPos += 15;

//       if (item.additionalDetails) {
//         pdf.setFontSize(10);
//         pdf.setTextColor(128, 128, 128);
//         pdf.text(item.additionalDetails, 50, yPos);
//         pdf.setFontSize(12);
//         pdf.setTextColor(0, 0, 0);
//         yPos += 10;
//       }
//     });

//     // Bottom border for table
//     pdf.setDrawColor(0, 0, 0);
//     pdf.setLineWidth(0.5);
//     pdf.line(20, yPos, pageWidth - 20, yPos);

//     // Totals Section
//     yPos += 20;
//     const subtotal = invoice.items.reduce((sum, item) => sum + item.amount, 0);
//     const gst = subtotal * 0.18;
//     const discount = invoice.discount || 0;
//     const grandTotal = subtotal + gst - discount;

//     // Totals box (right aligned)
//     const boxWidth = 80;
//     const boxHeight = discount > 0 ? 60 : 50;
//     const boxX = pageWidth - 20 - boxWidth;
//     const boxY = yPos;

//     // Totals background
//     pdf.setFillColor(248, 250, 252);
//     pdf.rect(boxX, boxY, boxWidth, boxHeight, "F");

//     // Totals border
//     pdf.setDrawColor(200, 200, 200);
//     pdf.setLineWidth(0.5);
//     pdf.rect(boxX, boxY, boxWidth, boxHeight);

//     pdf.setFontSize(12);
//     pdf.setTextColor(0, 0, 0);

//     let totalYPos = boxY + 12;

//     // Sub Total
//     pdf.text("Sub Total :", boxX + 5, totalYPos);
//     pdf.text(
//       `${rupee}${subtotal.toLocaleString()}`,
//       boxX + boxWidth - 5,
//       totalYPos,
//       { align: "right" }
//     );
//     totalYPos += 12;

//     // GST with separator line
//     pdf.setDrawColor(200, 200, 200);
//     pdf.setLineWidth(0.3);
//     pdf.line(boxX + 5, totalYPos - 5, boxX + boxWidth - 5, totalYPos - 5);

//     pdf.text("GST (18%) :", boxX + 5, totalYPos);
//     pdf.text(
//       `${rupee}${gst.toLocaleString()}`,
//       boxX + boxWidth - 5,
//       totalYPos,
//       { align: "right" }
//     );
//     totalYPos += 12;

//     // Discount if present
//     if (discount > 0) {
//       pdf.line(boxX + 5, totalYPos - 5, boxX + boxWidth - 5, totalYPos - 5);
//       pdf.setTextColor(255, 0, 0);
//       pdf.text("Discount :", boxX + 5, totalYPos);
//       pdf.text(
//         `${rupee}${discount.toLocaleString()}`,
//         boxX + boxWidth - 5,
//         totalYPos,
//         { align: "right" }
//       );
//       pdf.setTextColor(0, 0, 0);
//       totalYPos += 12;
//     }

//     // Grand Total with strong separator
//     pdf.setDrawColor(0, 0, 0);
//     pdf.setLineWidth(1);
//     pdf.line(boxX + 5, totalYPos - 5, boxX + boxWidth - 5, totalYPos - 5);

//     pdf.setFontSize(14);
//     pdf.setFont("helvetica", "bold");
//     pdf.text("Grand Total :", boxX + 5, totalYPos);
//     pdf.text(
//       `${rupee}${grandTotal.toLocaleString()}`,
//       boxX + boxWidth - 5,
//       totalYPos,
//       { align: "right" }
//     );
//     pdf.setFont("helvetica", "normal");

//     // Final dividing line above notes
//     yPos = boxY + boxHeight + 15;
//     pdf.setDrawColor(0, 0, 0);
//     pdf.setLineWidth(0.5);
//     pdf.line(20, yPos, pageWidth - 20, yPos);

//     // Notes
//     if (invoice.notes) {
//       pdf.setFontSize(10);
//       pdf.setTextColor(100, 100, 100);
//       pdf.text(`Note: ${invoice.notes}`, 20, yPos + 15);
//     }

//     // Save PDF
//     pdf.save(`Invoice-${invoice.invoiceNumber}.pdf`);
//   },
// };
// export const PDFService = {
//   generateInvoicePDF: async (invoice, businessInfo) => {
//     const pdf = new jsPDF();
//     const pageWidth = pdf.internal.pageSize.width;

//     // Header
//     pdf.setFontSize(20);
//     pdf.setTextColor(59, 130, 246); // Blue color
//     pdf.text(businessInfo.name || "Bright Canvas", 20, 30);

//     pdf.setFontSize(12);
//     pdf.setTextColor(0, 0, 0);
//     pdf.text(businessInfo.address || "", 20, 40);
//     pdf.text(businessInfo.email || "", 20, 50);
//     pdf.text(businessInfo.phone || "", 20, 60);

//     // Invoice Title and Number
//     pdf.setFontSize(24);
//     pdf.setTextColor(59, 130, 246);
//     pdf.text(`Invoice: ${invoice.invoiceNumber}`, pageWidth - 20, 30, {
//       align: "right",
//     });

//     pdf.setFontSize(12);
//     pdf.setTextColor(0, 0, 0);
//     pdf.text(
//       `Invoice Date: ${new Date(invoice.invoiceDate).toLocaleDateString()}`,
//       pageWidth - 20,
//       45,
//       { align: "right" }
//     );
//     pdf.text(
//       `Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}`,
//       pageWidth - 20,
//       55,
//       { align: "right" }
//     );

//     // Client Information
//     pdf.setFontSize(14);
//     pdf.text("Invoice To:", 20, 85);
//     pdf.setFontSize(12);
//     pdf.text(invoice.billToName, 20, 95);
//     pdf.text(invoice.billToEmail, 20, 105);
//     pdf.text(invoice.billToAddress, 20, 115);
//     if (invoice.billToPhone) pdf.text(invoice.billToPhone, 20, 125);

//     pdf.text("Invoice From:", pageWidth - 20, 85, { align: "right" });
//     pdf.text(businessInfo.name, pageWidth - 20, 95, { align: "right" });
//     pdf.text(businessInfo.email, pageWidth - 20, 105, { align: "right" });
//     pdf.text(businessInfo.address, pageWidth - 20, 115, { align: "right" });
//     pdf.text(businessInfo.phone, pageWidth - 20, 125, { align: "right" });

//     // Items Table
//     let yPos = 150;

//     // Table Headers
//     pdf.setFillColor(248, 250, 252);
//     pdf.rect(20, yPos - 5, pageWidth - 40, 15, "F");

//     pdf.setFontSize(12);
//     pdf.text("S.No", 25, yPos + 5);
//     pdf.text("Items", 50, yPos + 5);
//     pdf.text("Qty", 120, yPos + 5);
//     pdf.text("Price", 140, yPos + 5);
//     pdf.text("Amount", pageWidth - 25, yPos + 5, { align: "right" });

//     yPos += 20;

//     // Table Items
//     invoice.items.forEach((item, index) => {
//       pdf.text(`${index + 1}`, 25, yPos);
//       pdf.text(item.description, 50, yPos);
//       pdf.text(`${item.quantity}`, 120, yPos);
//       pdf.text(`₹${item.rate.toLocaleString()}`, 140, yPos);
//       pdf.text(`₹${item.amount.toLocaleString()}`, pageWidth - 25, yPos, {
//         align: "right",
//       });
//       yPos += 15;

//       if (item.additionalDetails) {
//         pdf.setFontSize(10);
//         pdf.setTextColor(128, 128, 128);
//         pdf.text(item.additionalDetails, 50, yPos);
//         pdf.setFontSize(12);
//         pdf.setTextColor(0, 0, 0);
//         yPos += 10;
//       }
//     });

//     // Totals
//     yPos += 20;
//     const subtotal = invoice.items.reduce((sum, item) => sum + item.amount, 0);
//     const gst = subtotal * 0.18; // 18% GST
//     const discount = invoice.discount || 0;
//     const grandTotal = subtotal + gst - discount;

//     pdf.text("Sub Total:", pageWidth - 80, yPos);
//     pdf.text(`₹${subtotal.toLocaleString()}`, pageWidth - 25, yPos, {
//       align: "right",
//     });
//     yPos += 10;

//     pdf.text("GST (18%):", pageWidth - 80, yPos);
//     pdf.text(`₹${gst.toLocaleString()}`, pageWidth - 25, yPos, {
//       align: "right",
//     });
//     yPos += 10;

//     if (discount > 0) {
//       pdf.setTextColor(255, 0, 0);
//       pdf.text("Discount:", pageWidth - 80, yPos);
//       pdf.text(`₹${discount.toLocaleString()}`, pageWidth - 25, yPos, {
//         align: "right",
//       });
//       pdf.setTextColor(0, 0, 0);
//       yPos += 10;
//     }

//     // Grand Total
//     pdf.setFontSize(14);
//     pdf.text("Grand Total:", pageWidth - 80, yPos + 5);
//     pdf.text(`₹${grandTotal.toLocaleString()}`, pageWidth - 25, yPos + 5, {
//       align: "right",
//     });

//     // Notes
//     if (invoice.notes) {
//       yPos += 30;
//       pdf.setFontSize(10);
//       pdf.text(`Note: ${invoice.notes}`, 20, yPos);
//     }

//     // Save PDF
//     pdf.save(`Invoice-${invoice.invoiceNumber}.pdf`);
//   },
// };
