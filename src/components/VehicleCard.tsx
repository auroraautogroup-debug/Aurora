import React from "react";
import { Milestone, Fuel, Gauge, Eye, ArrowRight } from "lucide-react";
import { Vehicle } from "../types";

interface VehicleCardProps {
  key?: any;
  vehicle: Vehicle;
  onSelect: (vehicle: Vehicle) => void;
}

export default function VehicleCard({ vehicle, onSelect }: VehicleCardProps) {
  // Format price helper
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(price);
  };

  // Format mileage helper
  const formatMileage = (mil: number) => {
    return `${new Intl.NumberFormat("en-US").format(mil)} km`;
  };

  return (
    <div
      onClick={() => onSelect(vehicle)}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-slate-350 hover:shadow-md cursor-pointer"
      id={`vehicle-card-${vehicle.id}`}
    >
      {/* Vehicle Splash Image */}
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
        <img
          src={vehicle.mainImage || "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?q=80&w=800"}
          alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        
        {/* Status indicator pill */}
        <div className="absolute top-3 left-3">
          <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/10 ring-inset uppercase tracking-wider font-mono">
            {vehicle.status}
          </span>
        </div>

        {/* Action Eye on hover */}
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/10 opacity-0 group-hover:opacity-100 transition duration-300">
          <span className="inline-flex items-center space-x-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 shadow-md transform translate-y-2 group-hover:translate-y-0 transition duration-300">
            <Eye className="h-3.5 w-3.5" />
            <span>View Specifications</span>
          </span>
        </div>
      </div>

      {/* Description and Info Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between space-x-2">
          {/* Year/Make/Model Title info */}
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400 font-semibold">
              {vehicle.year} • {vehicle.transmission}
            </p>
            <h3 className="font-display text-base font-bold text-slate-900 tracking-tight leading-tight group-hover:text-slate-800">
              {vehicle.make} {vehicle.model}
            </h3>
            <p className="text-xs font-semibold text-slate-500">{vehicle.trim}</p>
          </div>

          {/* Pricing Info */}
          <div className="text-right">
            <span className="font-display text-lg font-extrabold text-slate-900 tracking-tight">
              {formatPrice(vehicle.retailPrice && vehicle.retailPrice > 0 ? vehicle.retailPrice : (vehicle.purchasePrice + 3995))}
            </span>
            <p className="font-mono text-[9px] text-slate-400">Excl. Taxes</p>
          </div>
        </div>

        {/* Short Public Blurb */}
        <p className="mt-3 text-xs text-slate-550 leading-relaxed max-w-sm line-clamp-2 text-slate-600 flex-1">
          {vehicle.publicDescription || "No description provided."}
        </p>

        {/* Core Specs Grid */}
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
          <div className="flex items-center space-x-2 text-slate-600">
            <Gauge className="h-3.5 w-3.5 text-slate-400" />
            <span className="font-mono text-[11px] font-medium leading-none">
              {formatMileage(vehicle.mileage)}
            </span>
          </div>
          <div className="flex items-center space-x-2 text-slate-600">
            <Fuel className="h-3.5 w-3.5 text-slate-400" />
            <span className="font-sans text-[11px] font-medium leading-none">
              {vehicle.fuelType}
            </span>
          </div>
        </div>

        {/* View Detail Direct Trigger Button */}
        <div className="mt-4 flex items-center justify-between text-slate-900 font-sans text-xs font-bold pt-1">
          <span className="text-slate-600 group-hover:text-slate-900 transition">See Features</span>
          <ArrowRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition" />
        </div>
      </div>
    </div>
  );
}
