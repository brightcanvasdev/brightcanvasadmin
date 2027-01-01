import jsPDF from "jspdf";
import { day, money, paymentLines, totals } from "./invoiceFormat";

const LEFT = 20;
const BLACK = [20, 20, 20];
const GREY = [95, 95, 95];
const ORANGE = [200, 68, 14];

export const PDFService = {
  buildInvoicePDF: (invoice, business) => {
    const pdf = new jsPDF();
    const right = pdf.internal.pageSize.width - LEFT;
    const bottom = pdf.internal.pageSize.height - 20;
    let y = 25;

    // Starts a new page when the next block would run off this one.
    const room = (height) => {
      if (y + height <= bottom) return;
      pdf.addPage();
      y = 25;
    };
    const style = (size, colour, weight = "normal") => {
      pdf.setFontSize(size);
      pdf.setTextColor(...colour);
      pdf.setFont("helvetica", weight);
    };
    const line = (from = LEFT) => {
      pdf.setDrawColor(205, 205, 205);
      pdf.setLineWidth(0.3);
      pdf.line(from, y, right, y);
    };
    // Writes wrapped lines and returns where the text ended.
    const lines = (values, x, top, width, options) => {
      let at = top;
      values.filter(Boolean).forEach((value) => {
        pdf.splitTextToSize(String(value), width).forEach((row) => {
          pdf.text(row, x, at, options);
          at += 5.5;
        });
      });
      return at;
    };

    // Business on the left, invoice number and dates on the right
    style(20, BLACK, "bold");
    pdf.text(business.name || "Bright Canvas", LEFT, y);
    style(18, ORANGE, "bold");
    pdf.text(`Invoice ${invoice.invoiceNumber || ""}`, right, y, {
      align: "right",
    });
    style(10, GREY);
    const fromEnd = lines(
      [
        business.address,
        business.email,
        business.phone,
        business.gstin && `GSTIN: ${business.gstin}`,
      ],
      LEFT,
      y + 9,
      90
    );
    lines(
      [
        `Invoice date: ${day(invoice.invoiceDate)}`,
        `Due date: ${day(invoice.dueDate)}`,
      ],
      right,
      y + 9,
      70,
      { align: "right" }
    );

    y = fromEnd + 6;
    style(11, BLACK, "bold");
    pdf.text("Invoice to", LEFT, y);
    style(10, BLACK);
    y = lines([invoice.billToName], LEFT, y + 6.5, 110);
    style(10, GREY);
    y = lines(
      [invoice.billToAddress, invoice.billToEmail, invoice.billToPhone],
      LEFT,
      y,
      110
    );

    // Items
    const tableHead = () => {
      pdf.setFillColor(245, 245, 245);
      pdf.rect(LEFT, y, right - LEFT, 10, "F");
      style(10, BLACK, "bold");
      pdf.text("No.", LEFT + 3, y + 6.5);
      pdf.text("Item", LEFT + 15, y + 6.5);
      pdf.text("Qty", 122, y + 6.5, { align: "right" });
      pdf.text("Price", 153, y + 6.5, { align: "right" });
      pdf.text("Amount", right - 3, y + 6.5, { align: "right" });
      y += 10;
    };
    y += 6;
    room(30);
    tableHead();

    (invoice.items || []).forEach((item, index) => {
      style(10, BLACK);
      const title = pdf.splitTextToSize(item.description || "", 72);
      style(9, GREY);
      const details = item.additionalDetails
        ? pdf.splitTextToSize(item.additionalDetails, 72)
        : [];
      const height = 7 + title.length * 5 + details.length * 4.5;
      if (y + height > bottom) {
        pdf.addPage();
        y = 25;
        tableHead();
      }
      style(10, BLACK);
      pdf.text(String(index + 1), LEFT + 3, y + 7);
      pdf.text(title, LEFT + 15, y + 7, { lineHeightFactor: 1.4 });
      pdf.text(String(item.quantity), 122, y + 7, { align: "right" });
      pdf.text(`Rs. ${money(item.rate)}`, 153, y + 7, { align: "right" });
      pdf.text(`Rs. ${money(item.amount)}`, right - 3, y + 7, {
        align: "right",
      });
      if (details.length) {
        style(9, GREY);
        pdf.text(details, LEFT + 15, y + 7 + title.length * 5, {
          lineHeightFactor: 1.4,
        });
      }
      y += height;
      line();
    });

    // Totals
    const sum = totals(invoice);
    const totalRow = (label, value) => {
      pdf.text(label, 125, y);
      pdf.text(value, right - 3, y, { align: "right" });
      y += 7;
    };
    room(40);
    y += 9;
    style(10, BLACK);
    totalRow("Subtotal", `Rs. ${money(sum.subtotal)}`);
    totalRow("GST (18%)", `Rs. ${money(sum.gst)}`);
    if (sum.discount > 0) totalRow("Discount", `- Rs. ${money(sum.discount)}`);
    y -= 2;
    line(125);
    y += 7;
    style(12, BLACK, "bold");
    totalRow("Grand total", `Rs. ${money(sum.grandTotal)}`);

    const payment = paymentLines(business);
    if (payment.length) {
      room(18 + payment.length * 6);
      y += 6;
      line();
      y += 9;
      style(11, BLACK, "bold");
      pdf.text("Payment details", LEFT, y);
      y += 7;
      payment.forEach(([label, value]) => {
        style(10, GREY);
        pdf.text(label, LEFT, y);
        style(10, BLACK);
        y = lines([value], LEFT + 34, y, 120) + 0.5;
      });
    }

    if (invoice.notes) {
      style(9, GREY);
      const notes = pdf.splitTextToSize(`Note: ${invoice.notes}`, right - LEFT);
      y += 8;
      notes.forEach((row) => {
        room(5);
        pdf.text(row, LEFT, y);
        y += 4.5;
      });
    }

    // Client signs on the left, our stamp is on the right. Never split by a page.
    room(64);
    y += 6;
    line();
    y += 9;
    const ours = 125;
    style(10, BLACK, "bold");
    pdf.text("Accepted by client", LEFT, y);
    pdf.text(`For ${business.name || "Bright Canvas"}`, ours, y);
    if (business.signature) {
      const { width, height } = pdf.getImageProperties(business.signature);
      const scale = Math.min((right - ours) / width, 27 / height);
      pdf.addImage(
        business.signature,
        "PNG",
        ours,
        y + 4,
        width * scale,
        height * scale
      );
    }
    y += 34;
    pdf.setDrawColor(120, 120, 120);
    pdf.line(LEFT, y, LEFT + 65, y);
    pdf.line(ours, y, right, y);
    style(9, GREY);
    pdf.text("Signature and stamp", LEFT, y + 5);
    pdf.text("Authorised signatory", ours, y + 5);
    pdf.text("Name:", LEFT, y + 13);
    pdf.text("Date:", LEFT + 40, y + 13);
    return pdf;
  },

  generateInvoicePDF: async (invoice, business) => {
    const number = String(invoice.invoiceNumber || "").replace(/[^\w-]/g, "");
    PDFService.buildInvoicePDF(invoice, business).save(`Invoice-${number}.pdf`);
  },
};
