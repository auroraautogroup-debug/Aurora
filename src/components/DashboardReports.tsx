import React, { useState, useMemo } from "react";
import {
  TrendingUp,
  DollarSign,
  Car,
  Receipt,
  Wrench,
  Calendar,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  Download,
  Printer,
  ChevronRight,
  Search,
  PieChart as PieIcon,
  BarChart as BarIcon,
  LineChart as LineIcon,
  RefreshCw,
  AlertCircle,
  FileText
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
  Line,
  AreaChart,
  Area
} from "recharts";
import { Vehicle, VehicleExpense, VehicleSale, ExpenseType } from "../types";
import {
  exportConsolidatedFinancialPDF,
  exportSalesLedgerPDF,
  exportExpenseAuditPDF
} from "../utils/pdfGenerator";

interface DashboardReportsProps {
  sales: VehicleSale[];
  expenses: VehicleExpense[];
  vehicles: Vehicle[];
}

export default function DashboardReports({ sales, expenses, vehicles }: DashboardReportsProps) {
  // Filters State
  const [selectedYear, setSelectedYear] = useState<string>("All");
  const [minPrice, setMinPrice] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeReportTab, setActiveReportTab] = useState<"overview" | "sales" | "profit" | "expenses">("overview");
  const [exportDropdownOpen, setExportDropdownOpen] = useState(false);

  const handleExportFinancialSummary = () => {
    exportConsolidatedFinancialPDF({
      sales: filteredSales,
      expenses: filteredExpenses,
      selectedYear,
      metrics,
      monthlyChartData,
      expensesCategoryData
    });
    setExportDropdownOpen(false);
  };

  const handleExportSalesLedger = () => {
    exportSalesLedgerPDF({
      sales: filteredSales,
      selectedYear,
      metrics
    });
    setExportDropdownOpen(false);
  };

  const handleExportExpenseAudit = () => {
    exportExpenseAuditPDF({
      expenses: filteredExpenses,
      selectedYear,
      metrics,
      vehicles
    });
    setExportDropdownOpen(false);
  };

  // Format Helper
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-CA", {
      style: "currency",
      currency: "CAD",
      maximumFractionDigits: 0
    }).format(val);
  };

  const years = useMemo(() => {
    const list = new Set<string>();
    sales.forEach((s) => {
      if (s.saleDate) {
        const yr = new Date(s.saleDate).getFullYear().toString();
        if (yr && yr !== "NaN") list.add(yr);
      }
    });
    expenses.forEach((e) => {
      if (e.date) {
        const yr = new Date(e.date).getFullYear().toString();
        if (yr && yr !== "NaN") list.add(yr);
      }
    });
    return Array.from(list).sort((a,b) => b.localeCompare(a));
  }, [sales, expenses]);

  // Filtering Logic
  const filteredSales = useMemo(() => {
    return sales.filter((s) => {
      const date = new Date(s.saleDate);
      const yr = date.getFullYear().toString();
      const matchesYear = selectedYear === "All" || yr === selectedYear;
      const matchesPrice = s.sellingPrice >= minPrice;
      const matchesQuery = searchQuery === "" || 
        s.customerName.toLowerCase().includes(searchQuery.toLowerCase()) || 
        s.vehicleName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesYear && matchesPrice && matchesQuery;
    });
  }, [sales, selectedYear, minPrice, searchQuery]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      const date = new Date(e.date);
      const yr = date.getFullYear().toString();
      const matchesYear = selectedYear === "All" || yr === selectedYear;
      const matchesQuery = searchQuery === "" || 
        e.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
        e.type.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesYear && matchesQuery;
    });
  }, [expenses, selectedYear, searchQuery]);

  // Calculations for Filtered Dataset
  const metrics = useMemo(() => {
    const totalSales = filteredSales.reduce((sum, s) => sum + s.sellingPrice, 0);
    const totalProfit = filteredSales.reduce((sum, s) => sum + s.profit, 0);
    const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
    const profitMargin = totalSales > 0 ? (totalProfit / totalSales) * 100 : 0;
    const avgSalePrice = filteredSales.length > 0 ? totalSales / filteredSales.length : 0;

    return {
      totalSales,
      totalProfit,
      totalExpenses,
      profitMargin,
      avgSalePrice,
      salesCount: filteredSales.length,
      expensesCount: filteredExpenses.length
    };
  }, [filteredSales, filteredExpenses]);

  // 1. CHART BUILDER: Monthly Performance (Sales vs Profit vs Expenses)
  const monthlyChartData = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const currentYear = selectedYear === "All" ? new Date().getFullYear().toString() : selectedYear;
    
    const monthlyMap = months.map((monthName, index) => ({
      month: monthName,
      monthIndex: index,
      sales: 0,
      profit: 0,
      expenses: 0
    }));

    // Populate Sales
    sales.forEach((s) => {
      const date = new Date(s.saleDate);
      const yr = date.getFullYear().toString();
      if (selectedYear === "All" || yr === selectedYear) {
        const monthIdx = date.getMonth();
        if (monthIdx >= 0 && monthIdx < 12) {
          monthlyMap[monthIdx].sales += s.sellingPrice;
          monthlyMap[monthIdx].profit += s.profit;
        }
      }
    });

    // Populate Expenses
    expenses.forEach((e) => {
      const date = new Date(e.date);
      const yr = date.getFullYear().toString();
      if (selectedYear === "All" || yr === selectedYear) {
        const monthIdx = date.getMonth();
        if (monthIdx >= 0 && monthIdx < 12) {
          monthlyMap[monthIdx].expenses += e.amount;
        }
      }
    });

    return monthlyMap;
  }, [sales, expenses, selectedYear]);

  // 2. CHART BUILDER: Expense Category Breakdowns
  const expensesCategoryData = useMemo(() => {
    const categoriesMap: Record<ExpenseType, number> = {
      transportation: 0,
      repair: 0,
      parts: 0,
      inspection: 0,
      detailing: 0,
      registration: 0,
      other: 0
    };

    filteredExpenses.forEach((e) => {
      if (categoriesMap[e.type] !== undefined) {
        categoriesMap[e.type] += e.amount;
      } else {
        categoriesMap.other += e.amount;
      }
    });

    return Object.entries(categoriesMap)
      .map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value
      }))
      .filter((item) => item.value > 0);
  }, [filteredExpenses]);

  // 3. CHART BUILDER: Sales Payment Method distribution share
  const paymentMethodData = useMemo(() => {
    const methods: Record<string, number> = {};
    filteredSales.forEach((s) => {
      const pm = s.paymentMethod || "Cash/Bank Transfer";
      methods[pm] = (methods[pm] || 0) + 1;
    });

    return Object.entries(methods).map(([name, value]) => ({
      name,
      value
    }));
  }, [filteredSales]);

  // 4. TOP VEHICLES & EXPENSES AUDIT METRICS
  const vehiclesWithHighestExpenses = useMemo(() => {
    const vehicleMap: Record<string, { name: string; stock: string; amount: number; count: number }> = {};
    
    expenses.forEach((e) => {
      const v = vehicles.find((car) => car.id === e.vehicleId);
      if (v) {
        const key = v.id;
        if (!vehicleMap[key]) {
          vehicleMap[key] = {
            name: `${v.year} ${v.make} ${v.model}`,
            stock: v.stockNumber,
            amount: 0,
            count: 0
          };
        }
        vehicleMap[key].amount += e.amount;
        vehicleMap[key].count += 1;
      }
    });

    return Object.values(vehicleMap)
      .sort((a,b) => b.amount - a.amount)
      .slice(0, 5);
  }, [expenses, vehicles]);

  // Colors Config
  const THEME_COLORS = ["#0f172a", "#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#64748b", "#ec4899"];

  const triggerSystemPrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-fade-in print:bg-white print:p-0 print:border-none" id="dashboard-reports-root">
      
      {/* Dynamic Style Block Injector to Ensure Clean Print Formatting */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          #dashboard-reports-root {
            background-color: white !important;
            color: black !important;
          }
          .print-hidden-element {
            display: none !important;
          }
          .recharts-responsive-container {
            width: 100% !important;
            height: 350px !important;
          }
        }
      `}} />

      {/* Header section */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex justify-between items-center flex-wrap gap-4 print-hidden-element">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Layers className="text-indigo-650 h-5 w-5 text-indigo-600" />
            <span>Showroom Dashboard Reports & Visualizers</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Monitor real-time revenue cycles, monthly profit curve, and micro-expense conditioning audits.
          </p>
        </div>

        <div className="flex items-center gap-3 relative">
          {/* Export PDFs dropdown */}
          <div className="relative">
            <button
              onClick={() => setExportDropdownOpen(!exportDropdownOpen)}
              className="inline-flex items-center space-x-1.5 bg-indigo-600 text-white rounded-xl py-2 px-4 text-xs font-bold transition hover:bg-indigo-700 shadow-sm cursor-pointer"
              id="pdf-export-dropdown-toggle"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export PDF Reports</span>
              <ChevronRight className={`h-3 w-3 transform transition-transform ${exportDropdownOpen ? "rotate-90" : "rotate-0"}`} />
            </button>

            {exportDropdownOpen && (
              <>
                {/* Backdrop handler to close dropdown */}
                <div 
                  className="fixed inset-0 z-10 cursor-default" 
                  onClick={() => setExportDropdownOpen(false)}
                />
                
                <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-xl shadow-lg py-2 z-20 animate-fade-in origin-top-right">
                  <div className="px-3.5 py-2 border-b border-slate-100">
                    <p className="text-[10px] font-mono font-black uppercase text-slate-400">Available PDF Downloads</p>
                  </div>
                  
                  <button
                    onClick={handleExportFinancialSummary}
                    className="w-full text-left px-4 py-2.5 text-xs hover:bg-slate-50 flex items-center gap-2.5 transition cursor-pointer"
                  >
                    <FileText className="h-4 w-4 text-indigo-500" />
                    <div>
                      <p className="font-bold text-slate-800">Financial Summary Report</p>
                      <p className="text-[10px] text-slate-400 font-medium">Consolidated sales vs expenses matrix</p>
                    </div>
                  </button>
                  
                  <button
                    onClick={handleExportSalesLedger}
                    className="w-full text-left px-4 py-2.5 text-xs hover:bg-slate-50 flex items-center gap-2.5 transition cursor-pointer"
                  >
                    <Receipt className="h-4 w-4 text-emerald-500" />
                    <div>
                      <p className="font-bold text-slate-800">Vehicle Sales Report</p>
                      <p className="text-[10px] text-slate-400 font-medium">Filtered chronological cars sold data</p>
                    </div>
                  </button>

                  <button
                    onClick={handleExportExpenseAudit}
                    className="w-full text-left px-4 py-2.5 text-xs hover:bg-slate-50 flex items-center gap-2.5 transition cursor-pointer"
                  >
                    <Wrench className="h-4 w-4 text-rose-500" />
                    <div>
                      <p className="font-bold text-slate-800">Reconditioning Audit Log</p>
                      <p className="text-[10px] text-slate-400 font-medium font-sans">Expenses, parts, and repairs log</p>
                    </div>
                  </button>
                </div>
              </>
            )}
          </div>

          <button
            onClick={triggerSystemPrint}
            className="inline-flex items-center space-x-1.5 bg-slate-900 text-white rounded-xl py-2 px-4 text-xs font-bold transition hover:bg-slate-800 cursor-pointer"
            id="print-paperwork-button"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Generate Report Paperwork</span>
          </button>
        </div>
      </div>

      {/* Interactive Controls Panel (Filters) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4 print-hidden-element">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          {/* Year select filter */}
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4 text-slate-400" />
            <span className="font-semibold text-slate-600">Fiscal Year:</span>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800 font-bold focus:outline-none focus:border-indigo-500"
            >
              <option value="All">All Fiscal Years</option>
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          {/* Pricing threshold filter */}
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <span className="font-semibold text-slate-600">Min Car Value:</span>
            <input
              type="number"
              value={minPrice || ""}
              onChange={(e) => setMinPrice(Math.max(0, parseInt(e.target.value) || 0))}
              placeholder="e.g. 10000"
              className="w-28 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 font-mono text-slate-800 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* String query filter */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by customer, vehicle make..."
              className="pl-8 pr-3.5 py-1 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 w-56"
            />
          </div>
        </div>

        <div className="text-[11px] font-mono font-bold bg-slate-100 rounded-lg py-1 px-2.5 text-slate-500">
          Showing: <span className="text-slate-900">{filteredSales.length} sales</span> & <span className="text-slate-900">{filteredExpenses.length} expenses</span>
        </div>
      </div>

      {/* Primary KPI Stats Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Total Sales KPI value */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex items-center justify-between">
          <div>
            <p className="font-mono text-[9px] font-bold text-slate-400 uppercase tracking-wider">Gross Sales Revenue</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1 font-mono">{formatCurrency(metrics.totalSales)}</p>
            <p className="text-[10px] text-slate-500 mt-1.5 font-semibold leading-none flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-emerald-500" />
              <span>Volume tracker: {metrics.salesCount} vehicle sales</span>
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-slate-50 flex items-center justify-center text-slate-650">
            <Receipt className="h-5 w-5 text-slate-600" />
          </div>
        </div>

        {/* Total monthly profits */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex items-center justify-between">
          <div>
            <p className="font-mono text-[9px] font-bold text-slate-400 uppercase tracking-wider">Net Showroom margins</p>
            <p className="text-2xl font-extrabold text-emerald-605 text-emerald-700 mt-1 font-mono">{formatCurrency(metrics.totalProfit)}</p>
            <p className="text-[10px] text-emerald-600 mt-1.5 font-bold leading-none flex items-center gap-1">
              <ArrowUpRight className="h-3.5 w-3.5" />
              <span>Avg Margin: {metrics.profitMargin.toFixed(1)}% per vehicle</span>
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 animate-pulse">
            <DollarSign className="h-5 w-5" />
          </div>
        </div>

        {/* Total repairs logged */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex items-center justify-between">
          <div>
            <p className="font-mono text-[9px] font-bold text-slate-400 uppercase tracking-wider">Recondition Repairs Cost</p>
            <p className="text-2xl font-extrabold text-amber-600 mt-1 font-mono">{formatCurrency(metrics.totalExpenses)}</p>
            <p className="text-[10px] text-slate-500 mt-1.5 font-semibold leading-none flex items-center gap-1">
              <Wrench className="h-3 w-3 text-amber-500" />
              <span>Logged spend: {metrics.expensesCount} tasks</span>
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
            <Wrench className="h-5 w-5" />
          </div>
        </div>

        {/* Leverage overview stats */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex items-center justify-between">
          <div>
            <p className="font-mono text-[9px] font-bold text-slate-400 uppercase tracking-wider">Average Sale Transaction</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1 font-mono">{formatCurrency(metrics.avgSalePrice)}</p>
            <p className="text-[10px] text-indigo-600 mt-1.5 font-semibold leading-none">
              Invoiced transaction threshold
            </p>
          </div>
          <div className="h-11 w-11 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
            <Car className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* Analytical Sub-Sections Tabs (for detailed drill-down, hidden in print) */}
      <div className="flex border-b border-slate-200 print-hidden-element">
        <button
          onClick={() => setActiveReportTab("overview")}
          className={`pb-3.5 px-4 font-display font-extrabold text-xs tracking-wider uppercase border-b-2 transition ${
            activeReportTab === "overview" 
              ? "border-indigo-600 text-indigo-600" 
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          Overview Dashboard
        </button>
        <button
          onClick={() => setActiveReportTab("sales")}
          className={`pb-3.5 px-4 font-display font-extrabold text-xs tracking-wider uppercase border-b-2 transition ${
            activeReportTab === "sales" 
              ? "border-indigo-600 text-indigo-600" 
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          Sales Analytics
        </button>
        <button
          onClick={() => setActiveReportTab("profit")}
          className={`pb-3.5 px-4 font-display font-extrabold text-xs tracking-wider uppercase border-b-2 transition ${
            activeReportTab === "profit" 
              ? "border-indigo-600 text-indigo-600" 
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          Monthly Margin & Profit Curves
        </button>
        <button
          onClick={() => setActiveReportTab("expenses")}
          className={`pb-3.5 px-4 font-display font-extrabold text-xs tracking-wider uppercase border-b-2 transition ${
            activeReportTab === "expenses" 
              ? "border-indigo-600 text-indigo-600" 
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          Expense Breakdown Audit
        </button>
      </div>

      {/* TAB CONTENT GRID */}
      <div className="grid grid-cols-1 gap-8">
        
        {/* ==========================================
            TAB: OVERVIEW CONSOLIDATED REPORT
            ========================================== */}
        {(activeReportTab === "overview" || window.matchMedia("print").matches) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Sales vs Monthly Net Profit Bar Chart */}
            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <h3 className="font-display font-bold text-slate-900 border-b border-slate-150 pb-3 flex justify-between items-center text-sm">
                <span>Showroom Sales & Profit Performance ({selectedYear === "All" ? "Current Year Overview" : selectedYear})</span>
                <span className="font-mono text-[10px] text-slate-400 font-bold">CAD DOLLARS</span>
              </h3>
              
              <div className="h-80 w-full mt-6">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} fontStyle="italic" />
                    <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(v) => `$${v/1000}k`} />
                    <Tooltip formatter={(value) => [`$${value}`, ""]} />
                    <Legend wrapperStyle={{ fontSize: 11, fontWeight: "bold" }} />
                    <Bar dataKey="sales" name="Gross Sales Revenue" fill="#475569" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="profit" name="Net Closed Profits" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expenses" name="Reconditioning Costs" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Expenses Category share + Mini Audit Stats */}
            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="font-display font-bold text-slate-900 border-b border-slate-100 pb-3 text-xs uppercase tracking-widest font-mono text-slate-400">
                  Reconditioning Spending Share Percentage
                </h3>

                <div className="h-56 w-full relative mt-4 flex items-center justify-center">
                  {expensesCategoryData.length === 0 ? (
                    <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-slate-400 italic">
                      No expenses registered inside selected filters.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={expensesCategoryData}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={80}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {expensesCategoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={THEME_COLORS[index % THEME_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => [`$${value}`, ""]} />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Categorization Legend */}
              <div className="pt-4 border-t border-slate-100 space-y-2 text-xs">
                {expensesCategoryData.map((e, idx) => (
                  <div key={e.name} className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: THEME_COLORS[idx % THEME_COLORS.length] }}></div>
                      <span className="font-medium text-slate-600">{e.name}</span>
                    </div>
                    <span className="font-mono font-bold text-slate-800">{formatCurrency(e.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==========================================
            TAB: SALES DETAILED ANALYTICS
            ========================================== */}
        {activeReportTab === "sales" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Sales performance line graph */}
            <div className="lg:col-span-12 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <h3 className="font-display font-bold text-slate-900 border-b border-slate-150 pb-3 flex justify-between items-center text-sm">
                <span>Month-over-Month Gross Sales Progression ({selectedYear})</span>
                <span className="text-xs text-slate-500 font-semibold italic">Line representation of transaction volume</span>
              </h3>
              
              <div className="h-80 w-full mt-6">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} fontStyle="italic" />
                    <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(v) => `$${v/1000}k`} />
                    <Tooltip formatter={(value) => [`$${value}`, ""]} />
                    <Legend wrapperStyle={{ fontSize: 11, fontWeight: "bold" }} />
                    <Area type="monotone" dataKey="sales" name="Cumulative Sales Revenue" stroke="#3b82f6" fillOpacity={1} fill="url(#colorSales)" strokeWidth={2.5} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Payment Method and top Sales table representation */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <h3 className="font-display font-bold text-slate-900 border-b border-slate-100 pb-3 text-xs uppercase tracking-widest font-mono text-slate-400 mb-4">
                Sales channel / Method breakdown
              </h3>
              
              <div className="h-44 w-full relative">
                {paymentMethodData.length === 0 ? (
                  <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-slate-400 italic">
                    No sales recorded.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={paymentMethodData}
                        cx="50%"
                        cy="50%"
                        innerRadius={15}
                        outerRadius={55}
                        paddingAngle={3}
                        dataKey="value"
                        label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                      >
                        {paymentMethodData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={THEME_COLORS[(index + 2) % THEME_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* List of top 5 highest value Sales */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <h3 className="font-display font-bold text-slate-900 border-b border-slate-150 pb-3 flex justify-between items-center text-sm">
                <span>Top Revenue Sales Ledger Entry</span>
                <span className="font-mono text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-black uppercase">MAX REVENUE</span>
              </h3>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-mono text-[10px] uppercase font-bold py-2">
                      <th className="py-2">Vehicle Release</th>
                      <th className="py-2">Client name</th>
                      <th className="py-2 text-right">Selling Price</th>
                      <th className="py-2 text-right">Net Profit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSales.slice(0, 5).sort((a,b) => b.sellingPrice - a.sellingPrice).map((s) => (
                      <tr key={s.id} className="border-b border-slate-50 hover:bg-slate-50 transition">
                        <td className="py-3 font-semibold text-slate-800">{s.vehicleName}</td>
                        <td className="py-3 text-slate-500 font-medium">{s.customerName}</td>
                        <td className="py-3 text-right font-mono text-slate-950 font-bold">{formatCurrency(s.sellingPrice)}</td>
                        <td className="py-3 text-right font-mono text-emerald-650 text-emerald-600 font-extrabold">{formatCurrency(s.profit)}</td>
                      </tr>
                    ))}
                    {filteredSales.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-slate-400 italic">No sales found matching current active filters.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==========================================
            TAB: MONTHLY PROFIT & MARGIN ANALYSIS
            ========================================== */}
        {activeReportTab === "profit" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Showroom Net Profit curve over months */}
            <div className="lg:col-span-12 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <h3 className="font-display font-bold text-slate-900 border-b border-slate-150 pb-3 flex justify-between items-center text-sm">
                <span>Showroom Monthly Profit Curve & Margin Ratio</span>
                <span className="font-mono text-[9px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-black uppercase">PROFIT TRACKER</span>
              </h3>
              
              <div className="h-80 w-full mt-6">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} fontStyle="italic" />
                    <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(v) => `$${v/1000}k`} />
                    <Tooltip formatter={(value) => [`$${value}`, ""]} />
                    <Legend wrapperStyle={{ fontSize: 11, fontWeight: "bold" }} />
                    <Area type="monotone" dataKey="profit" name="Net Closed Profits" stroke="#10b981" fillOpacity={1} fill="url(#colorProfit)" strokeWidth={2.5} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Smart insights blocks based on profit calculations */}
            <div className="lg:col-span-12 bg-slate-900 text-slate-100 rounded-2xl p-6 border border-slate-800 flex flex-wrap gap-8 items-center justify-between">
              <div className="space-y-1">
                <h4 className="font-display font-black text-white text-base">Showroom Net Insights Summary</h4>
                <p className="text-xs text-slate-400 leading-relaxed max-w-xl font-medium">
                  Financial logs reflect an estimated <span className="text-emerald-400 font-bold">{metrics.profitMargin.toFixed(1)}% margins ratio</span>. Reconditioning repairs represent <span className="text-rose-400 font-bold font-mono">{formatCurrency(metrics.totalExpenses)}</span> in dealership reconditioning costs during {selectedYear === "All" ? "all fiscal times" : `the fiscal period ${selectedYear}`}.
                </p>
              </div>

              <div className="flex gap-4">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-center w-36">
                  <p className="font-mono text-[9px] font-bold text-slate-500 uppercase">Gross Profit</p>
                  <p className="font-mono font-extrabold text-white text-lg mt-1">{formatCurrency(metrics.totalProfit)}</p>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-center w-36">
                  <p className="font-mono text-[9px] font-bold text-slate-500 uppercase">Recon Ratio</p>
                  <p className="font-mono font-extrabold text-amber-500 text-lg mt-1">
                    {metrics.totalProfit > 0 ? ((metrics.totalExpenses / metrics.totalProfit) * 100).toFixed(0) : 0}%
                  </p>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ==========================================
            TAB: EXPENSES CATEGORY DRILLDOWN
            ========================================== */}
        {activeReportTab === "expenses" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Expense breakdown by tasks category */}
            <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <h3 className="font-display font-semibold text-slate-900 border-b border-slate-100 pb-3 text-xs uppercase tracking-widest font-mono text-slate-400 mb-4">
                Repair Tasks Expense Volume
              </h3>

              <div className="h-64 w-full mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={expensesCategoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip formatter={(value) => [`$${value}`, ""]} />
                    <Bar dataKey="value" name="Amount spent" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top 5 cars with highest reconditioning repairs (The money pits) */}
            <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <h3 className="font-display font-bold text-slate-900 border-b border-slate-150 pb-3 flex justify-between items-center text-sm">
                <span>Top Showroom Capital Reconditioning Vehicles</span>
                <span className="font-mono text-[9px] bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded font-black uppercase">RECON TASKS</span>
              </h3>

              <div className="mt-4 space-y-4">
                {vehiclesWithHighestExpenses.map((v, i) => (
                  <div key={v.stock} className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-100 rounded-xl hover:bg-slate-100/50 transition">
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold font-mono text-xs text-indigo-650">
                        {v.stock}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800 text-xs">{v.name}</p>
                        <p className="text-[10px] text-slate-400 font-medium">Accumulated tasks: {v.count} repairs</p>
                      </div>
                    </div>
                    <span className="font-mono text-slate-950 font-bold text-sm">
                      {formatCurrency(v.amount)}
                    </span>
                  </div>
                ))}
                {vehiclesWithHighestExpenses.length === 0 && (
                  <p className="text-xs text-slate-400 italic text-center py-6">No reconditioning records reported.</p>
                )}
              </div>
            </div>

            {/* Complete Raw Audit Trails table */}
            <div className="lg:col-span-12 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <h3 className="font-display font-semibold text-slate-900 border-b border-slate-150 pb-3 text-sm">
                Reconditioning Audit Records Log ({filteredExpenses.length} files found)
              </h3>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-mono text-[10px] uppercase font-bold py-2">
                      <th className="py-2">Date registered</th>
                      <th className="py-2">Expense category</th>
                      <th className="py-2">Repairs description metadata</th>
                      <th className="py-2 text-right">Cost amount (CAD)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredExpenses.map((e) => (
                      <tr key={e.id} className="border-b border-slate-50 hover:bg-slate-50 transition">
                        <td className="py-3 font-semibold text-slate-500">{e.date || "NO-DATE"}</td>
                        <td className="py-3">
                          <span className="px-2 py-0.5 rounded text-[10px] uppercase font-black bg-slate-100 text-slate-700">
                            {e.type}
                          </span>
                        </td>
                        <td className="py-3 text-slate-700 font-medium italic">{e.description}</td>
                        <td className="py-3 text-right font-mono text-slate-950 font-bold">{formatCurrency(e.amount)}</td>
                      </tr>
                    ))}
                    {filteredExpenses.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-slate-400 italic">No expenses matching selection found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
