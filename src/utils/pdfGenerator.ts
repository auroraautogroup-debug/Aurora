import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { VehicleSale, VehicleExpense, Vehicle, AURORA_DEALERSHIP } from "../types";

// Format currency helper
const formatCAD = (val: number) => {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0
  }).format(val);
};

// Colors palette
const COLORS: Record<string, [number, number, number]> = {
  PRIMARY: [15, 23, 42],      // Slate 900
  SECONDARY: [79, 70, 229],   // Indigo 600
  ACCENT_GREEN: [16, 185, 129], // Emerald 500
  ACCENT_RED: [239, 68, 68],  // Rose 500
  LIGHT_BG: [248, 250, 252],  // Slate 50
  BORDER: [226, 232, 240],    // Slate 200
  TEXT_DARK: [30, 41, 59],    // Slate 800
  TEXT_MUTED: [100, 116, 139] // Slate 500
};

// Header decorator helper
function addDocumentHeader(doc: jsPDF, title: string, subtitle: string) {
  const pageWidth = doc.internal.pageSize.width;

  // Background Header Accents
  doc.setFillColor(COLORS.PRIMARY[0], COLORS.PRIMARY[1], COLORS.PRIMARY[2]);
  doc.rect(0, 0, pageWidth, 40, "F");

  // Accent line
  doc.setFillColor(COLORS.SECONDARY[0], COLORS.SECONDARY[1], COLORS.SECONDARY[2]);
  doc.rect(0, 40, pageWidth, 3, "F");

  // Brand Info Text (Left)
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(AURORA_DEALERSHIP.name.toUpperCase(), 15, 18);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(203, 213, 225); // Slate 300
  doc.text(`${AURORA_DEALERSHIP.address}  |  Tel: ${AURORA_DEALERSHIP.phone}`, 15, 26);
  doc.text(`Email: ${AURORA_DEALERSHIP.email}`, 15, 31);

  // Document Title (Right align)
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(title, pageWidth - 15, 20, { align: "right" });

  doc.setFont("helvetica", "italic");
  doc.setFontSize(8);
  doc.setTextColor(191, 219, 254); // Blue 200
  doc.text(subtitle, pageWidth - 15, 28, { align: "right" });
}

// Footer paging helper
function addDocumentFooter(doc: jsPDF, totalPages: number) {
  const pageCount = (doc.internal as any).pages.length - 1;
  const pageWidth = doc.internal.pageSize.width;
  const pageHeight = doc.internal.pageSize.height;

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    
    // Light border at bottom
    doc.setDrawColor(COLORS.BORDER[0], COLORS.BORDER[1], COLORS.BORDER[2]);
    doc.setLineWidth(0.5);
    doc.line(15, pageHeight - 15, pageWidth - 15, pageHeight - 15);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(COLORS.TEXT_MUTED[0], COLORS.TEXT_MUTED[1], COLORS.TEXT_MUTED[2]);
    
    // Confidential Notice
    doc.text("AURORA MOTORS - PRIVATE ADMINISTRATIVE PORTAL  |  CONFIDENTIAL", 15, pageHeight - 10);
    
    // Pagination
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - 15, pageHeight - 10, { align: "right" });
  }
}

// Draw Summary KPI Card Info
function drawKpiCard(
  doc: jsPDF, 
  x: number, 
  y: number, 
  width: number, 
  height: number, 
  label: string, 
  value: string, 
  highlightColor?: [number, number, number]
) {
  // Background card
  doc.setFillColor(COLORS.LIGHT_BG[0], COLORS.LIGHT_BG[1], COLORS.LIGHT_BG[2]);
  doc.setDrawColor(COLORS.BORDER[0], COLORS.BORDER[1], COLORS.BORDER[2]);
  doc.roundedRect(x, y, width, height, 2, 2, "FD");

  // Indicator ribbon on the left
  const ribbonColor = highlightColor || COLORS.SECONDARY;
  doc.setFillColor(ribbonColor[0], ribbonColor[1], ribbonColor[2]);
  doc.rect(x, y, 3, height, "F");

  // Label text
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(COLORS.TEXT_MUTED[0], COLORS.TEXT_MUTED[1], COLORS.TEXT_MUTED[2]);
  doc.text(label.toUpperCase(), x + 8, y + 12);

  // Value text
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(COLORS.PRIMARY[0], COLORS.PRIMARY[1], COLORS.PRIMARY[2]);
  doc.text(value, x + 8, y + 26);
}

