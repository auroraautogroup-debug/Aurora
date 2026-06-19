import React, { useState, useEffect } from "react";
import { Search, SlidersHorizontal, RefreshCw, Phone, MapPin, Mail, Sparkles, X, ChevronRight } from "lucide-react";
import { Vehicle, AURORA_DEALERSHIP } from "../types";
import { getVehicles } from "../db";
import VehicleCard from "./VehicleCard";

const dealershipLogo = "/src/assets/images/dealership_logo_1781884374928.jpg";

interface PublicDealerSiteProps {
  onSelectVehicle: (vehicle: Vehicle) => void;
  onOpenGeneralContact: () => void;
}

export default function PublicDealerSite({ onSelectVehicle, onOpenGeneralContact }: PublicDealerSiteProps) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filters State
  const [search, setSearch] = useState("");
  const [selectedMake, setSelectedMake] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [maxMileage, setMaxMileage] = useState("");
  const [transmission, setTransmission] = useState("");
  const [fuelType, setFuelType] = useState("");

  // Unique filter options gathered from data
  const [makes, setMakes] = useState<string[]>([]);
  const [models, setModels] = useState<string[]>([]);
  const [years, setYears] = useState<number[]>([]);

  useEffect(() => {
    const fetchListings = async () => {
      setLoading(true);
      try {
        const data = await getVehicles(false); // only public cars
        setVehicles(data || []);

        // Derive unique filters
        const uniqueMakes = Array.from(new Set(data.map((v) => v.make))).sort();
        setMakes(uniqueMakes);

        const uniqueYears = Array.from(new Set(data.map((v) => v.year))).sort((a, b) => b - a);
        setYears(uniqueYears);
      } catch (err) {
        console.error("Error fetching public vehicles: ", err);
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, []);

  // Update models list when make changes
  useEffect(() => {
    if (selectedMake) {
      const filteredModels = Array.from(
        new Set(vehicles.filter((v) => v.make === selectedMake).map((v) => v.model))
      ).sort();
      setModels(filteredModels);
    } else {
      const allModels = Array.from(new Set(vehicles.map((v) => v.model))).sort();
      setModels(allModels);
    }
    setSelectedModel("");
  }, [selectedMake, vehicles]);

  const resetFilters = () => {
    setSearch("");
    setSelectedMake("");
    setSelectedModel("");
    setSelectedYear("");
    setMaxPrice("");
    setMaxMileage("");
    setTransmission("");
    setFuelType("");
  };

  // Filter Logic
  const filteredVehicles = vehicles.filter((v) => {
    const queryTerm = search.toLowerCase();
    const titleMatch =
      !search ||
      `${v.year} ${v.make} ${v.model} ${v.trim}`.toLowerCase().includes(queryTerm) ||
      v.vin.toLowerCase().includes(queryTerm) ||
      v.stockNumber.toLowerCase().includes(queryTerm);

    const makeMatch = !selectedMake || v.make === selectedMake;
    const modelMatch = !selectedModel || v.model === selectedModel;
    const yearMatch = !selectedYear || v.year === parseInt(selectedYear);
    
    // Account for the Retail Pricing (+ $3995 markup relative to buy price or custom retailPrice)
    const retailPrice = v.retailPrice && v.retailPrice > 0 ? v.retailPrice : (v.purchasePrice + 3995);
    const priceMatch = !maxPrice || retailPrice <= parseInt(maxPrice);
    
    const mileageMatch = !maxMileage || v.mileage <= parseInt(maxMileage);
    const transMatch = !transmission || v.transmission === transmission;
    const fuelMatch = !fuelType || v.fuelType === fuelType;

    return titleMatch && makeMatch && modelMatch && yearMatch && priceMatch && mileageMatch && transMatch && fuelMatch;
  });

  return (
    <div className="bg-slate-50 min-h-screen text-slate-900 pb-16 font-sans">
      {/* Premium Hero Section */}
      <div className="relative overflow-hidden bg-slate-950 text-white py-16 px-4 sm:px-6 lg:px-8 shadow-inner">
        {/* Abstract background graphics */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />
        
        <div className="relative mx-auto max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:items-center">
            {/* Header copy */}
            <div className="lg:col-span-7 flex flex-col space-y-4">
              <div className="inline-flex items-center space-x-1.5 rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold tracking-wider font-mono uppercase text-sky-400 self-start">
                <Sparkles className="h-3.5 w-3.5 text-sky-400" />
                <span>Fredericton & Oromocto Quality Vehicles</span>
              </div>
              
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-slate-900 border border-slate-850 shadow-xl overflow-hidden flex items-center justify-center p-0.5 shrink-0">
                  <img 
                    src={dealershipLogo} 
                    alt="Aurora Auto Group Logo" 
                    className="h-full w-full object-cover rounded-xl"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                    Aurora Auto Group
                  </h1>
                  <p className="font-mono text-[10px] tracking-widest text-slate-400 uppercase mt-1">
                    Pre-Owned Certified Showroom
                  </p>
                </div>
              </div>
              
              <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
                Discover your next adventure with Fredericton's premier choice for fully reconditioned, certified pre-owned vehicles. Uncompromised luxury, mechanical precision, and stellar local service.
              </p>
              
              {/* Dealership Info Tiles */}
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-semibold">
                <div className="flex items-center space-x-2.5 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                  <MapPin className="h-4 w-4 text-rose-500" />
                  <span>95 Hodgson Rd, Fredericton</span>
                </div>
                <a
                  href={`tel:${AURORA_DEALERSHIP.phone}`}
                  className="flex items-center space-x-2.5 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800 hover:bg-slate-800/80 transition"
                >
                  <Phone className="h-4 w-4 text-emerald-500" />
                  <span>{AURORA_DEALERSHIP.phone}</span>
                </a>
                <button
                  onClick={onOpenGeneralContact}
                  className="flex items-center space-x-2.5 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800 hover:bg-slate-800/80 transition text-left"
                >
                  <Mail className="h-4 w-4 text-sky-500" />
                  <span>{AURORA_DEALERSHIP.email}</span>
                </button>
              </div>
            </div>

            {/* Quick Hours card */}
            <div className="lg:col-span-5 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-6">
              <h3 className="font-display font-bold text-base text-white tracking-wide border-b border-white/10 pb-2">
                Showroom Hours
              </h3>
              <div className="mt-4 space-y-2 text-xs font-mono text-slate-300">
                <div className="flex justify-between">
                  <span>Monday - Friday:</span>
                  <span className="font-semibold text-white">9:00 AM - 6:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span>Saturday:</span>
                  <span className="font-semibold text-white">10:00 AM - 4:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span>Sunday:</span>
                  <span className="text-slate-500">Closed</span>
                </div>
              </div>
              <div className="mt-6">
                <button
                  onClick={onOpenGeneralContact}
                  className="w-full inline-flex items-center justify-center space-x-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-slate-100 transition"
                >
                  <span>Submit Quick General Inquiry</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Catalog & Search/Filter Panel */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        
        {/* Dynamic Control Area */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col space-y-5">
          {/* Top Row: Search Term */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by Make, Model, Trim, stock number, or keywords..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 bg-slate-50/50"
              />
            </div>
            
            {/* Filter Toggle/Reset info */}
            <div className="flex items-center justify-between md:justify-end space-x-3">
              <button
                onClick={resetFilters}
                className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition py-2 px-3 hover:bg-slate-50 rounded-lg"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Reset All Filters</span>
              </button>
            </div>
          </div>

          {/* Expanded Filters Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 pt-2 border-t border-slate-100">
            
            {/* Make */}
            <div>
              <label className="block text-[10px] font-bold text-slate-505 text-slate-500 uppercase tracking-wider mb-1">Make</label>
              <select
                value={selectedMake}
                onChange={(e) => setSelectedMake(e.target.value)}
                className="w-full rounded-lg border border-slate-200 py-1.5 px-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none bg-slate-50/50 font-medium"
              >
                <option value="">All Makes</option>
                {makes.map((mk) => (
                  <option key={mk} value={mk}>
                    {mk}
                  </option>
                ))}
              </select>
            </div>

            {/* Model */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Model</label>
              <select
                value={selectedModel}
                disabled={!selectedMake}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full rounded-lg border border-slate-200 py-1.5 px-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none bg-slate-50/50 font-medium disabled:opacity-50"
              >
                <option value="">All Models</option>
                {models.map((md) => (
                  <option key={md} value={md}>
                    {md}
                  </option>
                ))}
              </select>
            </div>

            {/* Year */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Year</label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full rounded-lg border border-slate-200 py-1.5 px-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none bg-slate-50/50 font-medium"
              >
                <option value="">All Years</option>
                {years.map((y) => (
                  <option key={y} value={y.toString()}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            {/* Max Retail Price */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Max Price</label>
              <select
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full rounded-lg border border-slate-200 py-1.5 px-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none bg-slate-50/50 font-medium"
              >
                <option value="">No Limit</option>
                <option value="20000">$20,000</option>
                <option value="25000">$25,000</option>
                <option value="30000">$30,000</option>
                <option value="40000">$40,000</option>
                <option value="50000">$50,000</option>
              </select>
            </div>

            {/* Max Mileage */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Max Mileage</label>
              <select
                value={maxMileage}
                onChange={(e) => setMaxMileage(e.target.value)}
                className="w-full rounded-lg border border-slate-200 py-1.5 px-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none bg-slate-50/50 font-medium"
              >
                <option value="">No Limit</option>
                <option value="30000">30,000 km</option>
                <option value="50000">50,000 km</option>
                <option value="80000">80,000 km</option>
                <option value="100000">100,000 km</option>
              </select>
            </div>

            {/* Transmission */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Transmission</label>
              <select
                value={transmission}
                onChange={(e) => setTransmission(e.target.value)}
                className="w-full rounded-lg border border-slate-200 py-1.5 px-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none bg-slate-50/50 font-medium"
              >
                <option value="">All Trans</option>
                <option value="6-Speed Manual">Manual</option>
                <option value="8-Speed Shiftable Automatic">8-Spd Auto</option>
                <option value="9-Speed Automatic">9-Spd Auto</option>
                <option value="Single-Speed Automatic">Single-Spd</option>
              </select>
            </div>

            {/* Fuel Type */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Fuel Type</label>
              <select
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value)}
                className="w-full rounded-lg border border-slate-200 py-1.5 px-2 text-xs focus:ring-1 focus:ring-slate-900 focus:outline-none bg-slate-50/50 font-medium"
              >
                <option value="">All Fuels</option>
                <option value="Premium Unleaded">Premium</option>
                <option value="Regular">Regular</option>
                <option value="Electric">Electric</option>
              </select>
            </div>

          </div>
        </div>

        {/* Catalog List / Grid block */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-lg font-bold text-slate-900 flex items-center space-x-2">
              <span>Available Inventory</span>
              <span className="font-mono text-xs text-slate-400 bg-slate-200 px-2.5 py-0.5 rounded-full font-semibold">
                {filteredVehicles.length} {filteredVehicles.length === 1 ? "Listed Vehicle" : "Listed Vehicles"}
              </span>
            </h2>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <SlidersHorizontal className="h-7 w-7 text-slate-400 animate-spin" />
              <span className="ml-3 text-sm font-semibold text-slate-500 font-sans">Connecting to Aurora Database...</span>
            </div>
          ) : filteredVehicles.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredVehicles.map((vehicle) => (
                <VehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  onSelect={onSelectVehicle}
                />
              ))}
            </div>
          ) : (
            <div className="text-center rounded-2xl bg-white border border-slate-200 p-16 shadow-2xs max-w-lg mx-auto">
              <Search className="mx-auto h-12 w-12 text-slate-300" />
              <h3 className="mt-4 font-display text-base font-bold text-slate-900">
                No Vehicles Found Matching Your Criteria
              </h3>
              <p className="mt-2 text-xs text-slate-500 leading-normal font-sans">
                Try resetting or softening your search queries. For customized orders, feel free to call our showroom desk.
              </p>
              <button
                onClick={resetFilters}
                className="mt-6 rounded-lg bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 transition"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
