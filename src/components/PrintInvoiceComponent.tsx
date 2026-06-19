import React, { useState, useEffect } from "react";
import { Printer, X, Edit2, Check, Cloud, RefreshCw, FileText, FileSpreadsheet, CreditCard, User, Landmark, ShieldAlert, BadgeCheck, Receipt, Plus, Trash2 } from "lucide-react";
import { VehicleSale, Vehicle, Invoice, AURORA_DEALERSHIP } from "../types";
import { addInvoice } from "../db";

const dealershipLogo = "/src/assets/images/dealership_logo_1781884374928.jpg";

interface PrintInvoiceComponentProps {
  sale: VehicleSale;
  vehicles: Vehicle[];
  existingInvoices: Invoice[];
  onClose: () => void;
  onInvoiceSaved?: () => void;
}

export default function PrintInvoiceComponent({
  sale,
  vehicles,
  existingInvoices,
  onClose,
  onInvoiceSaved
}: PrintInvoiceComponentProps) {
  // Find associated vehicle to prefill VIN/Stock metadata
  const associatedVehicle = vehicles.find((v) => v.id === sale.vehicleId);

  // Try to find if we already have an invoice saved in Firestore for this sale ID
  const associatedInvoice = existingInvoices.find((inv) => inv.saleId === sale.id);

  // Parse Year/Make/Model from sale.vehicleName if vehicle is missing from database
  let parsedYear = 2022;
  let parsedMake = "Dealership";
  let parsedModel = "Certified Vehicle";

  if (associatedVehicle) {
    parsedYear = associatedVehicle.year;
    parsedMake = associatedVehicle.make;
    parsedModel = associatedVehicle.model;
  } else {
    // Attempt parsing from "2018 Mazda CX-5" etc.
    const parts = sale.vehicleName.split(" ");
    if (parts.length > 0) {
      const yearNum = parseInt(parts[0], 10);
      if (!isNaN(yearNum)) {
        parsedYear = yearNum;
        parsedMake = parts[1] || "Dealership";
        parsedModel = parts.slice(2).join(" ") || "Certified Vehicle";
      } else {
        parsedMake = parts[0] || "Dealership";
        parsedModel = parts.slice(1).join(" ") || "Certified Vehicle";
      }
    }
  }

  // --- Core State Variables (fully editable to accommodate dealer adjustments) ---
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  
  const [customerCity, setCustomerCity] = useState("Fredericton");
  const [customerProvince, setCustomerProvince] = useState("New Brunswick");
  const [customerPostalCode, setCustomerPostalCode] = useState("E3C 2J4");

  const [vehicleYear, setVehicleYear] = useState(2022);
  const [vehicleMake, setVehicleMake] = useState("");
  const [vehicleModel, setVehicleModel] = useState("");
  const [vehicleVIN, setVehicleVIN] = useState("");
  const [vehicleStock, setVehicleStock] = useState("");
  const [vehicleOdometer, setVehicleOdometer] = useState("");
  const [vehicleColor, setVehicleColor] = useState("");

  const [dealerCode, setDealerCode] = useState("10570");
  const [licenseNumber, setLicenseNumber] = useState("");

  const [sellingPrice, setSellingPrice] = useState(0);
  const [docFee, setDocFee] = useState(495); // Standard NB documentation fee
  const [licensingFee, setLicensingFee] = useState(95); // Standard NB licensing fee
  const [tradeInAllowance, setTradeInAllowance] = useState(0); // Trade-in credit
  const [warrantyPrice, setWarrantyPrice] = useState(0); // Extended warranty package cost
  const [taxRate, setTaxRate] = useState(15); // NB HST is 15%
  const [paymentMethod, setPaymentMethod] = useState("");
  
  const [isPaid, setIsPaid] = useState(true);
  const [customNotes, setCustomNotes] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"idle" | "success" | "error">("idle");
  const [initialLoadedSaleId, setInitialLoadedSaleId] = useState("");

  const [dealerSignDate, setDealerSignDate] = useState("");
  const [buyerSignDate, setBuyerSignDate] = useState("");

  const [lineItems, setLineItems] = useState<Array<{ description: string; qty: string; unitPrice: string }>>([]);

  // Load state from Firestore record or fall back to Sale record values
  useEffect(() => {
    if (sale && sale.id !== initialLoadedSaleId) {
      setInitialLoadedSaleId(sale.id);
      
      if (associatedInvoice) {
        setInvoiceNumber(associatedInvoice.invoiceNumber);
        setInvoiceDate(associatedInvoice.date);
        setCustomerName(associatedInvoice.customerName);
        setCustomerPhone(associatedInvoice.customerPhone);
        setCustomerEmail(associatedInvoice.customerEmail);
        setCustomerAddress(associatedInvoice.customerAddress || sale.customerAddress || "");
        
        setCustomerCity(associatedInvoice.customerCity || "Fredericton");
        setCustomerProvince(associatedInvoice.customerProvince || "New Brunswick");
        setCustomerPostalCode(associatedInvoice.customerPostalCode || "E3C 2J4");

        setVehicleYear(associatedInvoice.vehicleYear);
        setVehicleMake(associatedInvoice.vehicleMake);
        setVehicleModel(associatedInvoice.vehicleModel);
        setVehicleVIN(associatedInvoice.vehicleVIN);
        setVehicleStock(associatedInvoice.vehicleStock || associatedVehicle?.stockNumber || "ST-REGULAR");
        setVehicleOdometer(associatedInvoice.vehicleOdometer || (associatedVehicle?.mileage !== undefined ? String(associatedVehicle.mileage) : ""));
        setVehicleColor(associatedInvoice.vehicleColor || associatedVehicle?.exteriorColor || "");

        setDealerCode(associatedInvoice.dealerCode || "10570");
        setLicenseNumber(associatedInvoice.licenseNumber || "");

        setSellingPrice(associatedInvoice.salePrice);
        setDocFee(associatedInvoice.fees);
        setLicensingFee(associatedInvoice.licensingFee !== undefined ? associatedInvoice.licensingFee : 95);
        setTradeInAllowance(associatedInvoice.tradeInAllowance !== undefined ? associatedInvoice.tradeInAllowance : 0);
        setWarrantyPrice(associatedInvoice.warrantyPrice !== undefined ? associatedInvoice.warrantyPrice : 0);
        setTaxRate(associatedInvoice.taxRate !== undefined ? associatedInvoice.taxRate : 15);
        setPaymentMethod(associatedInvoice.paymentMethod);
        setIsPaid(associatedInvoice.isPaid !== undefined ? associatedInvoice.isPaid : true);
        setCustomNotes(associatedInvoice.customNotes || "");
        setDealerSignDate(associatedInvoice.dealerSignDate || associatedInvoice.date || sale.saleDate || new Date().toISOString().substring(0, 10));
        setBuyerSignDate(associatedInvoice.buyerSignDate || associatedInvoice.date || sale.saleDate || new Date().toISOString().substring(0, 10));

        if (associatedInvoice.lineItems && associatedInvoice.lineItems.length > 0) {
          setLineItems(associatedInvoice.lineItems);
        } else {
          // Reconstruct default lines matching amounts
          const items = [
            {
              description: `${associatedInvoice.vehicleYear} ${associatedInvoice.vehicleMake} ${associatedInvoice.vehicleModel} (STOCK: ${associatedInvoice.vehicleStock || "ST-REGULAR"})`,
              qty: "1",
              unitPrice: String(associatedInvoice.salePrice)
            },
            {
              description: "Dealer Documentation & Prep Fee",
              qty: "1",
              unitPrice: String(associatedInvoice.fees)
            },
            {
              description: "Provincial Licensing & Registration Tag Fee",
              qty: "1",
              unitPrice: String(associatedInvoice.licensingFee !== undefined ? associatedInvoice.licensingFee : 95)
            }
          ];
          if (associatedInvoice.warrantyPrice && associatedInvoice.warrantyPrice > 0) {
            items.push({
              description: "Extended CPO Mechanical Warranty Cover",
              qty: "1",
              unitPrice: String(associatedInvoice.warrantyPrice)
            });
          }
          if (associatedInvoice.tradeInAllowance && associatedInvoice.tradeInAllowance > 0) {
            items.push({
              description: "Trade-In Vehicle Allowance Credit",
              qty: "1",
              unitPrice: String(-associatedInvoice.tradeInAllowance)
            });
          }
          while (items.length < 9) {
            items.push({ description: "", qty: "", unitPrice: "" });
          }
          setLineItems(items);
        }
      } else {
        const randInv = `INV-${new Date(sale.saleDate).getFullYear() || "2026"}-${Math.floor(1000 + Math.random() * 9000)}`;
        setInvoiceNumber(randInv);
        setInvoiceDate(sale.saleDate || new Date().toISOString().substring(0, 10));
        setCustomerName(sale.customerName);
        setCustomerPhone(sale.customerPhone);
        setCustomerEmail(sale.customerEmail);
        setCustomerAddress(sale.customerAddress || "");
        
        setCustomerCity("Fredericton");
        setCustomerProvince("New Brunswick");
        setCustomerPostalCode("E3C 2J4");

        const parsedYr = associatedVehicle ? associatedVehicle.year : parsedYear;
        const parsedMk = associatedVehicle ? associatedVehicle.make : parsedMake;
        const parsedMd = associatedVehicle ? associatedVehicle.model : parsedModel;

        setVehicleYear(parsedYr);
        setVehicleMake(parsedMk);
        setVehicleModel(parsedMd);
        setVehicleVIN(associatedVehicle?.vin || "UNASSIGNED-VIN");
        setVehicleStock(associatedVehicle?.stockNumber || "ST-REGULAR");
        setVehicleOdometer(associatedVehicle?.mileage !== undefined ? String(associatedVehicle.mileage) : "");
        setVehicleColor(associatedVehicle?.exteriorColor || "");

        setDealerCode("10570");
        setLicenseNumber("");

        setSellingPrice(sale.sellingPrice);
        setDocFee(495);
        setLicensingFee(95);
        setTradeInAllowance(0);
        setWarrantyPrice(0);
        setTaxRate(15);
        setPaymentMethod(sale.paymentMethod || "Credit-CPO");
        setIsPaid(true);
        setCustomNotes(sale.notes || "");
        setDealerSignDate(sale.saleDate || new Date().toISOString().substring(0, 10));
        setBuyerSignDate(sale.saleDate || new Date().toISOString().substring(0, 10));

        const items = [
          {
            description: `${parsedYr} ${parsedMk} ${parsedMd} (STOCK: ${associatedVehicle?.stockNumber || "ST-REGULAR"})`,
            qty: "1",
            unitPrice: String(sale.sellingPrice)
          },
          {
            description: "Dealer Documentation & Prep Fee",
            qty: "1",
            unitPrice: "495"
          },
          {
            description: "Provincial Licensing & Registration Tag Fee",
            qty: "1",
            unitPrice: "95"
          },
        ];
        while (items.length < 9) {
          items.push({ description: "", qty: "", unitPrice: "" });
        }
        setLineItems(items);
      }
    }
  }, [sale, associatedInvoice, associatedVehicle, initialLoadedSaleId]);

  // Handlers for modifying the editable line item rows
  const handleLineItemChange = (index: number, field: "description" | "qty" | "unitPrice", value: string) => {
    const updated = [...lineItems];
    updated[index] = {
      ...updated[index],
      [field]: value
    };
    setLineItems(updated);
  };

  // Dynamic Live Financial Calculations off the interactive line items grid
  const calculatedSubtotal = lineItems.reduce((acc, item) => {
    const qty = parseFloat(item.qty) || 0;
    const price = parseFloat(item.unitPrice) || 0;
    return acc + (qty * price);
  }, 0);

  const calculatedTaxes = Math.max(0, (calculatedSubtotal * taxRate) / 100);
  const calculatedGrandTotal = calculatedSubtotal + calculatedTaxes;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "CAD",
      maximumFractionDigits: 2
    }).format(val);
  };

  const handlePrint = (e: React.MouseEvent) => {
    e.preventDefault();
    window.print();
  };

  // Persist current custom values to Firestore collection
  const handleSaveToCloud = async () => {
    setSaving(true);
    setSaveStatus("idle");
    try {
      const payload: Omit<Invoice, "id" | "createdAt"> = {
        invoiceNumber,
        saleId: sale.id,
        date: invoiceDate,
        customerName,
        customerPhone,
        customerEmail,
        vehicleYear,
        vehicleMake,
        vehicleModel,
        vehicleVIN,
        salePrice: parseFloat(String(sellingPrice)) || 0,
        taxes: parseFloat(String(calculatedTaxes)) || 0,
        fees: parseFloat(String(docFee)) || 0,
        total: parseFloat(String(calculatedGrandTotal)) || 0,
        paymentMethod,

        // Custom parameters
        customerAddress,
        customerCity,
        customerProvince,
        customerPostalCode,
        vehicleStock,
        vehicleOdometer,
        vehicleColor,
        dealerCode,
        licenseNumber,
        lineItems,
        customNotes,
        dealerSignDate,
        buyerSignDate,
        licensingFee,
        tradeInAllowance,
        warrantyPrice,
        taxRate,
        isPaid
      };

      await addInvoice(payload);
      setSaveStatus("success");
      setIsEditing(false);
      if (onInvoiceSaved) {
        onInvoiceSaved();
      }
    } catch (err) {
      console.error("Failed to commit custom CRM invoice log:", err);
      setSaveStatus("error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-xs overflow-y-auto print:absolute print:inset-0 print:p-0 print:bg-white print:backdrop-blur-none" id="invoice-component-root">
      
      {/* Dynamic Style Block Injector to Ensure Clean Print Formatting matching typical letter size */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body {
            background-color: white !important;
            color: black !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          #invoice-component-root {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            height: auto !important;
            overflow: visible !important;
            background: white !important;
            backdrop-filter: none !important;
            z-index: 9999 !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:border-none {
            border: none !important;
          }
          .print\\:shadow-none {
            box-shadow: none !important;
          }
          .print\\:p-0 {
            padding: 0 !important;
          }
          .print-card-box {
            width: 100% !important;
            max-width: 100% !important;
            border: none !important;
            box-shadow: none !important;
            margin: 0 !important;
            padding: 0 !important;
            height: auto !important;
            max-height: none !important;
          }
          input, textarea, select {
            border: none !important;
            background: transparent !important;
            padding: 0 !important;
            margin: 0 !important;
            appearance: none !important;
            -webkit-appearance: none !important;
            box-shadow: none !important;
            outline: none !important;
            pointer-events: none !important;
          }
          input::placeholder, textarea::placeholder {
            color: transparent !important;
          }
        }
      `}} />

      <div className="bg-slate-50 rounded-2xl border border-slate-200 shadow-2xl max-w-7xl w-full grid grid-cols-1 lg:grid-cols-12 overflow-hidden print-card-box print:bg-white print:border-none print:shadow-none h-[95vh] max-h-[920px] print:h-auto print:max-h-none">
        
        {/* ==========================================
            SIDEBAR CONFIGURATOR PANEL (HIDDEN IN PRINT)
            ========================================== */}
        <div className="lg:col-span-4 bg-slate-900 text-slate-100 p-6 flex flex-col justify-between border-r border-slate-800 print:hidden overflow-y-auto">
          <div>
            <div className="flex justify-between items-center pb-4 border-b border-slate-800 mb-6">
              <div className="flex items-center space-x-2">
                <Receipt className="text-emerald-400 h-5 w-5" />
                <h4 className="font-display font-bold text-sm tracking-wide text-white">Invoice & PDF Editor</h4>
              </div>
              <span className="font-mono text-[9px] bg-emerald-950 text-emerald-400 border border-emerald-800 rounded px-1.5 py-0.5 font-bold uppercase">
                {associatedInvoice ? "Saved Cloud Invoice" : "Interactive Template"}
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-normal mb-5">
              Type or modify any specific field directly in the invoice sheet on the right, or adjust overall contract values using this sidebar tool. Remember to commit changes to save them to the Firestore ledger!
            </p>

            {/* Config Mode Controls */}
            <div className="space-y-4 text-xs font-medium">
              
              <div className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider font-bold pt-2 mb-1">Contract Parameters</div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1">Selling Price ($)</label>
                  <input
                    type="number"
                    value={sellingPrice}
                    onChange={(e) => {
                      const newPrice = Math.max(0, parseFloat(e.target.value) || 0);
                      setSellingPrice(newPrice);
                      // Auto-update first item
                      const updated = [...lineItems];
                      if (updated[0]) {
                        updated[0].unitPrice = String(newPrice);
                        setLineItems(updated);
                      }
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Documentation Fee ($)</label>
                  <input
                    type="number"
                    value={docFee}
                    onChange={(e) => {
                      const newFee = Math.max(0, parseFloat(e.target.value) || 0);
                      setDocFee(newFee);
                      // Auto-update second item
                      const updated = [...lineItems];
                      if (updated[1]) {
                        updated[1].unitPrice = String(newFee);
                        setLineItems(updated);
                      }
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1">Licensing Fee ($)</label>
                  <input
                    type="number"
                    value={licensingFee}
                    onChange={(e) => {
                      const newLc = Math.max(0, parseFloat(e.target.value) || 0);
                      setLicensingFee(newLc);
                      // Auto-update third item
                      const updated = [...lineItems];
                      if (updated[2]) {
                        updated[2].unitPrice = String(newLc);
                        setLineItems(updated);
                      }
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">HST Rate (%)</label>
                  <input
                    type="number"
                    value={taxRate}
                    onChange={(e) => setTaxRate(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200 font-mono text-center"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 mb-1">Warranty Add-on ($)</label>
                  <input
                    type="number"
                    value={warrantyPrice}
                    onChange={(e) => {
                      const newW = Math.max(0, parseFloat(e.target.value) || 0);
                      setWarrantyPrice(newW);
                      const updated = [...lineItems];
                      const idx = updated.findIndex(u => u.description.toLowerCase().indexOf("warranty") !== -1);
                      if (idx !== -1) {
                        updated[idx].unitPrice = String(newW);
                      } else if (newW > 0) {
                        // Insert at line index 3
                        updated[3] = { description: "Extended CPO Mechanical Warranty Cover", qty: "1", unitPrice: String(newW) };
                      }
                      setLineItems(updated);
                    }}
                    className="w-full bg-[#030712] border border-slate-800 rounded px-2 py-1.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Trade-In Credit ($)</label>
                  <input
                    type="number"
                    value={tradeInAllowance}
                    onChange={(e) => {
                      const newT = Math.max(0, parseFloat(e.target.value) || 0);
                      setTradeInAllowance(newT);
                      const updated = [...lineItems];
                      const idx = updated.findIndex(u => u.description.toLowerCase().indexOf("trade-in") !== -1 || u.description.toLowerCase().indexOf("allowance") !== -1);
                      if (idx !== -1) {
                        updated[idx].unitPrice = String(newT > 0 ? -newT : "");
                      } else if (newT > 0) {
                        updated[4] = { description: "Trade-In Vehicle Allowance Credit", qty: "1", unitPrice: String(-newT) };
                      }
                      setLineItems(updated);
                    }}
                    className="w-full bg-[#030712] border border-slate-800 rounded px-2 py-1.5 text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full bg-[#030712] border border-slate-800 rounded px-2.5 py-1.5 text-white"
                >
                  <option value="Cash">Cash / Comptant</option>
                  <option value="Debit">Debit / Débit</option>
                  <option value="Certified Cheque">Certified Cheque / Chèque certifié</option>
                  <option value="Bank Transfer">Bank Transfer / Virement bancaire</option>
                  <option value="Financing">Financing / Financement</option>
                  <option value="Other">Other / Autre</option>
                </select>
              </div>

              <div className="flex items-center space-x-2 pt-2">
                <input
                  type="checkbox"
                  id="isPaidCheckbox"
                  checked={isPaid}
                  onChange={(e) => setIsPaid(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500 bg-slate-950 h-4 w-4 border-slate-800"
                />
                <label htmlFor="isPaidCheckbox" className="text-slate-300 font-bold select-none cursor-pointer">
                  Mark Invoice as PAID IN FULL
                </label>
              </div>

              <div className="bg-slate-950/50 rounded-xl p-3 border border-slate-800 mt-4 text-[11px] leading-relaxed text-slate-400 space-y-1">
                <p className="font-bold text-slate-200">💡 Pro Tips:</p>
                <p>• Click directly onto the document sheet on the right to edit descriptions, purchaser information, or details!</p>
                <p>• Choice of 9 lines fits standard letter-formatting when printed or saved as PDF. Clear descriptions of unused lines to hide them.</p>
              </div>
            </div>
          </div>

          {/* PERSIST ACTION BUTTON PANEL */}
          <div className="pt-6 border-t border-slate-800 flex flex-col space-y-2 mt-6">
            <button
              onClick={handleSaveToCloud}
              disabled={saving}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-3 rounded-lg text-xs flex items-center justify-center space-x-2 border border-emerald-700 transition disabled:opacity-50"
            >
              {saving ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-white" />
              ) : (
                <Cloud className="h-3.5 w-3.5 text-white" />
              )}
              <span>{associatedInvoice ? "Override CRM Cloud Invoice" : "Save / Record Invoice"}</span>
            </button>

            {saveStatus === "success" && (
              <p className="text-[10px] text-emerald-400 font-bold text-center flex items-center justify-center space-x-1 py-1">
                <Check className="h-3 w-3" />
                <span>Invoice stored correctly to Ledger database!</span>
              </p>
            )}

            {saveStatus === "error" && (
              <p className="text-[10px] text-rose-400 font-bold text-center py-1">
                Failed to record invoice to database logs.
              </p>
            )}
          </div>
        </div>

        {/* ==========================================
            PRINT-READY PREVIEW COMPONENT CANVAS AREA
            ========================================== */}
        <div className="lg:col-span-8 flex flex-col justify-between bg-white overflow-y-auto">
          
          {/* TOP CONTROLS BAR (HIDDEN IN PRINT) */}
          <div className="bg-slate-50 p-4 border-b border-slate-200 flex justify-between items-center print:hidden flex-wrap gap-2 shrink-0">
            <div className="flex items-center space-x-2 text-slate-600">
              <FileText className="h-4 w-4 text-slate-400" />
              <span className="text-xs font-bold font-mono text-slate-800">Dynamic Live sheet</span>
              <span className="h-1 w-1 bg-slate-300 rounded-full" />
              <span className="text-[10px] bg-slate-200 px-1.5 py-0.5 rounded text-slate-600 font-bold uppercase">BILINGUAL</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-[10px] text-slate-500 font-medium italic hidden sm:inline mr-2">Tip: Set print destination as "Save as PDF" to download</span>
              <button
                onClick={handlePrint}
                className="inline-flex items-center space-x-1.5 bg-[#092540] border border-slate-950 text-white hover:bg-[#123a60] py-1.5 px-4 rounded-lg text-xs font-bold transition focus:ring-2 focus:ring-indigo-500 shadow-sm"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print / Save PDF</span>
              </button>
              
              <button
                onClick={onClose}
                className="bg-white border border-slate-300 text-slate-600 hover:bg-slate-50 p-1.5 rounded-lg transition"
                title="Dismiss overlay"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* ACTUAL PHYSICAL BILL OF SALE DOCUMENT CONTENT */}
          <div className="p-8 sm:p-12 font-sans text-slate-900 flex-1 print:p-0 print:border-none" id="printable-bill-of-sale">
            
            {/* 1. Header block branding and metadata table as side-by-side flex */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-4 border-b border-slate-300">
              
              {/* Left Logo / Details */}
              <div className="flex gap-4 items-start flex-1">
                {/* Visual SVG Aurora auto logo matched perfectly to image */}
                <div className="flex flex-col items-center shrink-0 w-36">
                  {/* Car Arc Dome silhouette shape */}
                  <svg viewBox="0 0 100 24" className="w-32 h-10 text-[#092540]">
                    <path 
                      d="M6 21 C 21 21, 35 15, 50 15 C 65 15, 79 21, 94 21" 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="2.8" 
                      strokeLinecap="round" 
                    />
                    <path 
                      d="M32 15 C 41 4, 59 4, 68 15" 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="2.2" 
                    />
                  </svg>
                  
                  <h2 className="font-sans font-extrabold text-[#092540] text-3xl tracking-[0.16em] -mt-1 leading-none select-none">
                    AURORA
                  </h2>
                  
                  <div className="flex items-center gap-1 w-full text-[7.5px] font-extrabold tracking-[0.24em] text-[#092540] uppercase select-none mt-1">
                    <div className="flex-1 h-[1.2px] bg-[#092540] opacity-80" />
                    <span>AUTO GROUP</span>
                    <div className="flex-1 h-[1.2px] bg-[#092540] opacity-80" />
                  </div>
                </div>

                {/* Thin dividing line */}
                <div className="hidden sm:block w-[1.5px] self-stretch bg-slate-300 mx-1" />

                {/* Left corporate text */}
                <div className="text-[11px] leading-relaxed text-slate-600">
                  <p className="font-extrabold text-[#092540] font-sans text-sm tracking-tight leading-tight">Aurora Auto Group Corporation</p>
                  <p className="text-slate-500 font-medium">96 Hudgson Road</p>
                  <p className="text-slate-500 font-medium">Fredericton, New Brunswick</p>
                  <p className="text-slate-500 font-medium">E3C 2J4, Canada</p>
                  <p className="flex items-center text-slate-500 font-medium mt-1">
                    <span className="mr-1">📞</span> 506-230-9390
                  </p>
                  <p className="flex items-center text-slate-500 font-medium">
                    <span className="mr-1">✉️</span> aurora.auto.group@gmail.com
                  </p>
                  <p className="flex items-center text-slate-500 font-medium">
                    <span className="mr-1">🌐</span> www.auroraautogroup.com
                  </p>
                </div>
              </div>

              {/* Right Billing Metadata Block */}
              <div className="w-full sm:w-auto shrink-0 flex flex-col items-end">
                <h1 className="font-sans font-black text-[#092540] text-xl tracking-tight leading-none uppercase pr-0.5 pb-2.5">
                  INVOICE / FACTURE
                </h1>

                {/* Four-row tight-bordered table layout */}
                <div className="border border-[#092540] bg-white text-[10px] font-mono shrink-0 w-full sm:w-72">
                  <div className="grid grid-cols-2 border-b border-[#092540]">
                    <div className="bg-[#092540] text-white p-1 px-2 font-sans font-bold text-[8.5px] uppercase border-r border-[#092540] flex items-center">
                      INVOICE NO. / Nº FACTURE:
                    </div>
                    <input
                      type="text"
                      value={invoiceNumber}
                      onChange={(e) => setInvoiceNumber(e.target.value)}
                      className="p-1 px-2 bg-transparent outline-none border-none w-full text-slate-900 font-bold"
                    />
                  </div>
                  <div className="grid grid-cols-2 border-b border-[#092540]">
                    <div className="bg-[#092540] text-white p-1 px-2 font-sans font-bold text-[8.5px] uppercase border-r border-[#092540] flex items-center">
                      INVOICE DATE / DATE:
                    </div>
                    <input
                      type="date"
                      value={invoiceDate}
                      onChange={(e) => {
                        setInvoiceDate(e.target.value);
                        setDealerSignDate(e.target.value);
                        setBuyerSignDate(e.target.value);
                      }}
                      className="p-1 px-2 bg-transparent outline-none border-none w-full text-slate-900 font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 border-b border-[#092540]">
                    <div className="bg-[#092540] text-white p-1 px-2 font-sans font-bold text-[8.5px] uppercase border-r border-[#092540] flex items-center">
                      DEALER CODE / CODE DÉTAILLANT:
                    </div>
                    <input
                      type="text"
                      value={dealerCode}
                      onChange={(e) => setDealerCode(e.target.value)}
                      className="p-1 px-2 bg-transparent outline-none border-none w-full text-slate-900"
                    />
                  </div>
                  <div className="grid grid-cols-2">
                    <div className="bg-[#092540] text-white p-1 px-2 font-sans font-bold text-[8.5px] uppercase border-r border-[#092540] flex items-center">
                      LICENSE NUMBER / Nº DE LICENCE:
                    </div>
                    <input
                      type="text"
                      value={licenseNumber}
                      onChange={(e) => setLicenseNumber(e.target.value)}
                      className="p-1 px-2 bg-transparent outline-none border-none w-full text-slate-900 font-semibold"
                      placeholder="e.g. GXM-405"
                    />
                  </div>
                </div>
              </div>

            </div>

            {/* 2. Side-by-Side Customer & Vehicle columns matching PDF layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              
              {/* BILL TO COLUMN */}
              <div className="border border-[#092540] rounded-sm bg-white overflow-hidden shadow-3xs">
                <div className="bg-[#092540] text-white px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                  BILL TO / FACTURÉ À
                </div>
                <div className="p-3 text-[11px] space-y-2 font-mono">
                  
                  {/* Name */}
                  <div className="flex items-center gap-1.5">
                    <span className="shrink-0 text-slate-600 font-sans font-semibold text-[10px]">Name / Nom:</span>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="flex-1 border-b border-dashed border-slate-300 font-sans text-slate-900 bg-transparent py-0.5 px-1 outline-none font-bold"
                      placeholder="Buyer legal name..."
                    />
                  </div>

                  {/* Address */}
                  <div className="flex items-center gap-1.5">
                    <span className="shrink-0 text-slate-600 font-sans font-semibold text-[10px]">Address / Adresse:</span>
                    <input
                      type="text"
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      className="flex-1 border-b border-dashed border-slate-300 font-sans text-slate-900 bg-transparent py-0.5 px-1 outline-none"
                      placeholder="Buyer residential address..."
                    />
                  </div>

                  {/* City */}
                  <div className="flex items-center gap-1.5">
                    <span className="shrink-0 text-slate-600 font-sans font-semibold text-[10px]">City / Ville:</span>
                    <input
                      type="text"
                      value={customerCity}
                      onChange={(e) => setCustomerCity(e.target.value)}
                      className="flex-1 border-b border-dashed border-slate-300 font-sans text-slate-900 bg-transparent py-0.5 px-1 outline-none"
                      placeholder="e.g. Fredericton"
                    />
                  </div>

                  {/* Province & Postal Code */}
                  <div className="flex gap-4">
                    <div className="flex items-center gap-1.5 flex-1">
                      <span className="shrink-0 text-slate-600 font-sans font-semibold text-[10px]">Province:</span>
                      <input
                        type="text"
                        value={customerProvince}
                        onChange={(e) => setCustomerProvince(e.target.value)}
                        className="flex-1 border-b border-dashed border-slate-300 font-sans text-slate-900 bg-transparent py-0.5 px-1 outline-none"
                        placeholder="New Brunswick"
                      />
                    </div>
                    <div className="flex items-center gap-1.5 flex-1 col-span-1">
                      <span className="shrink-0 text-slate-600 font-sans text-[9px] font-semibold leading-none">Postal Code / Code Postal:</span>
                      <input
                        type="text"
                        value={customerPostalCode}
                        onChange={(e) => setCustomerPostalCode(e.target.value)}
                        className="flex-1 border-b border-dashed border-slate-300 text-slate-900 bg-transparent py-0.5 px-1 outline-none font-mono uppercase"
                        placeholder="E3B 5W5"
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="flex items-center gap-1.5">
                    <span className="shrink-0 text-slate-600 font-sans font-semibold text-[10px]">Phone / Téléphone:</span>
                    <input
                      type="text"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="flex-1 border-b border-dashed border-slate-300 text-slate-900 bg-transparent py-0.5 px-1 outline-none font-mono"
                      placeholder="506-xxx-xxxx"
                    />
                  </div>

                  {/* Email */}
                  <div className="flex items-center gap-1.5">
                    <span className="shrink-0 text-slate-600 font-sans font-semibold text-[10px]">Email / Courriel:</span>
                    <input
                      type="text"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="flex-1 border-b border-dashed border-slate-300 font-sans text-slate-900 bg-transparent py-0.5 px-1 outline-none"
                      placeholder="buyer@domain.com"
                    />
                  </div>

                </div>
              </div>

              {/* VEHICLE INFORMATION COLUMN */}
              <div className="border border-[#092540] rounded-sm bg-white overflow-hidden shadow-3xs">
                <div className="bg-[#092540] text-white px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                  VEHICLE INFORMATION / INFORMATION DU VÉHICULE
                </div>
                <div className="p-3 text-[11px] space-y-2 font-mono">
                  
                  {/* Make */}
                  <div className="flex items-center gap-1.5">
                    <span className="shrink-0 text-slate-600 font-sans font-semibold text-[10px]">Make / Marque:</span>
                    <input
                      type="text"
                      value={vehicleMake}
                      onChange={(e) => setVehicleMake(e.target.value)}
                      className="flex-1 border-b border-dashed border-slate-300 font-sans text-slate-900 bg-transparent py-0.5 px-1 outline-none font-bold"
                    />
                  </div>

                  {/* Model */}
                  <div className="flex items-center gap-1.5">
                    <span className="shrink-0 text-slate-600 font-sans font-semibold text-[10px]">Model / Modèle:</span>
                    <input
                      type="text"
                      value={vehicleModel}
                      onChange={(e) => setVehicleModel(e.target.value)}
                      className="flex-1 border-b border-dashed border-slate-300 font-sans text-slate-900 bg-transparent py-0.5 px-1 outline-none font-bold"
                    />
                  </div>

                  {/* Year */}
                  <div className="flex items-center gap-1.5">
                    <span className="shrink-0 text-slate-600 font-sans font-semibold text-[10px]">Year / Année:</span>
                    <input
                      type="number"
                      value={vehicleYear}
                      onChange={(e) => setVehicleYear(parseInt(e.target.value, 10) || 2022)}
                      className="flex-1 border-b border-dashed border-slate-300 text-slate-900 bg-transparent py-0.5 px-1 outline-none"
                    />
                  </div>

                  {/* VIN */}
                  <div className="flex items-center gap-1.5">
                    <span className="shrink-0 text-slate-600 font-sans font-semibold text-[10px]">VIN / NIV:</span>
                    <input
                      type="text"
                      value={vehicleVIN}
                      onChange={(e) => setVehicleVIN(e.target.value.toUpperCase())}
                      className="flex-1 border-b border-dashed border-slate-300 font-mono text-slate-900 bg-transparent py-0.5 px-1 outline-none uppercase tracking-widest text-[10px]"
                    />
                  </div>

                  {/* Stock */}
                  <div className="flex items-center gap-1.5">
                    <span className="shrink-0 text-slate-600 font-sans font-semibold text-[10px]">Stock No. / Nº Inventaire:</span>
                    <input
                      type="text"
                      value={vehicleStock}
                      onChange={(e) => setVehicleStock(e.target.value)}
                      className="flex-1 border-b border-dashed border-slate-300 font-mono text-slate-900 bg-transparent py-0.5 px-1 outline-none"
                    />
                  </div>

                  {/* Odometer */}
                  <div className="flex items-center gap-1.5">
                    <span className="shrink-0 text-slate-600 font-sans font-semibold text-[10px]">Odometer / Kilométrage:</span>
                    <input
                      type="text"
                      value={vehicleOdometer}
                      onChange={(e) => setVehicleOdometer(e.target.value)}
                      className="flex-1 border-b border-dashed border-slate-300 font-mono text-slate-900 bg-transparent py-0.5 px-1 outline-none"
                      placeholder="e.g. 84,350 KM"
                    />
                  </div>

                  {/* Color */}
                  <div className="flex items-center gap-1.5">
                    <span className="shrink-0 text-slate-600 font-sans font-semibold text-[10px]">Color / Couleur:</span>
                    <input
                      type="text"
                      value={vehicleColor}
                      onChange={(e) => setVehicleColor(e.target.value)}
                      className="flex-1 border-b border-dashed border-slate-300 font-sans text-slate-900 bg-transparent py-0.5 px-1 outline-none"
                      placeholder="e.g. Crystal Silver"
                    />
                  </div>

                </div>
              </div>

            </div>

            {/* 3. Items Line Description table identical to PDF grid layout */}
            <div className="mt-6 border border-[#092540] rounded-sm overflow-hidden bg-white">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#092540] text-white font-sans text-[10px] uppercase font-bold tracking-wider">
                    <th className="py-2 px-3 border-r border-[#092540]">DESCRIPTION</th>
                    <th className="py-2 px-1 text-center border-r border-[#092540] w-20">QTY / QTÉ</th>
                    <th className="py-2 px-3 text-right border-r border-[#092540] w-36">UNIT PRICE / PRIX UNIT.</th>
                    <th className="py-2 px-4 text-right w-36">AMOUNT / MONTANT</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {lineItems.map((item, index) => {
                    const qtyNum = parseFloat(item.qty) || 0;
                    const unitPriceNum = parseFloat(item.unitPrice) || 0;
                    const amountVal = qtyNum * unitPriceNum;

                    return (
                      <tr key={index} className="h-8 align-middle">
                        {/* Description cells */}
                        <td className="border-r border-slate-200 px-3 py-1">
                          <input
                            type="text"
                            value={item.description}
                            onChange={(e) => handleLineItemChange(index, "description", e.target.value)}
                            className="w-full bg-transparent border-none text-[11px] text-slate-900 hover:bg-slate-50/50 rounded outline-none p-0.5"
                            placeholder="Type custom fee or item..."
                          />
                        </td>
                        
                        {/* Quantity cell */}
                        <td className="border-r border-slate-200 text-center py-1">
                          <input
                            type="text"
                            value={item.qty}
                            onChange={(e) => handleLineItemChange(index, "qty", e.target.value)}
                            className="w-full bg-transparent border-none text-[11px] font-mono text-slate-900 text-center hover:bg-slate-50/50 rounded outline-none p-0.5"
                          />
                        </td>

                        {/* Unit price cell */}
                        <td className="border-r border-slate-200 px-3 py-1 text-right">
                          <input
                            type="text"
                            value={item.unitPrice}
                            onChange={(e) => handleLineItemChange(index, "unitPrice", e.target.value)}
                            className="w-full bg-transparent border-none text-[11px] font-mono text-slate-900 text-right hover:bg-slate-50/50 rounded outline-none p-0.5"
                          />
                        </td>

                        {/* Calculated total row amount */}
                        <td className="px-4 py-1 text-right font-mono text-[11px] font-bold text-slate-900">
                          {amountVal !== 0 ? formatCurrency(amountVal) : <span className="text-slate-300">$ -</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* 4. Notes and totals representation */}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-4">
              
              {/* NOTES REMARKS COLUMN */}
              <div className="md:col-span-7">
                <div className="border border-[#092540] rounded-sm bg-white p-3 h-full flex flex-col">
                  <div className="font-sans font-bold text-[#092540] text-[9px] uppercase tracking-wider mb-1">
                    NOTES / REMARQUES:
                  </div>
                  <textarea
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    className="w-full flex-1 bg-transparent border-none outline-none font-sans text-xs resize-none placeholder:text-slate-300 leading-normal focus:ring-0 p-0 text-slate-700 font-medium"
                    placeholder="Provide notes, warranties details, cash or check clearing requirements, trade-in disclosures..."
                    rows={4}
                  />
                </div>
              </div>

              {/* TOTALS CALCULATION BOX COLUMN */}
              <div className="md:col-span-5 h-full">
                <div className="border border-[#092540] rounded-sm bg-white overflow-hidden text-[11px] font-mono flex flex-col justify-between h-full">
                  
                  {/* Subtotal row */}
                  <div className="flex justify-between items-center border-b border-slate-200 p-2 px-3 flex-1">
                    <span className="font-sans font-bold text-slate-500 text-[10px]">SUBTOTAL / SOUS-TOTAL:</span>
                    <span className="font-bold text-slate-900 text-xs">{formatCurrency(calculatedSubtotal)}</span>
                  </div>

                  {/* Taxes harmonized sales HST row */}
                  <div className="flex justify-between items-center border-b border-slate-200 p-2 px-3 flex-1">
                    <span className="font-sans font-bold text-slate-500 text-[10px]">HST ({taxRate}%):</span>
                    <span className="font-bold text-slate-900 text-xs">{formatCurrency(calculatedTaxes)}</span>
                  </div>

                  {/* Bold final GRAND TOTAL */}
                  <div className="flex justify-between items-center bg-slate-50 p-2.5 px-3 border-[#092540] border-t-2 text-indigo-950 flex-1">
                    <span className="font-sans font-black text-[#0a2540] text-[10px]">TOTAL / TOTAL:</span>
                    <span className="font-mono text-sm font-black text-[#0a2540]">{formatCurrency(calculatedGrandTotal)}</span>
                  </div>

                </div>
              </div>

            </div>

            {/* 5. Payment checkboxes terms */}
            <div className="mt-4">
              <div className="border border-[#092540] rounded-sm p-3 flex flex-wrap items-center justify-between gap-2.5 text-[9px] font-bold font-sans uppercase tracking-wide bg-white shadow-3xs">
                <span className="text-slate-500 text-[8.5px] font-mono shrink-0">Payment Terms / Conditions de paiement:</span>
                
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={paymentMethod.toLowerCase() === "cash" || paymentMethod.toLowerCase() === "comptant"}
                    onChange={() => setPaymentMethod("Cash")}
                    className="rounded text-[#092540] focus:ring-0 w-3.5 h-3.5 border-[#092540]"
                  />
                  <span>Cash / Comptant</span>
                </label>

                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={paymentMethod.toLowerCase() === "debit" || paymentMethod.toLowerCase() === "débit"}
                    onChange={() => setPaymentMethod("Debit")}
                    className="rounded text-[#092540] focus:ring-0 w-3.5 h-3.5 border-[#092540]"
                  />
                  <span>Debit / Débit</span>
                </label>

                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={paymentMethod.toLowerCase().indexOf("cheque") !== -1 || paymentMethod.toLowerCase().indexOf("chèque") !== -1 || paymentMethod === "Certified Cheque"}
                    onChange={() => setPaymentMethod("Certified Cheque")}
                    className="rounded text-[#092540] focus:ring-0 w-3.5 h-3.5 border-[#092540]"
                  />
                  <span>Certified Cheque / Chèque certifié</span>
                </label>

                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={paymentMethod.toLowerCase().indexOf("transfer") !== -1 || paymentMethod.toLowerCase().indexOf("virement") !== -1 || paymentMethod === "Bank Draft" || paymentMethod === "Bank Transfer"}
                    onChange={() => setPaymentMethod("Bank Transfer")}
                    className="rounded text-[#092540] focus:ring-0 w-3.5 h-3.5 border-[#092540]"
                  />
                  <span>Bank Transfer / Virement bancaire</span>
                </label>

                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={paymentMethod.toLowerCase() === "other" || paymentMethod.toLowerCase() === "autre" || paymentMethod === "Financing"}
                    onChange={() => setPaymentMethod("Other")}
                    className="rounded text-[#092540] focus:ring-0 w-3.5 h-3.5 border-[#092540]"
                  />
                  <span>Other / Autre</span>
                </label>
              </div>
            </div>

            {/* 6. Signature blocks side-by-side representing PDF exactly */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              
              {/* Authorized Representative Sign Box */}
              <div className="border border-[#092540] rounded-sm overflow-hidden bg-white shadow-3xs">
                <div className="bg-[#092540] text-white px-3 py-1.5 text-[8.5px] font-bold uppercase tracking-wider">
                  AUTHORIZED DEALER SIGNATURE / SIGNATURE DU DÉTAILLANT AUTORISÉ
                </div>
                <div className="p-3 text-[9px] font-medium text-slate-500 leading-relaxed flex flex-col justify-between h-[105px]">
                  <p>
                    I, the undersigned, certify that the above information is true and correct.
                    <br />
                    <span className="italic opacity-85">Je, soussigné, certifie que les informations ci-dessus sont vraies et exactes.</span>
                  </p>
                  
                  <div className="flex items-end justify-between pt-3">
                    {/* Red Sign tag from PDF */}
                    <div className="transform rotate-3 shrink-0 mr-2 bg-red-600 border border-red-700 text-white font-black text-[7px] font-mono tracking-wider px-1 py-0.5 rounded uppercase flex items-center justify-center select-none shadow-3xs">
                      [ SIGN ]
                    </div>
                    
                    {/* Underline for signature */}
                    <div className="flex-1 flex gap-2">
                      <div className="flex-1 border-b border-slate-400 text-center font-mono text-[9px] text-slate-800 pb-0.5 pointer-events-none select-none italic font-bold">
                        Aurora Auto Group Officer
                      </div>
                      <div className="w-24 border-b border-slate-400 text-center">
                        <input
                          type="text"
                          value={dealerSignDate}
                          onChange={(e) => setDealerSignDate(e.target.value)}
                          className="w-full text-center bg-transparent border-none text-[9.5px] font-mono outline-none pt-2 p-0"
                          placeholder="YYYY-MM-DD"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between text-[7px] text-slate-400 font-bold pt-1">
                    <span className="pl-4">Dealer Signature / Signature du détaillant</span>
                    <span className="pr-4">Date (YYYY-MM-DD)</span>
                  </div>
                </div>
              </div>

              {/* Registered Buyer Acknowledgement Box */}
              <div className="border border-[#092540] rounded-sm overflow-hidden bg-white shadow-3xs">
                <div className="bg-[#092540] text-white px-3 py-1.5 text-[8.5px] font-bold uppercase tracking-wider">
                  BUYER SIGNATURE / SIGNATURE DE L'ACHETEUR
                </div>
                <div className="p-3 text-[9px] font-medium text-slate-500 leading-relaxed flex flex-col justify-between h-[105px]">
                  <p>
                    I, the undersigned, acknowledge receipt of the above vehicle and agree to the terms of this invoice.
                    <br />
                    <span className="italic opacity-85">Je, soussigné, reconnais avoir reçu le véhicule ci-dessus et accepte les modalités de cette facture.</span>
                  </p>
                  
                  <div className="flex items-end justify-between pt-3">
                    {/* Red Sign tag from PDF */}
                    <div className="transform -rotate-3 shrink-0 mr-2 bg-red-600 border border-red-700 text-white font-black text-[7px] font-mono tracking-wider px-1 py-0.5 rounded uppercase flex items-center justify-center select-none shadow-3xs">
                      [ SIGN ]
                    </div>
                    
                    {/* Underlines for buyer inputs */}
                    <div className="flex-1 flex gap-2">
                      <div className="flex-1 border-b border-slate-400 text-center">
                        <input
                          type="text"
                          className="w-full bg-transparent border-none font-sans text-[10px] text-center font-bold outline-none leading-none pt-2 p-0 text-slate-800"
                          placeholder="Type Buyer e-Signature..."
                        />
                      </div>
                      <div className="w-24 border-b border-slate-400 text-center">
                        <input
                          type="text"
                          value={buyerSignDate}
                          onChange={(e) => setBuyerSignDate(e.target.value)}
                          className="w-full text-center bg-transparent border-none text-[9.5px] font-mono outline-none pt-2 p-0"
                          placeholder="YYYY-MM-DD"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between text-[7px] text-slate-400 font-bold pt-1">
                    <span className="pl-4">Buyer Signature / Signature de l'acheteur</span>
                    <span className="pr-4">Date (YYYY-MM-DD)</span>
                  </div>
                </div>
              </div>

            </div>

            {/* 7. Center Thank You Footer centered italic */}
            <div className="mt-8 text-center border-t border-slate-100 pt-5 pr-2">
              <h3 className="font-serif italic text-lg text-slate-700 tracking-wide select-none">
                Thank you for your business! / <span className="text-slate-500">Merci pour votre confiance!</span>
              </h3>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