/**
 * EXPORT 1: CONSOLIDATED FINANCIAL SUMMARY PDF
 */
export function exportConsolidatedFinancialPDF(data: {
  sales: VehicleSale[];
  expenses: VehicleExpense[];
  selectedYear: string;
  metrics: {
    totalSales: number;
    totalProfit: number;
    totalExpenses: number;
    profitMargin: number;
  };
  monthlyChartData: Array<{ month: string; sales: number; profit: number; expenses: number }>;
  expensesCategoryData: Array<{ name: string; value: number }>;
}) {
  const doc = new jsPDF("p", "mm", "a4");
  const pageWidth = doc.internal.pageSize.width;

  addDocumentHeader(
    doc, 
    "FINANCIAL SUMMARY REPORT", 
    `Fiscal Period: ${data.selectedYear}  | Generated: ${new Date().toLocaleDateString()}`
  );

  let currentY = 55;

  // Key KPI Cards Grid (4 columns)
  const cardWidth = (pageWidth - 30 - 9) / 4; // 4 balanced cards
  drawKpiCard(doc, 15, currentY, cardWidth, 34, "Gross sales", formatCAD(data.metrics.totalSales), COLORS.SECONDARY);
  drawKpiCard(doc, 15 + cardWidth + 3, currentY, cardWidth, 34, "Net profit", formatCAD(data.metrics.totalProfit), COLORS.ACCENT_GREEN);
  drawKpiCard(doc, 15 + (cardWidth + 3) * 2, currentY, cardWidth, 34, "Recond costs", formatCAD(data.metrics.totalExpenses), COLORS.ACCENT_RED);
  drawKpiCard(doc, 15 + (cardWidth + 3) * 3, currentY, cardWidth, 34, "Profit margin", `${data.metrics.profitMargin.toFixed(1)}%`, COLORS.PRIMARY);

  currentY += 46;

  // Header for Monthly breakdown table
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(COLORS.PRIMARY[0], COLORS.PRIMARY[1], COLORS.PRIMARY[2]);
  doc.text("MONTH-OVER-MONTH PERFORMANCE LEDGER SUMMARY", 15, currentY);
  
  currentY += 4;

  const tableBody = data.monthlyChartData.map(item => [
    item.month,
    formatCAD(item.sales),
    formatCAD(item.profit),
    formatCAD(item.expenses),
    item.sales > 0 ? `${((item.profit / item.sales) * 100).toFixed(1)}%` : "0.0%"
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [["Month Period", "Gross Sales (CAD)", "Net Closed Profit (CAD)", "Recon Spend (CAD)", "Estimated Margin"]],
    body: tableBody,
    theme: "striped",
    headStyles: {
      fillColor: COLORS.PRIMARY,
      textColor: [255, 255, 255],
      fontSize: 9,
      fontStyle: "bold",
      halign: "center"
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: COLORS.TEXT_DARK
    },
    columnStyles: {
      0: { fontStyle: "bold" },
      1: { halign: "right" },
      2: { halign: "right", fontStyle: "bold", textColor: COLORS.ACCENT_GREEN },
      3: { halign: "right" },
      4: { halign: "center" }
    },
    margin: { left: 15, right: 15 }
  });

  // Check if we need to add a page or we have room for the reconditioning share
  const finalY = (doc as any).lastAutoTable.finalY + 12;
  currentY = finalY;

  if (currentY > 210) {
    doc.addPage();
    addDocumentHeader(
      doc, 
      "FINANCIAL SUMMARY REPORT", 
      `Fiscal Period: ${data.selectedYear}  | Continued`
    );
    currentY = 55;
  }

  // Audit Spend Category breakdown table
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(COLORS.PRIMARY[0], COLORS.PRIMARY[1], COLORS.PRIMARY[2]);
  doc.text("RECONDITIONING WORK SPEND CATEGORIZATION", 15, currentY);

  currentY += 4;

  const categoryBody = data.expensesCategoryData.map(item => [
    item.name,
    formatCAD(item.value),
    data.metrics.totalExpenses > 0 ? `${((item.value / data.metrics.totalExpenses) * 100).toFixed(1)}%` : "0.0%"
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [["Reconditioning Task Category", "Accumulated Spend", "Total Share Percentage"]],
    body: categoryBody.length > 0 ? categoryBody : [["No expenses recorded inside active filters", "-", "-"]],
    theme: "striped",
    headStyles: {
      fillColor: COLORS.SECONDARY,
      textColor: [255, 255, 255],
      fontSize: 9,
      fontStyle: "bold"
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: COLORS.TEXT_DARK
    },
    columnStyles: {
      0: { fontStyle: "bold" },
      1: { halign: "right" },
      2: { halign: "center" }
    },
    margin: { left: 15, right: 15 }
  });

  // Footers
  addDocumentFooter(doc, 0);

  // Download PDF
  doc.save(`Aurora_Financial_Summary_${data.selectedYear || "All"}_Year.pdf`);
}

