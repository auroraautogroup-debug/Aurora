import React, { useState, useEffect } from "react";
import {
  TrendingUp,
  Car,
  CalendarCheck,
  UserCheck,
  Receipt,
  Plus,
  Edit,
  Trash2,
  DollarSign,
  Briefcase,
  Layers,
  Wrench,
  FileSpreadsheet,
  Check,
  X,
  Printer,
  ChevronDown,
  ChevronUp,
  Inbox,
  Sparkles,
  Users,
  Eye,
  Activity,
  AlertCircle,
  Coins,
  Lock
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from "recharts";
import {
  Vehicle,
  VehicleExpense,
  TestDriveRequest,
  CustomerInquiry,
  VehicleSale,
  Invoice,
  UserProfile,
  UserRole,
  ExpenseType,
  AURORA_DEALERSHIP
} from "../types";
import {
  getVehicles,
  addVehicle,
  updateVehicle,
  deleteVehicle,
  getExpenses,
  addExpense,
  deleteExpense,
  getTestDriveRequests,
  updateTestDriveRequestStatus,
  getCustomerInquiries,
  updateCustomerInquiryStatus,
  getSales,
  addSale,
  getInvoices,
  addInvoice,
  getAllUsers,
  updateUserProfile,
  deleteUserProfile,
  saveUserProfile
} from "../db";
import { useFirebase } from "../context/FirebaseContext";
import PrintInvoiceComponent from "./PrintInvoiceComponent";
import DashboardReports from "./DashboardReports";

const COLORS = ["#0f172a", "#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#64748b"];

export default function AdminPortal() {
  const { userProfile } = useFirebase();

  // Showroom Permission Flags (OWNER has all-access bypass)
  const canAddVehicle = userProfile?.role === "OWNER" || userProfile?.canAddVehicle !== false;
  const canEditVehicle = userProfile?.role === "OWNER" || userProfile?.canEditVehicle !== false;
  const canRemoveVehicle = userProfile?.role === "OWNER" || userProfile?.canRemoveVehicle !== false;

  // Active Tab
  const [activeTab, setActiveTab] = useState<"analytics" | "reports" | "inventory" | "appointments" | "sales" | "team">("analytics");

  // Core Data
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [expenses, setExpenses] = useState<VehicleExpense[]>([]);
  const [appointments, setAppointments] = useState<TestDriveRequest[]>([]);
  const [inquiries, setInquiries] = useState<CustomerInquiry[]>([]);
  const [sales, setSales] = useState<VehicleSale[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);

  // Loading States
  const [loading, setLoading] = useState(true);

  // Modals / Selected Items
  const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [selectedVehicleForExpense, setSelectedVehicleForExpense] = useState<Vehicle | null>(null);
  const [showRecordSaleModal, setShowRecordSaleModal] = useState(false);
  const [showAddEmployeeModal, setShowAddEmployeeModal] = useState(false);
  const [printedInvoice, setPrintedInvoice] = useState<Invoice | null>(null);
  const [selectedSaleForInvoice, setSelectedSaleForInvoice] = useState<VehicleSale | null>(null);

  // Filters within admin tabs
  const [inventoryStatusFilter, setInventoryStatusFilter] = useState<string>("All");

  // VIN Auto-Import Form States
  const [vinInput, setVinInput] = useState("");
  const [yearInput, setYearInput] = useState<number>(2021);
  const [makeInput, setMakeInput] = useState("");
  const [modelInput, setModelInput] = useState("");
  const [trimInput, setTrimInput] = useState("SE Sport");
  const [transmissionInput, setTransmissionInput] = useState("8-Speed Shiftable Automatic");
  const [fuelTypeInput, setFuelTypeInput] = useState("Regular");
  const [drivetrainInput, setDrivetrainInput] = useState("AWD");
  const [engineInput, setEngineInput] = useState("");

  // Custom Vehicle Financial States
  const [purchasePriceInput, setPurchasePriceInput] = useState<string>("0");
  const [retailPriceInput, setRetailPriceInput] = useState<string>("");
  const [auctionFeeInput, setAuctionFeeInput] = useState<string>("");
  const [transportFeeInput, setTransportFeeInput] = useState<string>("");
  const [handlingFeeInput, setHandlingFeeInput] = useState<string>("");
  const [gasOrEvChargeFeeInput, setGasOrEvChargeFeeInput] = useState<string>("");
  const [taxRateChoiceInput, setTaxRateChoiceInput] = useState<number>(15);

  const [decodingVin, setDecodingVin] = useState(false);
  const [vinError, setVinError] = useState<string | null>(null);
  const [vinSuccessMsg, setVinSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (showAddVehicleModal) {
      if (editingVehicle) {
        setVinInput(editingVehicle.vin || "");
        setYearInput(editingVehicle.year || 2021);
        setMakeInput(editingVehicle.make || "");
        setModelInput(editingVehicle.model || "");
        setTrimInput(editingVehicle.trim || "SE Sport");
        setTransmissionInput(editingVehicle.transmission || "8-Speed Shiftable Automatic");
        setFuelTypeInput(editingVehicle.fuelType || "Regular");
        setDrivetrainInput(editingVehicle.drivetrain || "AWD");
        setEngineInput(editingVehicle.engine || "");

        // pricing/fees
        setPurchasePriceInput(editingVehicle.purchasePrice?.toString() || "0");
        setRetailPriceInput(editingVehicle.retailPrice?.toString() || "");
        setAuctionFeeInput(editingVehicle.auctionFee?.toString() || "");
        setTransportFeeInput(editingVehicle.transportFee?.toString() || "");
        setHandlingFeeInput(editingVehicle.handlingFee?.toString() || "");
        setGasOrEvChargeFeeInput(editingVehicle.gasOrEvChargeFee?.toString() || "");
        setTaxRateChoiceInput(editingVehicle.taxRateChoice || 15);
      } else {
        setVinInput("");
        setYearInput(2021);
        setMakeInput("");
        setModelInput("");
        setTrimInput("SE Sport");
        setTransmissionInput("8-Speed Shiftable Automatic");
        setFuelTypeInput("Regular");
        setDrivetrainInput("AWD");
        setEngineInput("");

        // reset pricing/fees
        setPurchasePriceInput("0");
        setRetailPriceInput("");
        setAuctionFeeInput("");
        setTransportFeeInput("");
        setHandlingFeeInput("");
        setGasOrEvChargeFeeInput("");
        setTaxRateChoiceInput(15);
      }
      setVinError(null);
      setVinSuccessMsg(null);
    }
  }, [showAddVehicleModal, editingVehicle]);

  const handleDecodeVIN = async () => {
    const cleanVin = vinInput.trim().toUpperCase();
    if (!cleanVin) {
      setVinError("Please enter a valid VIN first.");
      return;
    }
    if (cleanVin.length < 10) {
      setVinError("VIN should be at least 10 characters long.");
      return;
    }

    setDecodingVin(true);
    setVinError(null);
    setVinSuccessMsg(null);

    try {
      const response = await fetch(`https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/${cleanVin}?format=json`);
      if (!response.ok) {
        throw new Error("NHTSA registry service unreachable");
      }
      const data = await response.json();
      
      if (data && data.Results && data.Results.length > 0) {
        const result = data.Results[0];
        
        const make = result.Make ? result.Make.trim() : "";
        const model = result.Model ? result.Model.trim() : "";
        const year = result.ModelYear ? parseInt(result.ModelYear) : null;

        if (!make && !model) {
          setVinError("Vehicle spec details not found for this VIN. Please enter specs manually.");
          return;
        }

        const formatTitleCase = (txt: string) => {
          if (!txt) return "";
          return txt
            .toLowerCase()
            .split(" ")
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");
        };

        if (year) {
          setYearInput(year);
        }
        if (make) {
          setMakeInput(formatTitleCase(make));
        }
        if (model) {
          setModelInput(formatTitleCase(model));
        }
        
        if (result.Trim) {
          setTrimInput(formatTitleCase(result.Trim));
        } else {
          setTrimInput("Base");
        }

        // Map Transmission Style
        const transStyle = result.TransmissionStyle ? result.TransmissionStyle.toLowerCase() : "";
        if (transStyle.includes("manual")) {
          setTransmissionInput("6-Speed Manual");
        } else if (transStyle.includes("single") || transStyle.includes("direct")) {
          setTransmissionInput("Single-Speed Automatic");
        } else if (transStyle.includes("9")) {
          setTransmissionInput("9-Speed Automatic");
        } else {
          setTransmissionInput("8-Speed Shiftable Automatic");
        }

        // Map Fuel Type Primary
        const fType = result.FuelTypePrimary ? result.FuelTypePrimary.toLowerCase() : "";
        if (fType.includes("electric") || fType.includes("battery")) {
          setFuelTypeInput("Electric");
        } else if (fType.includes("premium")) {
          setFuelTypeInput("Premium Unleaded");
        } else {
          setFuelTypeInput("Regular");
        }

        // Map Drivetrain
        const driveType = result.DriveType ? result.DriveType.trim().toUpperCase() : "";
        if (driveType.includes("4WD") || driveType.includes("4X4") || driveType.includes("FOUR")) {
          setDrivetrainInput("4WD");
        } else if (driveType.includes("AWD") || driveType.includes("ALL")) {
          setDrivetrainInput("AWD");
        } else if (driveType.includes("RWD") || driveType.includes("REAR")) {
          setDrivetrainInput("RWD");
        } else if (driveType.includes("FWD") || driveType.includes("FRONT")) {
          setDrivetrainInput("FWD");
        } else {
          setDrivetrainInput(driveType ? driveType.split(" ")[0] : "AWD");
        }

        // Map Engine Details
        const displacement = result.DisplacementL ? `${result.DisplacementL}L` : "";
        const config = result.EngineConfiguration ? result.EngineConfiguration : "";
        const cylinders = result.EngineCylinders ? `${result.EngineCylinders}cyl` : "";
        
        const engineArr = [displacement, config, cylinders].filter(Boolean);
        if (engineArr.length > 0) {
          setEngineInput(engineArr.join(" "));
        } else {
          setEngineInput("2.0L Turbocharged I4");
        }

        setVinSuccessMsg(`✓ Decoded spec sheet for: ${year || ""} ${formatTitleCase(make)} ${formatTitleCase(model)}`);
      } else {
        setVinError("VIN model specs were empty in the US registries. Enter details manually.");
      }
    } catch (err) {
      setVinError("Failed to reach VIN spec registry. Enter details manually.");
    } finally {
      setDecodingVin(false);
    }
  };

  // Load All Dashboard Data
  const loadAllData = async () => {
    setLoading(true);
    try {
      const [vData, expData, appData, inqData, sData, invData, uData] = await Promise.all([
        getVehicles(true), // include private/repairing statuses
        getExpenses(),
        getTestDriveRequests(),
        getCustomerInquiries(),
        getSales(),
        getInvoices(),
        getAllUsers()
      ]);

      setVehicles(vData || []);
      setExpenses(expData || []);
      setAppointments(appData || []);
      setInquiries(inqData || []);
      setSales(sData || []);
      setInvoices(invData || []);
      setUsers(uData || []);
    } catch (err) {
      console.error("Error loading admin data: ", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Financial Calculations
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "CAD",
      maximumFractionDigits: 0
    }).format(val);
  };

  // 1. Total Revenue from sold cars
  const totalSalesRevenue = sales.reduce((acc, s) => acc + s.sellingPrice, 0);

  // 2. Total Profit = Sum of profit fields in Sales records
  const totalNetProfit = sales.reduce((acc, s) => acc + s.profit, 0);

  // 3. Current Inventory Book Value (Asset value of cars currently in stock / repairing)
  const currentAssetValue = vehicles
    .filter((v) => ["In Stock", "Repairing", "Ready For Sale", "Available For Sale"].includes(v.status))
    .reduce((acc, v) => acc + v.purchasePrice, 0);

  // 4. Counts
  const pendingLeads = appointments.filter((a) => a.status === "Pending").length + inquiries.filter((i) => i.status === "Pending").length;

  // Expenses summary
  const totalExpensesLogged = expenses.reduce((acc, e) => acc + e.amount, 0);

  // ==========================================
  // CHART MODEL BUILDERS
  // ==========================================
  // MoM monthly performance (Sales revenue vs profit)
  const getMonthlyPerformanceData = () => {
    const monthlyMap: { [month: string]: { month: string; sales: number; profit: number } } = {};
    
    // Seed current and prior month to make it look stable and pre-charted
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const currentYear = new Date().getFullYear();

    // Initialize map
    months.forEach((m) => {
      monthlyMap[m] = { month: m, sales: 0, profit: 0 };
    });

    sales.forEach((s) => {
      const date = new Date(s.saleDate);
      if (date.getFullYear() === currentYear) {
        const mLabel = months[date.getMonth()];
        monthlyMap[mLabel].sales += s.sellingPrice;
        monthlyMap[mLabel].profit += s.profit;
      }
    });

    return Object.values(monthlyMap);
  };

  // Pie chart expense categorical share
  const getExpensesCategoryData = () => {
    const caps: { [type in ExpenseType]?: number } = {};
    expenses.forEach((e) => {
      caps[e.type] = (caps[e.type] || 0) + e.amount;
    });

    return Object.entries(caps).map(([type, amount]) => ({
      name: type.charAt(0).toUpperCase() + type.slice(1),
      value: amount
    }));
  };

  // Pie chart inventory status distribution
  const getInventoryStatusData = () => {
    const statuses: { [status: string]: number } = {};
    vehicles.forEach((v) => {
      statuses[v.status] = (statuses[v.status] || 0) + 1;
    });
    return Object.entries(statuses).map(([status, count]) => ({
      name: status,
      value: count
    }));
  };

  // Helper to calculate total costs of single vehicle
  const getVehicleTotalCosts = (vId: string, purchasePrice: number) => {
    const relatedExpenses = expenses.filter((e) => e.vehicleId === vId);
    const sumExpenses = relatedExpenses.reduce((acc, e) => acc + e.amount, 0);
    
    // Lookup vehicle for custom fees
    const v = vehicles.find((v) => v.id === vId);
    const aqFee = v?.auctionFee || 0;
    const transFee = v?.transportFee || 0;
    const handleFee = v?.handlingFee || 0;
    const gasFee = v?.gasOrEvChargeFee || 0;
    
    const extraAcquisitionFees = aqFee + transFee + handleFee + gasFee;
    
    return {
      expenses: relatedExpenses,
      sumExpenses: sumExpenses + extraAcquisitionFees,
      totalCost: purchasePrice + sumExpenses + extraAcquisitionFees,
      baseExpenses: sumExpenses,
      extraAcquisitionFees
    };
  };

  // ==========================================
  // ACTIONS / WORKFLOWS
  // ==========================================

  // Vehicles Write Operations
  const handleSaveVehicle = async (e: React.FormEvent, isEditing: boolean) => {
    e.preventDefault();
    
    if (isEditing) {
      if (!canEditVehicle) {
        alert("Action Denied: You do not have permission to edit vehicle specifications.");
        return;
      }
    } else {
      if (!canAddVehicle) {
        alert("Action Denied: You do not have permission to add new vehicle stock.");
        return;
      }
    }

    const fd = new FormData(e.currentTarget as HTMLFormElement);
    
    const yearVal = parseInt(fd.get("year") as string);
    const purchasePriceVal = parseFloat(fd.get("purchasePrice") as string);
    const mileageVal = parseInt(fd.get("mileage") as string);

    const retailPriceVal = fd.get("retailPrice") ? parseFloat(fd.get("retailPrice") as string) : 0;
    const auctionFeeVal = fd.get("auctionFee") ? parseFloat(fd.get("auctionFee") as string) : 0;
    const transportFeeVal = fd.get("transportFee") ? parseFloat(fd.get("transportFee") as string) : 0;
    const handlingFeeVal = fd.get("handlingFee") ? parseFloat(fd.get("handlingFee") as string) : 0;
    const gasOrEvChargeFeeVal = fd.get("gasOrEvChargeFee") ? parseFloat(fd.get("gasOrEvChargeFee") as string) : 0;
    const taxRateChoiceVal = fd.get("taxRateChoice") ? parseInt(fd.get("taxRateChoice") as string) : 15;

    const vehiclePayload = {
      vin: fd.get("vin") as string,
      stockNumber: fd.get("stockNumber") as string,
      year: yearVal,
      make: fd.get("make") as string,
      model: fd.get("model") as string,
      trim: fd.get("trim") as string,
      mileage: mileageVal,
      exteriorColor: fd.get("exteriorColor") as string,
      interiorColor: fd.get("interiorColor") as string,
      engine: fd.get("engine") as string,
      transmission: fd.get("transmission") as string,
      fuelType: fd.get("fuelType") as string,
      drivetrain: fd.get("drivetrain") as string,
      purchaseDate: fd.get("purchaseDate") as string,
      purchasePrice: purchasePriceVal,
      source: fd.get("source") as string,
      auctionInfo: fd.get("auctionInfo") as string || "",
      status: fd.get("status") as any,
      mainImage: fd.get("mainImage") as string || "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?q=80&w=800",
      images: [
        fd.get("mainImage") as string || "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?q=80&w=800",
        fd.get("image2") as string || "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?q=80&w=800"
      ],
      internalNotes: fd.get("internalNotes") as string || "",
      publicDescription: fd.get("publicDescription") as string || "",
      retailPrice: isNaN(retailPriceVal) ? 0 : retailPriceVal,
      auctionFee: isNaN(auctionFeeVal) ? 0 : auctionFeeVal,
      transportFee: isNaN(transportFeeVal) ? 0 : transportFeeVal,
      handlingFee: isNaN(handlingFeeVal) ? 0 : handlingFeeVal,
      gasOrEvChargeFee: isNaN(gasOrEvChargeFeeVal) ? 0 : gasOrEvChargeFeeVal,
      taxRateChoice: taxRateChoiceVal
    };

    try {
      if (isEditing && editingVehicle) {
        await updateVehicle(editingVehicle.id, vehiclePayload);
      } else {
        await addVehicle(vehiclePayload);
      }
      setShowAddVehicleModal(false);
      setEditingVehicle(null);
      await loadAllData();
    } catch (err) {
      alert("Error saving vehicle statistics. Review constraints.");
    }
  };

  const handleDeleteVehicle = async (vId: string) => {
    if (!canRemoveVehicle) {
      alert("Action Denied: You do not have permission to remove vehicle records.");
      return;
    }
    if (confirm("Are you sure you want to delete this vehicle from inventory? This action is irreversible.")) {
      try {
        await deleteVehicle(vId);
        await loadAllData();
      } catch (err) {
        alert("Failed to delete vehicle: insufficient permissions.");
      }
    }
  };

  // Expense write operations
  const handleAddCostExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicleForExpense) return;
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const amountVal = parseFloat(fd.get("amount") as string);

    try {
      await addExpense({
        vehicleId: selectedVehicleForExpense.id,
        type: fd.get("type") as ExpenseType,
        amount: amountVal,
        description: fd.get("description") as string,
        date: fd.get("date") as string
      });
      await loadAllData();
      // Reload specific vehicle state for inline costs tally
      const refreshedVehicles = await getVehicles(true);
      const ref = refreshedVehicles.find((vh) => vh.id === selectedVehicleForExpense.id);
      if (ref) setSelectedVehicleForExpense(ref);
    } catch (err) {
      alert("Failed to add expense payload. Verify formats.");
    }
  };

  const handleDeleteCostExpense = async (expenseId: string) => {
    if (confirm("Delete this expense item?")) {
      try {
        await deleteExpense(expenseId);
        await loadAllData();
      } catch (err) {
        alert("Failed to delete expense.");
      }
    }
  };

  // Test Drives & Inquiries Commands
  const handleUpdateAppointment = async (id: string, status: "Confirmed" | "Completed" | "Cancelled") => {
    try {
      await updateTestDriveRequestStatus(id, status);
      await loadAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateInquiry = async (id: string, status: "Read" | "Resolved") => {
    try {
      await updateCustomerInquiryStatus(id, status);
      await loadAllData();
    } catch (err) {
      console.error(err);
    }
  };

  // Sales Order placement & Invoice print generating
  const handleRecordSale = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const targetVehId = fd.get("vehicleId") as string;
    const sellingPriceVal = parseFloat(fd.get("sellingPrice") as string);

    const vehicleRef = vehicles.find((v) => v.id === targetVehId);
    if (!vehicleRef) return;

    // Calculate profit: profit = sell price - (purchasePrice + expenses)
    const { sumExpenses } = getVehicleTotalCosts(targetVehId, vehicleRef.purchasePrice);
    const profitVal = sellingPriceVal - (vehicleRef.purchasePrice + sumExpenses);

    const clientName = fd.get("customerName") as string;
    const clientPhone = fd.get("customerPhone") as string;
    const clientEmail = fd.get("customerEmail") as string;
    const clientAddress = fd.get("customerAddress") as string;
    const rawDate = fd.get("saleDate") as string;
    const payMethod = fd.get("paymentMethod") as string;

    try {
      // 1. Record Sale Ledger
      const saleId = await addSale({
        vehicleId: targetVehId,
        vehicleName: `${vehicleRef.year} ${vehicleRef.make} ${vehicleRef.model}`,
        customerName: clientName,
        customerPhone: clientPhone,
        customerEmail: clientEmail,
        customerAddress: clientAddress,
        saleDate: rawDate,
        sellingPrice: sellingPriceVal,
        paymentMethod: payMethod,
        notes: fd.get("notes") as string || "",
        profit: profitVal
      });

      // 2. Generate Professional Printable Invoice Invoice
      const invoiceNum = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      
      // Look up custom tax rate choice (5% - 20%), defaulting to 15% (HST)
      const chosenRatePercent = vehicleRef.taxRateChoice !== undefined ? vehicleRef.taxRateChoice : 15;
      const taxRate = chosenRatePercent / 100;
      const taxesVal = sellingPriceVal * taxRate;
      const adminFees = 495; // Custom processing fee
      const grandTotal = sellingPriceVal + taxesVal + adminFees;

      await addInvoice({
        invoiceNumber: invoiceNum,
        saleId: saleId || "direct-ledger",
        date: rawDate,
        customerName: clientName,
        customerPhone: clientPhone,
        customerEmail: clientEmail,
        vehicleYear: vehicleRef.year,
        vehicleMake: vehicleRef.make,
        vehicleModel: vehicleRef.model,
        vehicleVIN: vehicleRef.vin,
        salePrice: sellingPriceVal,
        taxes: taxesVal,
        fees: adminFees,
        total: grandTotal,
        paymentMethod: payMethod
      });

      setShowRecordSaleModal(false);
      await loadAllData();
      alert("Car Transaction Logged successfully. Invoice finalized!");
    } catch (err) {
      alert("Failed to submit sold log: " + err);
    }
  };

  // Modify employee permissions
  const handleTogglePermission = async (
    targetUser: UserProfile, 
    permissionKey: "allowFinancialView" | "canAddVehicle" | "canEditVehicle" | "canRemoveVehicle"
  ) => {
    try {
      const currentValue = targetUser[permissionKey] !== false;
      await updateUserProfile(targetUser.uid, {
        [permissionKey]: !currentValue
      });
      await loadAllData();
    } catch (err) {
      alert("Failed to update profile permission.");
    }
  };

  const handleUpdateEmployeeRole = async (targetUser: UserProfile, newRole: UserRole) => {
    try {
      await updateUserProfile(targetUser.uid, {
        role: newRole
      });
      await loadAllData();
    } catch (err) {
      alert("Failed to elevate/diminish role.");
    }
  };

  const handleRemoveEmployee = async (targetUid: string, displayName: string) => {
    if (targetUid === userProfile?.uid) {
      alert("Operational Lock: You cannot delete your own session profile.");
      return;
    }
    if (confirm(`Showroom Access Eviction: Are you sure you want to remove ${displayName}?`)) {
      try {
        await deleteUserProfile(targetUid);
        await loadAllData();
        alert("Employee profile successfully expunged.");
      } catch (err) {
        alert("Failed to evict selected employee profile.");
      }
    }
  };

  const handleAddEmployeeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget as HTMLFormElement);
    const displayName = fd.get("displayName") as string;
    const email = fd.get("email") as string;
    const role = fd.get("role") as UserRole;
    const allowFinancialView = fd.get("allowFinancialView") === "true";
    const canAddVehicle = fd.get("canAddVehicle") === "true";
    const canEditVehicle = fd.get("canEditVehicle") === "true";
    const canRemoveVehicle = fd.get("canRemoveVehicle") === "true";

    if (!displayName || !email) {
      alert("Please fill out complete employee details.");
      return;
    }

    try {
      const mockUid = "emp_" + Math.random().toString(36).substr(2, 9);
      const newProfile: UserProfile = {
        uid: mockUid,
        email: email.trim().toLowerCase(),
        displayName: displayName.trim(),
        role,
        allowFinancialView,
        canAddVehicle,
        canEditVehicle,
        canRemoveVehicle,
        createdAt: new Date().toISOString()
      };

      await saveUserProfile(newProfile);
      setShowAddEmployeeModal(false);
      await loadAllData();
    } catch (e) {
      alert("Failed to save new showroom profile.");
    }
  };


  // Filtering Vehicles inside inventory tab
  const filteredVehiclesList = vehicles.filter((v) => {
    if (inventoryStatusFilter === "All") return true;
    return v.status === inventoryStatusFilter;
  });

  // Load available cars for Recording a new Sale
  const salableVehicles = vehicles.filter((v) => ["Available For Sale", "Ready For Sale", "In Stock"].includes(v.status));

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 font-sans">
        <div className="text-center p-8">
          <Activity className="mx-auto h-10 w-10 text-slate-900 animate-spin" />
          <h2 className="mt-4 font-display font-bold text-lg text-slate-800">Booting Dealer Terminal</h2>
          <p className="mt-1 text-xs text-slate-400">Synchronizing secure cloud ledger, analytics sheets, and CRM buffers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen pb-20 font-sans" id="admin-dashboard-container">
      {/* Interactive print-ready transaction invoice companion pulling directly from Sales */}
      {selectedSaleForInvoice && (
        <PrintInvoiceComponent
          sale={selectedSaleForInvoice}
          vehicles={vehicles}
          existingInvoices={invoices}
          onClose={() => setSelectedSaleForInvoice(null)}
          onInvoiceSaved={async () => {
            await loadAllData();
          }}
        />
      )}

      {/* Printable Invoice Container Overlay (only shows when selected) */}
      {printedInvoice && (
        <div className="fixed inset-0 z-55 flex items-start justify-center p-2 sm:p-6 bg-slate-900/60 backdrop-blur-xs print:relative print:inset-auto print:p-0 print:bg-white overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8 max-w-2xl w-full shadow-2xl relative my-auto print:border-none print:shadow-none print:p-0" id="printable-invoice-card">
            {/* Header / Dismiss */}
            <div className="flex justify-between items-center pb-6 border-b border-slate-200 print:hidden">
              <span className="font-mono text-xs font-bold text-slate-400">FINANCIAL AUDIT</span>
              <div className="flex space-x-2">
                <button
                  onClick={() => window.print()}
                  className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-800"
                >
                  <Printer className="h-3 w-3" />
                  <span>Print Document</span>
                </button>
                <button
                  onClick={() => setPrintedInvoice(null)}
                  className="px-3 py-1.5 border border-slate-200 text-slate-500 rounded-lg text-xs font-bold hover:bg-slate-50"
                >
                  Close Receipt
                </button>
              </div>
            </div>

            {/* Actual Printable Invoice Layout */}
            <div className="py-6 font-sans">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="font-display font-black text-xl text-slate-950 tracking-tight">
                    AURORA AUTO GROUP
                  </h1>
                  <p className="font-mono text-[9px] uppercase tracking-widest text-slate-400">Corporation</p>
                  <div className="mt-3 text-xs text-slate-500 leading-normal font-medium">
                    <p>95 Hodgson Road,</p>
                    <p>Fredericton, NB, Canada E3B 5W5</p>
                    <p>PH: 506-230-9390</p>
                    <p>Email: Aurora.auto.group@gmail.com</p>
                  </div>
                </div>
                <div className="text-right">
                  <h2 className="font-display font-extrabold text-2xl text-slate-900">RECEIPT INVOICE</h2>
                  <p className="font-mono text-xs font-bold text-slate-500 mt-1">{printedInvoice.invoiceNumber}</p>
                  <div className="mt-4 text-xs font-semibold text-slate-800">
                    <p>Date: <span className="font-normal text-slate-650">{printedInvoice.date}</span></p>
                    <p>Payment: <span className="font-normal text-slate-650">{printedInvoice.paymentMethod}</span></p>
                  </div>
                </div>
              </div>

              {/* Customer Tally */}
              <div className="mt-8 pt-4 border-t border-slate-100">
                <h3 className="font-mono text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">BILL TO PURCHASER</h3>
                <div className="text-xs font-semibold text-slate-800">
                  <p className="text-slate-950 text-sm font-bold">{printedInvoice.customerName}</p>
                  <p className="text-slate-500 font-medium">Contact email: {printedInvoice.customerEmail}</p>
                  <p className="text-slate-500 font-medium">Contact phone: {printedInvoice.customerPhone}</p>
                </div>
              </div>

              {/* Tally Details Table */}
              <div className="mt-8">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-mono text-[10px] uppercase font-bold">
                      <th className="py-2">Vehicle Description</th>
                      <th className="py-2 text-right">VIN</th>
                      <th className="py-2 text-right">Selling Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-100 font-semibold text-slate-800">
                      <td className="py-4">
                        <p>{printedInvoice.vehicleYear} {printedInvoice.vehicleMake} {printedInvoice.vehicleModel}</p>
                        <p className="text-[10px] text-slate-400 font-normal">Fully certified pre-owned showroom release</p>
                      </td>
                      <td className="py-4 text-right font-mono text-slate-600">{printedInvoice.vehicleVIN}</td>
                      <td className="py-4 text-right font-mono">{formatCurrency(printedInvoice.salePrice)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Total Calculations */}
              <div className="mt-8 border-t border-slate-100 pt-5 flex justify-end">
                <div className="w-64 space-y-2 text-xs font-semibold text-slate-700">
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-500">Retail Car Price:</span>
                    <span className="font-mono text-slate-800">{formatCurrency(printedInvoice.salePrice)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-500">Dealer Prep & Processing Fee:</span>
                    <span className="font-mono text-slate-800">{formatCurrency(printedInvoice.fees)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-500">Harmonized Sales Tax (HST 15%):</span>
                    <span className="font-mono text-slate-800">{formatCurrency(printedInvoice.taxes)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 font-display text-base font-extrabold text-slate-950">
                    <span>GRAND TOTAL (CAD):</span>
                    <span className="font-mono">{formatCurrency(printedInvoice.total)}</span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-12 text-center text-[10px] text-slate-400 leading-normal border-t border-slate-100 pt-6">
                <p>Thank you for choosing Aurora Auto Group Corporation for your vehicle purchase!</p>
                <p className="mt-1">All sales of certified pre-owned releases are governed by the New Brunswick Consumer Protection policies.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin Title bar block */}
      <div className="bg-slate-900 text-white py-10 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <span className="font-mono text-[9px] font-bold text-slate-400 tracking-widest uppercase">Employee Showroom Terminal</span>
              <h1 className="font-display text-2xl font-bold tracking-tight">Aurora Command Center</h1>
            </div>
            
            {/* Quick Actions Panel */}
            <div className="flex items-center space-x-3">
              {canAddVehicle ? (
                <button
                  onClick={() => setShowAddVehicleModal(true)}
                  className="inline-flex items-center space-x-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Acquire / New Vehicle</span>
                </button>
              ) : (
                <div
                  className="inline-flex items-center space-x-1.5 rounded-lg bg-slate-800 px-3 py-2 text-xs font-bold text-slate-500 cursor-not-allowed select-none border border-slate-700"
                  title="Permission Lock: You cannot add vehicle stock"
                >
                  <Lock className="h-3.5 w-3.5 text-slate-600" />
                  <span>Acquire (Locked)</span>
                </div>
              )}
              <button
                onClick={() => setShowRecordSaleModal(true)}
                className="inline-flex items-center space-x-1.5 rounded-lg bg-indigo-650 bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-505 hover:bg-indigo-500 transition"
              >
                <Receipt className="h-3.5 w-3.5" />
                <span>Log Dealership Sale</span>
              </button>
            </div>
          </div>

          {/* Core Navigation Tabs */}
          <div className="flex flex-wrap gap-2 mt-8 border-t border-slate-800 pt-6">
            <button
              onClick={() => setActiveTab("analytics")}
              className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === "analytics" ? "bg-white text-slate-950" : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <TrendingUp className="h-4 w-4" />
              <span>Interactive Analytics</span>
            </button>

            <button
              onClick={() => setActiveTab("reports")}
              className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === "reports" ? "bg-white text-slate-950" : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Layers className="h-4 w-4" />
              <span>Dashboard Reports</span>
            </button>
            
            <button
              onClick={() => setActiveTab("inventory")}
              className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === "inventory" ? "bg-white text-slate-950" : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Car className="h-4 w-4" />
              <span>Vehicles & Expenses</span>
            </button>

            <button
              onClick={() => setActiveTab("appointments")}
              className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === "appointments" ? "bg-white text-slate-950" : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <CalendarCheck className="h-4 w-4" />
              <span>Schedules & Leads</span>
              {pendingLeads > 0 && (
                <span className="bg-rose-500 text-white rounded-full px-1.5 py-0.5 text-[9px] font-mono font-black">
                  {pendingLeads}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab("sales")}
              className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === "sales" ? "bg-white text-slate-950" : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Receipt className="h-4 w-4" />
              <span>Sales Ledger & Billings</span>
            </button>

            <button
              onClick={() => setActiveTab("team")}
              className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
                activeTab === "team" ? "bg-white text-slate-950" : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Users className="h-4 w-4" />
              <span>Team & Access Control</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Tab content space */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        
        {/* ==========================================
            TAB: ANALYTICS
            ========================================== */}
        {activeTab === "analytics" && (
          <div className="space-y-8 animate-fade-in">
            {/* KPI Metrics block */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* Asset Book Capital */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex items-center justify-between">
                <div>
                  <p className="font-mono text-[9px] font-bold text-slate-400 uppercase tracking-wider">Inventory Asset Capital</p>
                  <p className="text-xl font-extrabold text-slate-900 mt-1 font-mono">{formatCurrency(currentAssetValue)}</p>
                  <p className="text-[10px] text-slate-500 mt-1 font-semibold">Active cars in showroom / repairs</p>
                </div>
                <div className="h-11 w-11 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700">
                  <Car className="h-5 w-5" />
                </div>
              </div>

              {/* Total Revenue */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex items-center justify-between">
                <div>
                  <p className="font-mono text-[9px] font-bold text-slate-400 uppercase tracking-wider">Gross Sales Revenue</p>
                  <p className="text-xl font-extrabold text-slate-900 mt-1 font-mono">{formatCurrency(totalSalesRevenue)}</p>
                  <p className="text-[10px] text-emerald-600 mt-1 font-semibold">{sales.length} cars closed successfully</p>
                </div>
                <div className="h-11 w-11 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                  <TrendingUp className="h-5 w-5" />
                </div>
              </div>

              {/* Net profits */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex items-center justify-between">
                <div>
                  <p className="font-mono text-[9px] font-bold text-slate-400 uppercase tracking-wider">Net Showroom Profit</p>
                  <p className="text-xl font-extrabold text-emerald-650 text-emerald-700 mt-1 font-mono">
                    {formatCurrency(totalNetProfit)}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-1 font-medium">After deduction of recondition repairs</p>
                </div>
                <div className="h-11 w-11 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-650 text-emerald-650">
                  <DollarSign className="h-5 w-5 text-emerald-600" />
                </div>
              </div>

              {/* Pending CRM leads */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex items-center justify-between">
                <div>
                  <p className="font-mono text-[9px] font-bold text-slate-400 uppercase tracking-wider">Active CRM Action Items</p>
                  <p className="text-xl font-extrabold text-rose-650 text-rose-650 mt-1 font-mono">{pendingLeads}</p>
                  <p className="text-[10px] text-slate-500 mt-1 font-medium">Pending test drives & questions</p>
                </div>
                <div className="h-11 w-11 rounded-xl bg-rose-50 flex items-center justify-center text-rose-650 text-rose-600">
                  <Inbox className="h-5 w-5 text-rose-600" />
                </div>
              </div>

            </div>

            {/* Financial View Restriction Guard */}
            {userProfile?.allowFinancialView === false ? (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center max-w-2xl mx-auto">
                <AlertCircle className="h-10 w-10 text-amber-500 mx-auto" />
                <h3 className="mt-3 font-display font-bold text-slate-900">Financial Visibility Restricted</h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto mt-1 leading-normal">
                  Your administrative profile has financial analytics restrictions. Contact the primary owner, <b>{AURORA_DEALERSHIP.email}</b>, to toggle "Allow Financial View" permission.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Main MoM sales performance chart */}
                <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                  <h3 className="font-display font-bold text-slate-900 border-b border-slate-150 pb-3 flex items-center justify-between text-sm">
                    <span>Dealership Monthly Profit Curve ({new Date().getFullYear()})</span>
                    <span className="font-mono text-[10px] font-bold text-slate-400">EXCL. RECON OVERHEAD</span>
                  </h3>
                  
                  <div className="h-80 w-full mt-6">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={getMonthlyPerformanceData()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} fontStyle="italic" />
                        <YAxis stroke="#94a3b8" fontSize={11} />
                        <Tooltip formatter={(value) => [`$${value}`, ""]} />
                        <Legend wrapperStyle={{ fontSize: 11, fontWeight: "bold" }} />
                        <Bar dataKey="sales" name="Gross Car Sales" fill="#64748b" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="profit" name="Net Closed Profits" fill="#10b981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Right side circular stats breakdown */}
                <div className="lg:col-span-4 grid grid-cols-1 gap-6">
                  {/* Category repair expenses Pie */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
                    <h3 className="font-display font-bold text-slate-900 border-b border-slate-100 pb-3 text-xs uppercase tracking-widest font-mono text-slate-400">
                      Reconditioning Spend share
                    </h3>

                    <div className="h-44 w-full relative mt-4">
                      {expenses.length === 0 ? (
                        <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-slate-400 italic">
                          No expenses registered.
                        </div>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={getExpensesCategoryData()}
                              cx="50%"
                              cy="50%"
                              innerRadius={35}
                              outerRadius={65}
                              paddingAngle={3}
                              dataKey="value"
                            >
                              {getExpensesCategoryData().map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value) => [`$${value}`, ""]} />
                          </PieChart>
                        </ResponsiveContainer>
                      )}
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-xs">
                      <div className="flex justify-between font-bold text-slate-850">
                        <span>Grand Tally:</span>
                        <span className="font-mono">{formatCurrency(totalExpensesLogged)}</span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-semibold leading-normal">
                        Accumulated capital spent transporting, detailing, and repairing acquisition stock.
                      </p>
                    </div>
                  </div>

                  {/* Inventory Status Breakdown pie */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
                    <h3 className="font-display font-bold text-slate-900 border-b border-slate-100 pb-3 text-xs uppercase tracking-widest font-mono text-slate-400">
                      Inventory Stage count
                    </h3>

                    <div className="h-44 w-full relative mt-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={getInventoryStatusData()}
                            cx="50%"
                            cy="50%"
                            innerRadius={35}
                            outerRadius={65}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {getInventoryStatusData().map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[(index + 3) % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==========================================
            TAB: DASHBOARD REPORTS
            ========================================== */}
        {activeTab === "reports" && (
          userProfile?.allowFinancialView === false ? (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center max-w-2xl mx-auto animate-fade-in">
              <AlertCircle className="h-10 w-10 text-amber-500 mx-auto" />
              <h3 className="mt-3 font-display font-bold text-slate-900">Financial Visibility Restricted</h3>
              <p className="text-xs text-slate-600 max-w-md mx-auto mt-1 leading-normal">
                Your administrative profile has financial analytics restrictions. Contact the primary owner, <b>{AURORA_DEALERSHIP.email}</b>, to toggle "Allow Financial View" permission.
              </p>
            </div>
          ) : (
            <DashboardReports
              sales={sales}
              expenses={expenses}
              vehicles={vehicles}
            />
          )
        )}

        {/* ==========================================
            TAB: INVENTORY / VEHICLES
            ========================================== */}
        {activeTab === "inventory" && (
          <div className="space-y-8 animate-fade-in">
            {/* Table Control and Headers Row */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="font-display font-bold text-slate-900">Showroom Inventory Ledger</h3>
                <p className="text-xs text-slate-500 font-medium">Acquire, edit mechanical stats, and attach reconditioning bills.</p>
              </div>

              {/* Filtering drop and acquire trigger */}
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={inventoryStatusFilter}
                  onChange={(e) => setInventoryStatusFilter(e.target.value)}
                  className="rounded-lg border border-slate-200 py-1.5 px-3 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-slate-900 bg-slate-50 text-slate-700"
                >
                  <option value="All">All Statuses</option>
                  <option value="In Stock">In Stock</option>
                  <option value="Repairing">Repairing</option>
                  <option value="Ready For Sale">Ready For Sale</option>
                  <option value="Available For Sale">Available For Sale</option>
                  <option value="Reserved">Reserved</option>
                  <option value="Sold">Sold</option>
                  <option value="Hidden">Hidden</option>
                </select>
                
                {canAddVehicle ? (
                  <button
                    onClick={() => {
                      setEditingVehicle(null);
                      setShowAddVehicleModal(true);
                    }}
                    className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 transition flex items-center space-x-1"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Stock</span>
                  </button>
                ) : (
                  <div
                    className="rounded-lg bg-slate-100 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-400 cursor-not-allowed select-none flex items-center space-x-1"
                    title="Permission Lock: You cannot add vehicle stock"
                  >
                    <Lock className="h-3.5 w-3.5 text-slate-400" />
                    <span>Add Stock</span>
                  </div>
                )}
              </div>
            </div>

            {/* Inventory interactive list Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left col: Vehicles catalog table */}
              <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 font-mono text-[9px] uppercase font-bold text-slate-400">
                        <th className="p-4">Car Profile</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Purchase Price</th>
                        <th className="p-4">Expenses</th>
                        <th className="p-4 text-center">Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-sans">
                      {filteredVehiclesList.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-10 text-center font-bold text-slate-400 italic">
                            No vehicles matching filter.
                          </td>
                        </tr>
                      ) : (
                        filteredVehiclesList.map((v) => {
                          const { sumExpenses } = getVehicleTotalCosts(v.id, v.purchasePrice);
                          return (
                            <tr
                              key={v.id}
                              onClick={() => setSelectedVehicleForExpense(v)}
                              className={`hover:bg-slate-50 cursor-pointer transition ${
                                selectedVehicleForExpense?.id === v.id ? "bg-slate-50 font-semibold" : ""
                              }`}
                            >
                              {/* Title / Description */}
                              <td className="p-4 flex items-center space-x-3">
                                <div className="h-10 w-14 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 flex-shrink-0">
                                  <img src={v.mainImage} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-bold text-slate-900 truncate max-w-[170px]">
                                    {v.year} {v.make} {v.model}
                                  </p>
                                  <p className="font-mono text-[9px] text-slate-400 truncate max-w-[170px]">
                                    STOCK: {v.stockNumber} • {v.vin}
                                  </p>
                                </div>
                              </td>

                              {/* Status badge */}
                              <td className="p-4">
                                <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[9px] font-bold tracking-wider font-mono uppercase ${
                                  v.status === "Available For Sale" || v.status === "Ready For Sale"
                                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10"
                                    : v.status === "Repairing"
                                    ? "bg-amber-50 text-amber-700 ring-1 ring-amber-600/10"
                                    : v.status === "Sold"
                                    ? "bg-blue-50 text-blue-700 ring-1 ring-blue-600/10"
                                    : "bg-slate-100 text-slate-600"
                                }`}>
                                  {v.status}
                                </span>
                              </td>

                              {/* Purchase cost */}
                              <td className="p-4 font-mono font-medium text-slate-800">
                                <div>
                                  {formatCurrency(v.purchasePrice)}
                                  {((v.auctionFee || 0) + (v.transportFee || 0) + (v.handlingFee || 0) + (v.gasOrEvChargeFee || 0)) > 0 && (
                                    <p className="text-[9px] text-slate-400 font-sans font-medium mt-0.5" title="Auction fee + Freight + Prep + Gas/EV Charge">
                                      + {formatCurrency((v.auctionFee || 0) + (v.transportFee || 0) + (v.handlingFee || 0) + (v.gasOrEvChargeFee || 0))} fees
                                    </p>
                                  )}
                                </div>
                              </td>

                              {/* Action associated recondition items */}
                              <td className="p-4 font-mono">
                                <span className={`font-semibold ${sumExpenses > 0 ? "text-indigo-600" : "text-slate-400"}`}>
                                  {formatCurrency(sumExpenses)}
                                </span>
                              </td>

                              {/* Small tool actions */}
                              <td className="p-4 text-center">
                                <div className="flex items-center justify-center space-x-1.5" onClick={(e) => e.stopPropagation()}>
                                  {canEditVehicle ? (
                                    <button
                                      onClick={() => {
                                        setEditingVehicle(v);
                                        setShowAddVehicleModal(true);
                                      }}
                                      className="p-1 text-slate-400 hover:text-slate-800 transition hover:bg-slate-100 rounded"
                                      title="Edit Stats"
                                    >
                                      <Edit className="h-3.5 w-3.5" />
                                    </button>
                                  ) : (
                                    <button
                                      disabled
                                      className="p-1 text-slate-300 cursor-not-allowed"
                                      title="Locked: No permission to edit vehicles"
                                    >
                                      <Lock className="h-3 w-3 text-slate-400" />
                                    </button>
                                  )}

                                  {canRemoveVehicle ? (
                                    <button
                                      onClick={() => handleDeleteVehicle(v.id)}
                                      className="p-1 text-slate-400 hover:text-red-650 hover:text-red-600 transition hover:bg-red-50 rounded"
                                      title="Acquisition write-off"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  ) : (
                                    <button
                                      disabled
                                      className="p-1 text-slate-300 cursor-not-allowed"
                                      title="Locked: No permission to remove vehicles"
                                    >
                                      <Lock className="h-3 w-3 text-slate-400" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Right col: Selected Vehicle Expenses sub-panel */}
              <div className="lg:col-span-4 space-y-6">
                {selectedVehicleForExpense ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
                    <div>
                      {/* Sub-panel Title */}
                      <div className="border-b border-slate-100 pb-4">
                        <span className="font-mono text-[9px] font-black text-indigo-505 text-indigo-600 uppercase tracking-widest">Recondition Sheets</span>
                        <h4 className="font-display font-extrabold text-base text-slate-900 leading-snug mt-1">
                          {selectedVehicleForExpense.year} {selectedVehicleForExpense.make} {selectedVehicleForExpense.model}
                        </h4>
                        <p className="font-mono text-[9px] text-slate-400">STOCK: {selectedVehicleForExpense.stockNumber}</p>
                      </div>

                      {/* Add cost form inline */}
                      <form onSubmit={handleAddCostExpense} className="py-4 border-b border-slate-100 space-y-3">
                        <p className="text-[10px] font-bold text-slate-650 text-slate-600 uppercase tracking-wide">Enter New Tally Bill</p>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wide">Type</label>
                            <select
                              name="type"
                              required
                              className="mt-0.5 w-full rounded border border-slate-200 p-1 text-[11px] bg-slate-50"
                            >
                              <option value="repair">Repair</option>
                              <option value="parts">Parts</option>
                              <option value="transportation">Transport</option>
                              <option value="inspection">Inspection</option>
                              <option value="detailing">Detailing</option>
                              <option value="registration">Registration</option>
                              <option value="other">Other</option>
                            </select>
                          </div>
                          
                          <div>
                            <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wide">Amount (CAD)</label>
                            <input
                              type="number"
                              name="amount"
                              required
                              placeholder="0.00"
                              className="mt-0.5 w-full rounded border border-slate-200 p-1 text-[11px] font-mono focus:outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wide">Bill date</label>
                          <input
                            type="date"
                            name="date"
                            required
                            defaultValue={new Date().toISOString().split("T")[0]}
                            className="mt-0.5 w-full rounded border border-slate-200 p-1 text-[11px] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wide">Short Tally Description</label>
                          <input
                            type="text"
                            name="description"
                            required
                            placeholder="e.g. Front rotor brakes change"
                            className="mt-0.5 w-full rounded border border-slate-200 p-1.5 text-[11px] focus:outline-none"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full inline-flex items-center justify-center space-x-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-505 hover:bg-indigo-500 py-1.5 text-[11px] text-white font-bold transition"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Attach reconditioning cost</span>
                        </button>
                      </form>

                      {/* Display related expenses list linked and computed */}
                      <div className="pt-4 space-y-3">
                        <p className="text-[10px] font-bold text-slate-650 text-slate-600 uppercase tracking-wide">Existing Billing logs</p>
                        
                        <div className="max-h-52 overflow-y-auto space-y-2 pr-1">
                          {expenses.filter((e) => e.vehicleId === selectedVehicleForExpense.id).length === 0 ? (
                            <p className="text-[11px] text-slate-400 italic">No expense balance attached for this stock.</p>
                          ) : (
                            expenses
                              .filter((e) => e.vehicleId === selectedVehicleForExpense.id)
                              .map((exp) => (
                                <div key={exp.id} className="flex justify-between items-center bg-slate-50 p-2 rounded-lg border border-slate-200/40 text-[11px]">
                                  <div className="min-w-0 flex-1 pr-2">
                                    <p className="font-bold text-slate-800 uppercase text-[9px] leading-tight text-indigo-650">
                                      {exp.type}
                                    </p>
                                    <p className="text-slate-650 text-slate-600 truncate font-semibold leading-tight mt-0.5">
                                      {exp.description}
                                    </p>
                                    <p className="font-mono text-[8px] text-slate-400 leading-none mt-1">{exp.date}</p>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <span className="font-mono font-bold text-slate-900">{formatCurrency(exp.amount)}</span>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteCostExpense(exp.id)}
                                      className="p-1 text-slate-350 hover:text-red-650 hover:text-red-600 transition"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </button>
                                  </div>
                                </div>
                              ))
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Footer computations */}
                    <div className="mt-6 pt-4 border-t border-slate-100 space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="font-medium text-slate-500">Buy Release cost:</span>
                        <span className="font-mono font-semibold text-slate-800">{formatCurrency(selectedVehicleForExpense.purchasePrice)}</span>
                      </div>
                      <div className="flex justify-between font-bold">
                        <span className="font-bold text-slate-700">Tally Expenses:</span>
                        <span className="font-mono text-indigo-600">
                          {formatCurrency(getVehicleTotalCosts(selectedVehicleForExpense.id, selectedVehicleForExpense.purchasePrice).sumExpenses)}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-slate-200 pt-2 font-display text-base font-extrabold text-slate-950">
                        <span>Total Book cost:</span>
                        <span className="font-mono">
                          {formatCurrency(getVehicleTotalCosts(selectedVehicleForExpense.id, selectedVehicleForExpense.purchasePrice).totalCost)}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-100 rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-400">
                    <Car className="mx-auto h-8 w-8 text-slate-300 mb-2" />
                    <p className="text-xs font-semibold">Select a Vehicle from inventory</p>
                    <p className="text-[10px] text-slate-400 max-w-xs mx-auto mt-1 leading-normal">
                      Clicking an inventory row enables reconditioning expense ledgers, log detailing receipts, and examine cost balances.
                    </p>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* ==========================================
            TAB: CRM LEADS & SCHEDULES
            ========================================== */}
        {activeTab === "appointments" && (
          <div className="space-y-8 animate-fade-in">
            {/* Test drives scheduler */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="p-5 border-b border-slate-100">
                <h3 className="font-display font-semibold text-slate-900">Test Drive Bookings</h3>
                <p className="text-xs text-slate-500 font-medium">Verify customer calendars, allocate showroom availability, and log completions.</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 font-mono text-[9px] uppercase font-bold text-slate-400">
                      <th className="p-4">Customer Details</th>
                      <th className="p-4">Desired Vehicle</th>
                      <th className="p-4">Preferred date & time</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-center">Update Operations</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 font-sans">
                    {appointments.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-10 text-center font-bold text-slate-400 italic">No bookings found.</td>
                      </tr>
                    ) : (
                      appointments.map((a) => (
                        <tr key={a.id} className="hover:bg-slate-50">
                          {/* Client */}
                          <td className="p-4">
                            <p className="font-bold text-slate-950">{a.name}</p>
                            <p className="text-[10px] text-slate-500 font-medium leading-none mt-0.5">PH: {a.phone} • EM: {a.email}</p>
                            {a.message && <p className="text-[10px] text-slate-500 italic mt-1 bg-slate-50 border border-slate-100 p-1.5 rounded pr-4 font-normal">"{a.message}"</p>}
                          </td>
                          
                          {/* Car */}
                          <td className="p-4">
                            <p className="font-bold text-slate-800">{a.vehicleName}</p>
                          </td>

                          {/* Date */}
                          <td className="p-4">
                            <p className="font-bold text-slate-800">{a.preferredDate}</p>
                            <p className="text-[10px] text-slate-400 font-mono">at {a.preferredTime}</p>
                          </td>

                          {/* Status */}
                          <td className="p-4">
                            <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[9px] font-bold font-mono uppercase tracking-wider ${
                              a.status === "Pending"
                                ? "bg-amber-50 text-amber-700 ring-1 ring-amber-600/10"
                                : a.status === "Confirmed"
                                ? "bg-sky-50 text-sky-700 ring-1 ring-sky-600/10"
                                : a.status === "Completed"
                                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10"
                                : "bg-red-50 text-red-700 ring-1 ring-red-600/10"
                            }`}>
                              {a.status}
                            </span>
                          </td>

                          {/* Updates */}
                          <td className="p-4 text-center">
                            <div className="flex justify-center items-center gap-1.5">
                              {a.status === "Pending" && (
                                <>
                                  <button
                                    onClick={() => handleUpdateAppointment(a.id, "Confirmed")}
                                    className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 text-[10px] text-white font-bold font-sans"
                                  >
                                    Approve Contract
                                  </button>
                                  <button
                                    onClick={() => handleUpdateAppointment(a.id, "Cancelled")}
                                    className="p-1 rounded hover:bg-red-50 text-rose-650 text-rose-600"
                                    title="Decline"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </>
                              )}
                              
                              {a.status === "Confirmed" && (
                                <>
                                  <button
                                    onClick={() => handleUpdateAppointment(a.id, "Completed")}
                                    className="flex items-center space-x-1 px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-[10px] text-white font-bold"
                                  >
                                    <Check className="h-3 w-3" />
                                    <span>Complete Ride</span>
                                  </button>
                                  <button
                                    onClick={() => handleUpdateAppointment(a.id, "Cancelled")}
                                    className="px-2 py-1 rounded hover:bg-slate-100 text-slate-500 text-[10px]"
                                  >
                                    Drop Calendar
                                  </button>
                                </>
                              )}

                              {["Completed", "Cancelled"].includes(a.status) && (
                                <span className="text-[11px] text-slate-400 italic">Closed</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* General leads/inquiries */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="p-5 border-b border-slate-100">
                <h3 className="font-display font-semibold text-slate-900">Inbound Customer Message logs</h3>
                <p className="text-xs text-slate-500 font-medium">Verify requests regarding inventory customization, financing parameters, or showroom deliveries.</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 font-mono text-[9px] uppercase font-bold text-slate-400">
                      <th className="p-4">Sender info</th>
                      <th className="p-4">Linked Subject</th>
                      <th className="p-4">Customer message text</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-center">Status operation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 font-sans">
                    {inquiries.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-10 text-center font-bold text-slate-400 italic">No inquiries found.</td>
                      </tr>
                    ) : (
                      inquiries.map((i) => (
                        <tr key={i.id} className="hover:bg-slate-50">
                          <td className="p-4 leading-normal">
                            <p className="font-bold text-slate-950">{i.name}</p>
                            <p className="text-[10px] font-mono text-slate-400">PH: {i.phone}</p>
                            <p className="text-[10px] font-mono text-slate-400">EM: {i.email}</p>
                          </td>
                          <td className="p-4 font-bold text-slate-800">
                            {i.vehicleName || "General Dealership Inquiry"}
                          </td>
                          <td className="p-4 pr-16 max-w-sm leading-relaxed text-slate-650 font-medium">
                            "{i.message}"
                          </td>
                          <td className="p-4">
                            <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[9px] font-bold font-mono uppercase tracking-wider ${
                              i.status === "Pending"
                                ? "bg-amber-50 text-amber-700 ring-1 ring-amber-600/10"
                                : i.status === "Read"
                                ? "bg-sky-50 text-sky-700 ring-1 ring-sky-600/10"
                                : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/10"
                            }`}>
                              {i.status}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <div className="flex justify-center items-center gap-2">
                              {i.status === "Pending" && (
                                <button
                                  onClick={() => handleUpdateInquiry(i.id, "Read")}
                                  className="px-2 py-1 rounded bg-slate-900 text-white font-bold hover:bg-slate-800 text-[10px]"
                                >
                                  Mark Read
                                </button>
                              )}
                              {i.status === "Read" && (
                                <button
                                  onClick={() => handleUpdateInquiry(i.id, "Resolved")}
                                  className="px-2 py-1 rounded bg-emerald-600 text-white font-bold hover:bg-emerald-550 hover:bg-emerald-500 text-[10px]"
                                >
                                  Resolve Case
                                </button>
                              )}
                              {i.status === "Resolved" && (
                                <span className="text-[11px] text-slate-400 italic">Resolved Case</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* ==========================================
            TAB: SALES LEDGER
            ========================================== */}
        {activeTab === "sales" && (
          <div className="space-y-8 animate-fade-in">
            {/* Sales table representation */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="p-5 border-b border-slate-100 flex justify-between items-center flex-wrap gap-4">
                <div>
                  <h3 className="font-display font-semibold text-slate-900">Showroom Sales Ledger</h3>
                  <p className="text-xs text-slate-500 font-medium">Verify closed transactions, check purchaser details, and export printable consumer invoices.</p>
                </div>
                
                <button
                  onClick={() => setShowRecordSaleModal(true)}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 transition flex items-center space-x-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Log New Transaction</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 font-mono text-[9px] uppercase font-bold text-slate-400">
                      <th className="p-4">Purchaser Details</th>
                      <th className="p-4">Sold Vehicle</th>
                      <th className="p-4">Sale Date</th>
                      <th className="p-4">Closing Selling Price</th>
                      <th className="p-4">Closed net profit</th>
                      <th className="p-4 text-center">Receipts Export</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 font-sans">
                    {sales.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-10 text-center font-bold text-slate-400 italic">
                          No closed showroom registrations closed on record.
                        </td>
                      </tr>
                    ) : (
                      sales.map((s) => {
                        // Find matching invoice for receipt printer mapping
                        const associatedInvoice = invoices.find((inv) => inv.saleId === s.id);
                        return (
                          <tr key={s.id} className="hover:bg-slate-50">
                            {/* Purchaser info */}
                            <td className="p-4 leading-normal">
                              <p className="font-bold text-slate-950">{s.customerName}</p>
                              <p className="text-[10px] text-slate-500 font-medium truncate max-w-[170px] leading-none mt-0.5">
                                PH: {s.customerPhone} • {s.customerEmail}
                              </p>
                              <p className="text-[10px] text-slate-450 text-slate-400 mt-1">{s.customerAddress}</p>
                            </td>

                            {/* Car */}
                            <td className="p-4 font-bold text-slate-800">{s.vehicleName}</td>

                            {/* Closed date */}
                            <td className="p-4 font-bold text-slate-800">{s.saleDate}</td>

                            {/* exact sell price */}
                            <td className="p-4 font-mono font-bold text-slate-900">
                              {formatCurrency(s.sellingPrice)}
                              <p className="text-[9px] font-mono font-medium text-slate-400 lowercase">{s.paymentMethod}</p>
                            </td>

                            {/* exact profit */}
                            <td className="p-4 font-mono">
                              <span className={`font-bold ${s.profit >= 0 ? "text-emerald-700" : "text-rose-650"}`}>
                                {formatCurrency(s.profit)}
                              </span>
                            </td>

                            {/* export printed printable */}
                            <td className="p-4 text-center">
                              <button
                                onClick={() => setSelectedSaleForInvoice(s)}
                                className="inline-flex items-center space-x-1.5 rounded-lg border border-indigo-200 bg-indigo-50/50 hover:bg-indigo-50 px-3 py-1.5 text-[11px] font-bold text-indigo-700 shadow-3xs"
                              >
                                <Printer className="h-3.5 w-3.5 text-indigo-500" />
                                <span>Configure Invoice</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==========================================
            TAB: TEAM ACCESS CONTROL
            ========================================== */}
        {activeTab === "team" && (
          <div className="space-y-8 animate-fade-in">
            {/* Team grid block */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="font-display font-semibold text-slate-900">Showroom Employee Directory</h3>
                  <p className="text-xs text-slate-500 font-medium">Configure roles, toggle financial ledger views, and adjust vehicle management permissions.</p>
                </div>
                {userProfile?.role === "OWNER" && (
                  <button
                    onClick={() => setShowAddEmployeeModal(true)}
                    className="inline-flex items-center space-x-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-3 py-2 text-xs font-bold text-white transition"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Showroom Employee</span>
                  </button>
                )}
              </div>

              {/* Desktop version - shown on large viewports */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 font-mono text-[9px] uppercase font-bold text-slate-400">
                      <th className="p-4">Employee info</th>
                      <th className="p-4">Assigned Role</th>
                      <th className="p-4">Finance ledger access</th>
                      <th className="p-4">Add Vehicles</th>
                      <th className="p-4">Edit Vehicles</th>
                      <th className="p-4">Remove Vehicles</th>
                      <th className="p-4 text-center">System adjustments</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 font-sans">
                    {users.map((u) => {
                      const isSelf = u.uid === userProfile?.uid;
                      const hasOwnerOverride = userProfile?.role === "OWNER";
                      return (
                        <tr key={u.uid} className="hover:bg-slate-50">
                          {/* Sender user */}
                          <td className="p-4">
                            <p className="font-bold text-slate-950 flex items-center space-x-1.5">
                              <span>{u.displayName}</span>
                              {isSelf && (
                                <span className="bg-slate-900 text-white rounded text-[8px] font-mono px-1 py-0.5 uppercase tracking-widest font-black">
                                  You
                                  </span>
                              )}
                            </p>
                            <p className="text-[10px] text-slate-500 font-medium leading-none mt-0.5">{u.email}</p>
                          </td>

                          {/* Role badge */}
                          <td className="p-4">
                            <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[9px] font-bold font-mono uppercase tracking-wider ${
                              u.role === "OWNER"
                                ? "bg-amber-100 text-amber-800 ring-1 ring-amber-600/10"
                                : "bg-slate-100 text-slate-700 ring-1 ring-slate-600/10"
                            }`}>
                              {u.role}
                            </span>
                          </td>

                          {/* financial allow switch display */}
                          <td className="p-4">
                            <button
                              disabled={isSelf || !hasOwnerOverride}
                              onClick={() => handleTogglePermission(u, "allowFinancialView")}
                              className={`inline-flex items-center rounded-md px-2 py-1 text-[9px] font-bold font-mono uppercase tracking-wider transition ${
                                u.allowFinancialView !== false
                                  ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                                  : "bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
                              } disabled:opacity-85 disabled:cursor-default`}
                            >
                              {u.allowFinancialView !== false ? "ALLOWED" : "RESTRICTED"}
                            </button>
                          </td>

                          {/* canAddVehicle allow switch display */}
                          <td className="p-4">
                            <button
                              disabled={isSelf || !hasOwnerOverride}
                              onClick={() => handleTogglePermission(u, "canAddVehicle")}
                              className={`inline-flex items-center rounded-md px-2 py-1 text-[9px] font-bold font-mono uppercase tracking-wider transition ${
                                u.canAddVehicle !== false
                                  ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                                  : "bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
                              } disabled:opacity-85 disabled:cursor-default`}
                            >
                              {u.canAddVehicle !== false ? "ALLOWED" : "RESTRICTED"}
                            </button>
                          </td>

                          {/* canEditVehicle allow switch display */}
                          <td className="p-4">
                            <button
                              disabled={isSelf || !hasOwnerOverride}
                              onClick={() => handleTogglePermission(u, "canEditVehicle")}
                              className={`inline-flex items-center rounded-md px-2 py-1 text-[9px] font-bold font-mono uppercase tracking-wider transition ${
                                u.canEditVehicle !== false
                                  ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                                  : "bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
                              } disabled:opacity-85 disabled:cursor-default`}
                            >
                              {u.canEditVehicle !== false ? "ALLOWED" : "RESTRICTED"}
                            </button>
                          </td>

                          {/* canRemoveVehicle allow switch display */}
                          <td className="p-4">
                            <button
                              disabled={isSelf || !hasOwnerOverride}
                              onClick={() => handleTogglePermission(u, "canRemoveVehicle")}
                              className={`inline-flex items-center rounded-md px-2 py-1 text-[9px] font-bold font-mono uppercase tracking-wider transition ${
                                u.canRemoveVehicle !== false
                                  ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                                  : "bg-red-50 text-red-700 hover:bg-red-100 border border-red-200"
                              } disabled:opacity-85 disabled:cursor-default`}
                            >
                              {u.canRemoveVehicle !== false ? "ALLOWED" : "RESTRICTED"}
                            </button>
                          </td>

                          {/* Toggle control adjustment triggers */}
                          <td className="p-4 text-center">
                            {isSelf ? (
                              <span className="text-[10px] text-slate-400 italic">Self Account Lock</span>
                            ) : hasOwnerOverride ? (
                              <div className="flex justify-center items-center gap-2">
                                {/* Toggle Role */}
                                <button
                                  onClick={() => handleUpdateEmployeeRole(u, u.role === "OWNER" ? "EMPLOYEE" : "OWNER")}
                                  className="px-2.5 py-1 rounded bg-slate-900 text-white hover:bg-slate-800 transition text-[10px] font-bold"
                                >
                                  Make {u.role === "OWNER" ? "EMPLOYEE" : "OWNER"}
                                </button>
                                
                                {/* Remove employee */}
                                <button
                                  onClick={() => handleRemoveEmployee(u.uid, u.displayName)}
                                  className="px-2.5 py-1 rounded bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 hover:text-rose-800 transition text-[10px] font-bold"
                                  title="Expunge entry"
                                >
                                  Evict Staff
                                </button>
                              </div>
                            ) : (
                              <span className="text-[10px] text-slate-400 font-semibold flex justify-center items-center space-x-1">
                                <AlertCircle className="h-3.5 w-3.5 text-slate-400" />
                                <span>Owner Only</span>
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile responsive cards list - shown on small viewports */}
              <div className="block md:hidden p-4 space-y-4 bg-slate-50/50">
                {users.map((u) => {
                  const isSelf = u.uid === userProfile?.uid;
                  const hasOwnerOverride = userProfile?.role === "OWNER";
                  return (
                    <div key={u.uid} className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3.5">
                      {/* Name header & role badge */}
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <p className="font-bold text-slate-900 flex items-center gap-1.5 flex-wrap">
                            <span>{u.displayName}</span>
                            {isSelf && (
                              <span className="bg-slate-950 text-white rounded text-[8px] font-mono px-1 py-0.5 uppercase tracking-widest font-black">
                                You
                              </span>
                            )}
                          </p>
                          <p className="text-[10px] text-slate-500 font-medium leading-none mt-1">{u.email}</p>
                        </div>
                        <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-[8px] font-bold font-mono uppercase tracking-wider ${
                          u.role === "OWNER"
                            ? "bg-amber-100 text-amber-800 border border-amber-200"
                            : "bg-slate-100 text-slate-700 border border-slate-200"
                        }`}>
                          {u.role}
                        </span>
                      </div>

                      {/* Permissions matrix grid */}
                      <div className="border border-slate-100/80 rounded-lg p-2.5 bg-slate-50/50 grid grid-cols-2 gap-2.5 text-left">
                        {/* Finance access view */}
                        <div className="flex flex-col gap-1">
                          <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Financial view</span>
                          <button
                            disabled={isSelf || !hasOwnerOverride}
                            onClick={() => handleTogglePermission(u, "allowFinancialView")}
                            className={`w-full py-1 text-[9px] font-bold font-mono rounded-md border text-center transition ${
                              u.allowFinancialView !== false
                                ? "bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100"
                                : "bg-red-50 text-red-700 border-red-100 hover:bg-red-100"
                            } disabled:opacity-85 disabled:cursor-default`}
                          >
                            {u.allowFinancialView !== false ? "ALLOWED" : "RESTRICTED"}
                          </button>
                        </div>

                        {/* Add vehicle permission */}
                        <div className="flex flex-col gap-1">
                          <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Add Vehicles</span>
                          <button
                            disabled={isSelf || !hasOwnerOverride}
                            onClick={() => handleTogglePermission(u, "canAddVehicle")}
                            className={`w-full py-1 text-[9px] font-bold font-mono rounded-md border text-center transition ${
                              u.canAddVehicle !== false
                                ? "bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100"
                                : "bg-red-50 text-red-700 border-red-100 hover:bg-red-100"
                            } disabled:opacity-85 disabled:cursor-default`}
                          >
                            {u.canAddVehicle !== false ? "ALLOWED" : "RESTRICTED"}
                          </button>
                        </div>

                        {/* Edit vehicle details */}
                        <div className="flex flex-col gap-1">
                          <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Edit Vehicles</span>
                          <button
                            disabled={isSelf || !hasOwnerOverride}
                            onClick={() => handleTogglePermission(u, "canEditVehicle")}
                            className={`w-full py-1 text-[9px] font-bold font-mono rounded-md border text-center transition ${
                              u.canEditVehicle !== false
                                ? "bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100"
                                : "bg-red-50 text-red-700 border-red-100 hover:bg-red-100"
                            } disabled:opacity-85 disabled:cursor-default`}
                          >
                            {u.canEditVehicle !== false ? "ALLOWED" : "RESTRICTED"}
                          </button>
                        </div>

                        {/* Remove vehicle permission */}
                        <div className="flex flex-col gap-1">
                          <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Remove Vehicles</span>
                          <button
                            disabled={isSelf || !hasOwnerOverride}
                            onClick={() => handleTogglePermission(u, "canRemoveVehicle")}
                            className={`w-full py-1 text-[9px] font-bold font-mono rounded-md border text-center transition ${
                              u.canRemoveVehicle !== false
                                ? "bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100"
                                : "bg-red-50 text-red-700 border-red-100 hover:bg-red-100"
                            } disabled:opacity-85 disabled:cursor-default`}
                          >
                            {u.canRemoveVehicle !== false ? "ALLOWED" : "RESTRICTED"}
                          </button>
                        </div>
                      </div>

                      {/* Manage action hooks */}
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-end">
                        {isSelf ? (
                          <span className="text-[10px] text-slate-400 italic font-medium">Self Account Lock</span>
                        ) : hasOwnerOverride ? (
                          <div className="flex items-center gap-2 w-full">
                            <button
                              onClick={() => handleUpdateEmployeeRole(u, u.role === "OWNER" ? "EMPLOYEE" : "OWNER")}
                              className="flex-1 py-1.5 px-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white transition text-[10px] font-bold text-center"
                            >
                              Make {u.role === "OWNER" ? "Employee" : "Owner"}
                            </button>
                            <button
                              onClick={() => handleRemoveEmployee(u.uid, u.displayName)}
                              className="py-1.5 px-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 transition text-[10px] font-bold flex items-center gap-1 justify-center"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Evict</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            <span>Owner Only</span>
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* ==========================================
          MODAL: ADD/EDIT ACQUISITION CAR STOCK
          ========================================== */}
      {showAddVehicleModal && (
        <div className="fixed inset-0 z-55 flex items-start justify-center p-2 sm:p-6 bg-slate-900/40 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8 max-w-2xl w-full shadow-2xl relative my-auto">
            <button
              onClick={() => {
                setShowAddVehicleModal(false);
                setEditingVehicle(null);
              }}
              className="absolute top-4 right-4 text-slate-455 text-slate-400 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="font-display text-xl font-bold tracking-tight text-slate-950">
              {editingVehicle ? "Update Vehicle Record" : "Acquire Stock Record"}
            </h2>
            <p className="text-xs text-slate-500 leading-normal mt-0.5">
              Acquisition files must specify exact VIN parameters and satisfy system validation rules.
            </p>

            <form onSubmit={(e) => handleSaveVehicle(e, !!editingVehicle)} className="mt-6 space-y-4 text-xs font-sans">
              
              {/* Primary Identity Section */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700">VIN Identification *</label>
                  <div className="mt-1 flex items-center gap-1.5">
                    <input
                      type="text"
                      name="vin"
                      required
                      maxLength={30}
                      value={vinInput}
                      onChange={(e) => setVinInput(e.target.value.toUpperCase())}
                      placeholder="17-Digit alpha numeric"
                      className="w-full rounded-lg border border-slate-200 p-2 font-mono text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleDecodeVIN}
                      disabled={decodingVin}
                      className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center justify-center font-bold text-[10px] cursor-pointer shrink-0 h-[32px] transition-colors disabled:opacity-50"
                      title="Auto-fill specs from VIN via NHTSA"
                    >
                      {decodingVin ? (
                        <div className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5 text-white" />
                      )}
                      <span className="ml-1 hidden sm:inline">Decode</span>
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-slate-700">Internal Stock # *</label>
                  <input
                    type="text"
                    name="stockNumber"
                    required
                    maxLength={50}
                    defaultValue={editingVehicle?.stockNumber || `A26${Math.floor(10 + Math.random() * 90)}`}
                    placeholder="e.g. A2601"
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 font-mono text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-705 text-slate-705 text-slate-700">Year *</label>
                  <input
                    type="number"
                    name="year"
                    required
                    min={1900}
                    max={2100}
                    value={yearInput}
                    onChange={(e) => setYearInput(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              {/* VIN Decoder Feedback Banner */}
              {(vinSuccessMsg || vinError || decodingVin) && (
                <div className="text-[11px] font-sans transition-all">
                  {decodingVin && (
                    <div className="w-full bg-slate-50 border border-slate-200 text-slate-600 flex items-center gap-2 p-2 rounded-lg">
                      <div className="h-3.5 w-3.5 border-2 border-slate-600 border-t-transparent rounded-full animate-spin shrink-0" />
                      <span>Querying NHTSA Global Registry... auto-importing specifications.</span>
                    </div>
                  )}
                  {vinSuccessMsg && (
                    <div className="w-full bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2 p-2 rounded-lg font-medium animate-pulse">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>{vinSuccessMsg}</span>
                    </div>
                  )}
                  {vinError && (
                    <div className="w-full bg-amber-50 border border-amber-200 text-amber-800 flex items-center gap-2 p-2 rounded-lg">
                      <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
                      <span>{vinError}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Make Model Trim */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700">Make *</label>
                  <input
                    type="text"
                    name="make"
                    required
                    value={makeInput}
                    onChange={(e) => setMakeInput(e.target.value)}
                    placeholder="Mercedes-Benz, Toyota, etc."
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700">Model *</label>
                  <input
                    type="text"
                    name="model"
                    required
                    value={modelInput}
                    onChange={(e) => setModelInput(e.target.value)}
                    placeholder="C-Class, Camry, Model Y, etc."
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700">Trim Specification *</label>
                  <input
                    type="text"
                    name="trim"
                    required
                    value={trimInput}
                    onChange={(e) => setTrimInput(e.target.value)}
                    placeholder="e.g. GT Premium / C 300 4MATIC"
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              {/* Drivetrain Mechanical Parameters */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block font-bold text-slate-700">Mileage (KM) *</label>
                  <input
                    type="number"
                    name="mileage"
                    required
                    defaultValue={editingVehicle?.mileage || 0}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none focus:ring-offset-0 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700">Transmission *</label>
                  <select
                    name="transmission"
                    required
                    value={transmissionInput}
                    onChange={(e) => setTransmissionInput(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs bg-white"
                  >
                    <option value="6-Speed Manual">6-Speed Manual</option>
                    <option value="8-Speed Shiftable Automatic">8-Spd Auto</option>
                    <option value="9-Speed Automatic">9-Spd Auto</option>
                    <option value="Single-Speed Automatic">Single-Speed</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700">Fuel Type *</label>
                  <select
                    name="fuelType"
                    required
                    value={fuelTypeInput}
                    onChange={(e) => setFuelTypeInput(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs bg-white"
                  >
                    <option value="Regular">Regular</option>
                    <option value="Premium Unleaded">Premium</option>
                    <option value="Electric">Electric</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700">Drivetrain *</label>
                  <input
                    type="text"
                    name="drivetrain"
                    required
                    value={drivetrainInput}
                    onChange={(e) => setDrivetrainInput(e.target.value)}
                    placeholder="e.g. FWD / RWD"
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              {/* Colors & Engine */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-700">Exterior Paint Color *</label>
                  <input
                    type="text"
                    name="exteriorColor"
                    required
                    defaultValue={editingVehicle?.exteriorColor || ""}
                    placeholder="Pearl White"
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700">Interior Color / Fabric *</label>
                  <input
                    type="text"
                    name="interiorColor"
                    required
                    defaultValue={editingVehicle?.interiorColor || ""}
                    placeholder="Ebony Performance Leather"
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700">Engine Block type *</label>
                  <input
                    type="text"
                    name="engine"
                    required
                    value={engineInput}
                    onChange={(e) => setEngineInput(e.target.value)}
                    placeholder="e.g. 5.0L Coyote V8"
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              {/* Purchasing Information */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200/50">
                <div>
                  <label className="block font-bold text-indigo-950">Closing Wholesale Buy Price *</label>
                  <input
                    type="number"
                    name="purchasePrice"
                    required
                    min={0}
                    value={purchasePriceInput}
                    onChange={(e) => setPurchasePriceInput(e.target.value)}
                    placeholder="Wholesale"
                    className="mt-1 w-full rounded-lg border border-slate-250 border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-905 focus:ring-slate-900 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700">Purchase date *</label>
                  <input
                    type="date"
                    name="purchaseDate"
                    required
                    defaultValue={editingVehicle?.purchaseDate || new Date().toISOString().split("T")[0]}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700">Source Channel *</label>
                  <input
                    type="text"
                    name="source"
                    required
                    placeholder="e.g. Adesa Montreal"
                    defaultValue={editingVehicle?.source || ""}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700">Inventory Status *</label>
                  <select
                    name="status"
                    required
                    defaultValue={editingVehicle?.status || "Available For Sale"}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs bg-white"
                  >
                    <option value="In Stock">In Stock</option>
                    <option value="Repairing">Repairing</option>
                    <option value="Ready For Sale">Ready For Sale</option>
                    <option value="Available For Sale">Available For Sale</option>
                    <option value="Reserved">Reserved</option>
                    <option value="Sold">Sold</option>
                    <option value="Hidden">Hidden</option>
                  </select>
                </div>
              </div>

              {/* Custom Vehicle Pricing, Fees & Taxes segment */}
              <div className="p-5 bg-gradient-to-br from-indigo-50/70 to-slate-50 border border-indigo-100 rounded-2xl space-y-4">
                <div className="flex items-center gap-2 border-b border-indigo-100/50 pb-2">
                  <Coins className="h-4.5 w-4.5 text-indigo-600" />
                  <h3 className="font-display font-bold text-indigo-950 text-sm">Target Retail Pricing, Fees & Taxes Choice</h3>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700">Custom Listing/Retail Price (Excl. Tax)</label>
                    <input
                      type="number"
                      name="retailPrice"
                      min={0}
                      value={retailPriceInput}
                      onChange={(e) => setRetailPriceInput(e.target.value)}
                      placeholder="Leave blank for automatic buy + $3,995"
                      className="mt-1 w-full rounded-lg border border-indigo-200 p-2 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none font-mono"
                    />
                    <p className="text-[10px] text-slate-400 mt-0.5">Overrides standard pricing formula</p>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700">Tax Choice (5% - 20%) *</label>
                    <select
                      name="taxRateChoice"
                      value={taxRateChoiceInput}
                      onChange={(e) => setTaxRateChoiceInput(Number(e.target.value))}
                      className="mt-1 w-full rounded-lg border border-indigo-200 p-2 text-xs bg-white text-slate-800 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    >
                      {Array.from({ length: 16 }, (_, i) => i + 5).map((percent) => (
                        <option key={percent} value={percent}>{percent}% tax rate</option>
                      ))}
                    </select>
                    <p className="text-[10px] text-slate-400 mt-0.5">Enforces customized rate on sale invoice</p>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700">Auction / Broker Fee ($)</label>
                    <input
                      type="number"
                      name="auctionFee"
                      min={0}
                      value={auctionFeeInput}
                      onChange={(e) => setAuctionFeeInput(e.target.value)}
                      placeholder="e.g. 350"
                      className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-200/50 pt-3">
                  <div>
                    <label className="block font-bold text-slate-700">Transport / Freight Cost ($)</label>
                    <input
                      type="number"
                      name="transportFee"
                      min={0}
                      value={transportFeeInput}
                      onChange={(e) => setTransportFeeInput(e.target.value)}
                      placeholder="e.g. 150"
                      className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none font-mono"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700">Handling & Prep Fee ($)</label>
                    <input
                      type="number"
                      name="handlingFee"
                      min={0}
                      value={handlingFeeInput}
                      onChange={(e) => setHandlingFeeInput(e.target.value)}
                      placeholder="e.g. 95"
                      className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none font-mono"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700">Gas or EV Charging Cost ($)</label>
                    <input
                      type="number"
                      name="gasOrEvChargeFee"
                      min={0}
                      value={gasOrEvChargeFeeInput}
                      onChange={(e) => setGasOrEvChargeFeeInput(e.target.value)}
                      placeholder="e.g. 45"
                      className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none font-mono"
                    />
                    <p className="text-[10px] text-slate-400 mt-0.5">Refueling or charge fee basis</p>
                  </div>
                </div>

                {/* Sub-totaling live calculation preview card */}
                <div className="bg-white/85 rounded-xl p-3.5 border border-indigo-100/50 flex flex-col gap-2 font-mono text-[11px] leading-relaxed select-none">
                  <p className="font-sans font-bold text-indigo-950 uppercase text-[9px] tracking-wider mb-1">Live Pricing Breakdown</p>
                  <div className="flex justify-between border-b border-dashed border-slate-100 pb-1">
                    <span>Base Wholesale Cost:</span>
                    <span className="font-bold">{formatCurrency(parseFloat(purchasePriceInput) || 0)}</span>
                  </div>
                  <div className="flex justify-between border-b border-dashed border-slate-100 pb-1">
                    <span>Additional Fees (Auction + Transport + Handling + Gas/EV Charge):</span>
                    <span className="text-slate-600">
                      +{formatCurrency(
                        (parseFloat(auctionFeeInput) || 0) +
                        (parseFloat(transportFeeInput) || 0) +
                        (parseFloat(handlingFeeInput) || 0) +
                        (parseFloat(gasOrEvChargeFeeInput) || 0)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-solid border-slate-200 pb-1 font-bold text-slate-800">
                    <span>Total Acquisition Cost Basis:</span>
                    <span>
                      {formatCurrency(
                        (parseFloat(purchasePriceInput) || 0) +
                        (parseFloat(auctionFeeInput) || 0) +
                        (parseFloat(transportFeeInput) || 0) +
                        (parseFloat(handlingFeeInput) || 0) +
                        (parseFloat(gasOrEvChargeFeeInput) || 0)
                      )}
                    </span>
                  </div>
                  
                  {/* Listing details */}
                  {(() => {
                    const wholesaleNum = parseFloat(purchasePriceInput) || 0;
                    const defaultRetail = wholesaleNum + 3995;
                    const currentRetail = parseFloat(retailPriceInput) || 0;
                    const finalRetail = currentRetail > 0 ? currentRetail : defaultRetail;
                    const taxChoice = taxRateChoiceInput;
                    const calculatedTax = finalRetail * (taxChoice / 100);
                    const grandTotalWithTax = finalRetail + calculatedTax;
                    return (
                      <>
                        <div className="flex justify-between pt-1 border-b border-dashed border-slate-100 pb-1 font-bold text-indigo-900">
                          <span>Listing / Retail Price:</span>
                          <span>{formatCurrency(finalRetail)} {currentRetail > 0 ? "(Custom Override)" : "(Default Markup +$3,995)"}</span>
                        </div>
                        <div className="flex justify-between border-b border-dashed border-slate-100 pb-1 text-slate-600">
                          <span>Chosen Tax ({taxChoice}%):</span>
                          <span>+{formatCurrency(calculatedTax)}</span>
                        </div>
                        <div className="flex justify-between font-bold text-indigo-950 text-xs">
                          <span>Total Out-The-Door Estimate:</span>
                          <span>{formatCurrency(grandTotalWithTax)}</span>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Main vehicle Image and image2 URLs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700">Main Splash Image URL</label>
                  <input
                    type="url"
                    name="mainImage"
                    defaultValue={editingVehicle?.mainImage || ""}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700">Secondary Slide Image URL</label>
                  <input
                    type="url"
                    name="image2"
                    defaultValue={editingVehicle?.images?.[1] || ""}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              {/* Text Description fields */}
              <div>
                <label className="block font-bold text-slate-707 text-slate-700">Public sales Blurb Description</label>
                <textarea
                  name="publicDescription"
                  rows={2}
                  defaultValue={editingVehicle?.publicDescription || ""}
                  placeholder="Exquisite Mercedes C 300 in pristine condition. Adorned with luxury cranberry red interior..."
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2.5 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
                />
              </div>

              <div className="mt-6 flex flex-col sm:flex-row sm:justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddVehicleModal(false);
                    setEditingVehicle(null);
                  }}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-slate-500 font-bold hover:bg-slate-50"
                >
                  Go Back
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white font-bold hover:bg-slate-800 transition"
                >
                  Save Stock Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          MODAL: RECORD SALE & DISCHARGE ORDER
          ========================================== */}
      {showRecordSaleModal && (
        <div className="fixed inset-0 z-55 flex items-start justify-center p-2 sm:p-6 bg-slate-900/40 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8 max-w-xl w-full shadow-2xl relative my-auto">
            <button
              onClick={() => setShowRecordSaleModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="font-display text-xl font-bold tracking-tight text-slate-950">Record Dealership Close Sale</h2>
            <p className="text-xs text-slate-500 mt-0.5 leading-normal">
              Record closing transactions to ledger files, generate custom HST invoices, and mark the associated car status to Sold.
            </p>

            <form onSubmit={handleRecordSale} className="mt-6 space-y-4 text-xs font-sans">
              {/* Select vehicle */}
              <div>
                <label className="block font-bold text-slate-700">Choose Salable Vehicle Record *</label>
                <select
                  name="vehicleId"
                  required
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2.5 text-xs bg-white focus:ring-1 focus:ring-slate-900 focus:outline-none"
                >
                  <option value="">-- Choose Car --</option>
                  {salableVehicles.map((v) => {
                    const retailValue = v.retailPrice && v.retailPrice > 0 ? v.retailPrice : (v.purchasePrice + 3995);
                    return (
                      <option key={v.id} value={v.id}>
                        STOCK: {v.stockNumber} • {v.year} {v.make} {v.model} ({formatCurrency(retailValue)} Retail)
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Purchaser Details */}
              <div className="space-y-3 p-4 bg-slate-50 rounded-xl border border-slate-200/50">
                <p className="font-bold text-slate-705 text-slate-700 uppercase tracking-wider text-[10px]">Purchaser Information</p>
                
                <div>
                  <label className="block font-bold text-slate-700">Customer Full Name *</label>
                  <input
                    type="text"
                    name="customerName"
                    required
                    placeholder="Sir Lancelot Du Lac"
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700">Phone Number *</label>
                    <input
                      type="tel"
                      name="customerPhone"
                      required
                      placeholder="506-453-4660"
                      className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700">Email Address *</label>
                    <input
                      type="email"
                      name="customerEmail"
                      required
                      placeholder="lancelot@camelot.com"
                      className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700">Billing Street Address *</label>
                  <input
                    type="text"
                    name="customerAddress"
                    required
                    placeholder="12 Round Table Court, Fredericton, NB"
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              {/* Closing Financial Parameters */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-indigo-950">Closing Sold Price *</label>
                  <input
                    type="number"
                    name="sellingPrice"
                    required
                    min={0}
                    placeholder="Final Contract CAD"
                    className="mt-1 w-full rounded-lg border border-indigo-200 p-2 text-xs focus:ring-1 focus:ring-indigo-650 focus:ring-indigo-600 focus:outline-none font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-705 text-slate-700">Transaction Date *</label>
                  <input
                    type="date"
                    name="saleDate"
                    required
                    defaultValue={new Date().toISOString().split("T")[0]}
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700">Payment method *</label>
                  <select
                    name="paymentMethod"
                    required
                    className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs bg-white"
                  >
                    <option value="Financing">Financing</option>
                    <option value="Bank Draft">Bank Draft</option>
                    <option value="Certified Cheque">Certified Cheque</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRecordSaleModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-slate-500 font-bold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-605 bg-indigo-600 text-white font-bold hover:bg-indigo-505 hover:bg-indigo-500"
                >
                  Finalize Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          MODAL: REGISTER / ADD EMPLOYEE
          ========================================== */}
      {showAddEmployeeModal && (
        <div className="fixed inset-0 z-55 flex items-start justify-center p-2 sm:p-6 bg-slate-900/40 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8 max-w-md w-full shadow-2xl relative my-auto animate-fade-in">
            <button
              onClick={() => setShowAddEmployeeModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="font-display text-xl font-bold tracking-tight text-slate-950">Add Showroom Employee</h2>
            <p className="text-xs text-slate-500 mt-0.5 leading-normal">
              Register a professional profile inside the Aurora database. You can customize active workspace authorizations below.
            </p>

            <form onSubmit={handleAddEmployeeSubmit} className="mt-6 space-y-4 text-xs font-sans">
              <div>
                <label className="block font-bold text-slate-700">Employee Full Name *</label>
                <input
                  type="text"
                  name="displayName"
                  required
                  placeholder="E.g. David Tennant"
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="E.g. david@auroragroup.com"
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700">Assigned Role</label>
                <select
                  name="role"
                  defaultValue="EMPLOYEE"
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-xs bg-white font-medium"
                >
                  <option value="EMPLOYEE">Showroom Employee</option>
                  <option value="OWNER">Showroom Owner (General bypass)</option>
                </select>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/50 space-y-3">
                <p className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">Granular Workspace Permissions</p>
                
                <label className="flex items-start space-x-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    name="allowFinancialView"
                    value="true"
                    defaultChecked
                    className="rounded text-indigo-600 focus:ring-slate-900 h-4 w-4 mt-0.5"
                  />
                  <div>
                    <p className="font-bold text-slate-905 text-slate-900">Allow Finance & ledger view</p>
                    <p className="text-[10px] text-slate-500">Allow viewing dealer vehicle costs, expenses, and transaction logs.</p>
                  </div>
                </label>

                <label className="flex items-start space-x-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    name="canAddVehicle"
                    value="true"
                    defaultChecked
                    className="rounded text-indigo-600 focus:ring-slate-900 h-4 w-4 mt-0.5"
                  />
                  <div>
                    <p className="font-bold text-slate-905 text-slate-900">Allow acquiring car stock</p>
                    <p className="text-[10px] text-slate-500">Permit executing "Acquire / New Vehicle" commands.</p>
                  </div>
                </label>

                <label className="flex items-start space-x-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    name="canEditVehicle"
                    value="true"
                    defaultChecked
                    className="rounded text-indigo-600 focus:ring-slate-900 h-4 w-4 mt-0.5"
                  />
                  <div>
                    <p className="font-bold text-slate-905 text-slate-900">Allow modifying vehicle details</p>
                    <p className="text-[10px] text-slate-500">Enable editing mechanical specifications, status, and prices.</p>
                  </div>
                </label>

                <label className="flex items-start space-x-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    name="canRemoveVehicle"
                    value="true"
                    defaultChecked
                    className="rounded text-indigo-600 focus:ring-slate-900 h-4 w-4 mt-0.5"
                  />
                  <div>
                    <p className="font-bold text-slate-905 text-slate-900">Allow deleting vehicle stock</p>
                    <p className="text-[10px] text-slate-500">Permit purging or writing off vehicle records from inventory.</p>
                  </div>
                </label>
              </div>

              <div className="mt-6 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddEmployeeModal(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-slate-500 font-bold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-bold hover:bg-indigo-700"
                >
                  Save Employee Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