/**
 * EXPORT 2: DETAILED SALES LEDGER PDF REPORT
 */
export function exportSalesLedgerPDF(data: {
  sales: VehicleSale[];
  selectedYear: string;
  metrics: {
    totalSales: number;
    totalProfit: number;
    salesCount: number;
  };
}) {
  const doc = new jsPDF("p", "mm", "a4");
  const pageWidth = doc.internal.pageSize.width;

  addDocumentHeader(
    doc, 
    "SALES LEDGER AUDIT REPORT", 
    `Fiscal Period: ${data.selectedYear}  | Generated: ${new Date().toLocaleDateString()}`
  );

  let currentY = 55;

  // KPI Summary
  const cardWidth = (pageWidth - 30 - 6) / 3;
  drawKpiCard(doc, 15, currentY, cardWidth, 34, "Cumulative Sales Value", formatCAD(data.metrics.totalSales), COLORS.PRIMARY);
  drawKpiCard(doc, 15 + cardWidth + 3, currentY, cardWidth, 34, "Net Ledger Closed Profits", formatCAD(data.metrics.totalProfit), COLORS.ACCENT_GREEN);
  drawKpiCard(doc, 15 + (cardWidth + 3) * 2, currentY, cardWidth, 34, "Vehicles Transacted", `${data.metrics.salesCount} Cars Sold`, COLORS.SECONDARY);

  currentY += 46;

  // Title for Details Table
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(COLORS.PRIMARY[0], COLORS.PRIMARY[1], COLORS.PRIMARY[2]);
  doc.text("DETAILED CHRONOLOGICAL VEHICLE SALES LEDGER REPORT", 15, currentY);

  currentY += 4;

  const salesSorted = [...data.sales].sort((a,b) => b.saleDate.localeCompare(a.saleDate));

  const tableBody = salesSorted.map(item => [
    item.saleDate,
    item.vehicleName,
    item.customerName,
    item.paymentMethod || "Cash/Bank Transfer",
    formatCAD(item.sellingPrice),
    formatCAD(item.profit)
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [["Date", "Vehicle Sold", "Customer Details", "Payment Type", "Sell Value", "Net Profit"]],
    body: tableBody.length > 0 ? tableBody : [["No Sales matching selection found", "", "", "", "", ""]],
    theme: "striped",
    headStyles: {
      fillColor: COLORS.PRIMARY,
      textColor: [255, 255, 255],
      fontSize: 8.5,
      fontStyle: "bold",
      halign: "center"
    },
    bodyStyles: {
      fontSize: 8,
      textColor: COLORS.TEXT_DARK
    },
    columnStyles: {
      0: { fontStyle: "bold", halign: "center" },
      1: { fontStyle: "bold" },
      2: {},
      3: { halign: "center" },
      4: { halign: "right", fontStyle: "bold" },
      5: { halign: "right", fontStyle: "bold", textColor: COLORS.ACCENT_GREEN }
    },
    margin: { left: 15, right: 15 }
  });

  addDocumentFooter(doc, 0);
  doc.save(`Aurora_Sales_Ledger_${data.selectedYear || "All"}_Year.pdf`);
}

/**
 * EXPORT 3: VEHICLE RECONDITIONING & EXPENSES AUDIT REPORT PDF
 */
export function exportExpenseAuditPDF(data: {
  expenses: VehicleExpense[];
  selectedYear: string;
  metrics: {
    totalExpenses: number;
    expensesCount: number;
  };
  vehicles: Vehicle[];
}) {
  const doc = new jsPDF("p", "mm", "a4");
  const pageWidth = doc.internal.pageSize.width;

  addDocumentHeader(
    doc, 
    "RECONDITION EXPENSES AUDIT", 
    `Fiscal Period: ${data.selectedYear}  | Generated: ${new Date().toLocaleDateString()}`
  );

  let currentY = 55;

  // KPI Summary Card Header
  const cardWidth = (pageWidth - 30 - 3) / 2;
  drawKpiCard(doc, 15, currentY, cardWidth, 34, "Cumulative Prep / Repair Recond Costs", formatCAD(data.metrics.totalExpenses), COLORS.ACCENT_RED);
  drawKpiCard(doc, 15 + cardWidth + 3, currentY, cardWidth, 34, "Logged Conditioning Tasks", `${data.metrics.expensesCount} Repairs Registered`, COLORS.SECONDARY);

  currentY += 46;

  // Table header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(COLORS.PRIMARY[0], COLORS.PRIMARY[1], COLORS.PRIMARY[2]);
  doc.text("PREPARATION & WORK RECON AUDIT RECORDS LOG", 15, currentY);

  currentY += 4;

  const expensesSorted = [...data.expenses].sort((a,b) => b.date.localeCompare(a.date));

  const tableBody = expensesSorted.map(e => {
    const v = data.vehicles.find((car) => car.id === e.vehicleId);
    const carIdentifier = v ? `${v.year} ${v.make} ${v.model} (${v.stockNumber})` : "Unknown Vehicle";
    return [
      e.date || "-",
      carIdentifier,
      e.type.charAt(0).toUpperCase() + e.type.slice(1),
      e.description || "N/A",
      formatCAD(e.amount)
    ];
  });

  autoTable(doc, {
    startY: currentY,
    head: [["Repair Date", "Associated Vehicle Ref", "Expense Category", "Work Details Description", "Amount Spent"]],
    body: tableBody.length > 0 ? tableBody : [["No reconditioning tasks match current selection", "", "", "", ""]],
    theme: "striped",
    headStyles: {
      fillColor: COLORS.PRIMARY,
      textColor: [255, 255, 255],
      fontSize: 8.5,
      fontStyle: "bold"
    },
    bodyStyles: {
      fontSize: 8,
      textColor: COLORS.TEXT_DARK
    },
    columnStyles: {
      0: { fontStyle: "bold" },
      1: { fontStyle: "bold" },
      2: {},
      3: { cellWidth: 55 },
      4: { halign: "right", fontStyle: "bold", textColor: COLORS.ACCENT_RED }
    },
    margin: { left: 15, right: 15 }
  });

  addDocumentFooter(doc, 0);
  doc.save(`Aurora_Reconditioning_Audit_${data.selectedYear || "All"}_Year.pdf`);
}
