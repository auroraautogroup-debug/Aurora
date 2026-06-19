import { useState } from "react";
import {
  Phone,
  Mail,
  Calendar,
  Layers,
  Fuel,
  Cpu,
  Clock,
  Gauge,
  Info,
  Shield,
  MapPin,
  MessageSquare,
  ArrowLeft,
  Settings,
} from "lucide-react";
import { Vehicle, AURORA_DEALERSHIP } from "../types";
import TestDriveModal from "./TestDriveModal";
import InquiryModal from "./InquiryModal";

interface VehicleDetailsProps {
  vehicle: Vehicle;
  onBack: () => void;
}

export default function VehicleDetails({ vehicle, onBack }: VehicleDetailsProps) {
  const [activePhoto, setActivePhoto] = useState(vehicle.mainImage);
  const [showTestDrive, setShowTestDrive] = useState(false);
  const [showContact, setShowContact] = useState(false);

  // Format Helper
  const formatPrice = (price: number) => {
    const finalPrice = vehicle.retailPrice && vehicle.retailPrice > 0 ? vehicle.retailPrice : (price + 3995);
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(finalPrice);
  };

  const formatMileage = (mil: number) => {
    return `${new Intl.NumberFormat("en-US").format(mil)} km`;
  };

  const photos = vehicle.images && vehicle.images.length > 0 ? vehicle.images : [vehicle.mainImage];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 font-sans" id={`vehicle-details-${vehicle.id}`}>
      
      {/* Return Navigation bar */}
      <button
        onClick={onBack}
        className="group mb-6 inline-flex items-center space-x-2 text-sm font-semibold text-slate-600 hover:text-slate-900 transition"
      >
        <ArrowLeft className="h-4 w-4 transform group-hover:-translate-x-1 transition" />
        <span>Back to Available Listings</span>
      </button>

      {/* Main Grid Layout: Photos vs Information */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        
        {/* Photo Gallery - Left 7 columns */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50 relative aspect-[16/10]">
            <img
              src={activePhoto || "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?q=80&w=800"}
              alt="Active Preview"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            
            {/* Status bar */}
            <span className="absolute top-4 left-4 inline-flex items-center rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/10 uppercase tracking-widest font-mono">
              {vehicle.status}
            </span>
          </div>

          {/* Thumbnail list */}
          {photos.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {photos.map((photo, idx) => (
                <button
                  key={idx}
                  onClick={() => setActivePhoto(photo)}
                  className={`relative aspect-[16/10] overflow-hidden rounded-xl border-2 bg-slate-100 transition ${
                    activePhoto === photo
                      ? "border-slate-900 scale-95 shadow-xs"
                      : "border-transparent opacity-80 hover:opacity-100"
                  }`}
                >
                  <img src={photo} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Specifications and Action Container - Right 5 columns */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            {/* Header Identity */}
            <div className="border-b border-slate-100 pb-5">
              <span className="font-mono text-xs font-bold text-slate-400 tracking-wider">
                STOCK: {vehicle.stockNumber}
              </span>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 mt-1">
                {vehicle.year} {vehicle.make} {vehicle.model}
              </h2>
              <p className="text-sm font-semibold text-slate-500">{vehicle.trim}</p>

              {/* Price Display */}
              <div className="mt-4 flex items-baseline justify-between">
                <div>
                  <span className="font-display text-3xl font-extrabold tracking-tight text-slate-900">
                    {formatPrice(vehicle.purchasePrice)}
                  </span>
                  <span className="ml-2 font-mono text-xs text-slate-400">CAD</span>
                </div>
                <p className="text-[11px] text-slate-450 text-slate-400">Plus taxes & sync fees</p>
              </div>
            </div>

            {/* Quick Specs Overview Grid */}
            <div className="grid grid-cols-2 gap-4 py-5 border-b border-slate-100">
              <div className="flex items-center space-x-3 text-slate-700">
                <Gauge className="h-4.5 w-4.5 text-slate-400" />
                <div>
                  <p className="font-mono text-[9px] text-slate-400 uppercase tracking-widest leading-none">Mileage</p>
                  <p className="font-mono text-xs font-bold text-slate-800 mt-0.5">
                    {formatMileage(vehicle.mileage)}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3 text-slate-700">
                <Settings className="h-4.5 w-4.5 text-slate-400" />
                <div>
                  <p className="font-mono text-[9px] text-slate-400 uppercase tracking-widest leading-none">Transmission</p>
                  <p className="text-xs font-bold text-slate-800 mt-0.5">
                    {vehicle.transmission}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3 text-slate-700">
                <Fuel className="h-4.5 w-4.5 text-slate-400" />
                <div>
                  <p className="font-mono text-[9px] text-slate-400 uppercase tracking-widest leading-none">Fuel Type</p>
                  <p className="text-xs font-bold text-slate-800 mt-0.5">
                    {vehicle.fuelType}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3 text-slate-700">
                <Layers className="h-4.5 w-4.5 text-slate-400" />
                <div>
                  <p className="font-mono text-[9px] text-slate-400 uppercase tracking-widest leading-none">Drivetrain</p>
                  <p className="text-xs font-bold text-slate-800 mt-0.5">
                    {vehicle.drivetrain}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons list */}
            <div className="space-y-3 pt-5">
              <button
                onClick={() => setShowTestDrive(true)}
                className="flex w-full items-center justify-center space-x-2 rounded-xl bg-slate-900 py-3 text-sm font-bold text-white hover:bg-slate-800 transition"
                id="details-btn-book"
              >
                <Calendar className="h-4 w-4" />
                <span>Book a Test Drive</span>
              </button>

              <button
                onClick={() => setShowContact(true)}
                className="flex w-full items-center justify-center space-x-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition"
                id="details-btn-contact"
              >
                <Mail className="h-4 w-4" />
                <span>Inquire About Vehicle</span>
              </button>
            </div>

            {/* Hot Call/Map Quick Info */}
            <div className="mt-5 rounded-xl bg-slate-50 p-4 border border-slate-100 flex flex-col space-y-2.5">
              <div className="flex items-center space-x-2 text-xs text-slate-600">
                <MapPin className="h-4 w-4 text-slate-400 flex-shrink-0" />
                <span>Showroom: <b>{AURORA_DEALERSHIP.address}</b></span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200/60 text-xs">
                <a
                  href={`tel:${AURORA_DEALERSHIP.phone}`}
                  className="flex items-center space-x-1.5 font-bold text-slate-700 hover:text-slate-900 transition"
                >
                  <Phone className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Call {AURORA_DEALERSHIP.phone}</span>
                </a>
                <a
                  href={`mailto:${AURORA_DEALERSHIP.email}?subject=Inquiry: ${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                  className="flex items-center space-x-1.5 font-bold text-slate-700 hover:text-slate-900 transition px-1"
                >
                  <Mail className="h-3.5 w-3.5 text-slate-500" />
                  <span>Email Aurora Info</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full Vehicle Stats Checklist & Technical Specifications section */}
      <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
        
        {/* Description Column */}
        <div className="lg:col-span-2 space-y-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <h3 className="font-display text-lg font-bold text-slate-900 mb-3 border-b border-slate-100 pb-2 flex items-center space-x-2">
              <Info className="h-4 w-4 text-slate-450 text-slate-400" />
              <span>Dealer Overview Description</span>
            </h3>
            <p className="text-sm text-slate-650 text-slate-600 leading-relaxed whitespace-pre-line">
              {vehicle.publicDescription || "No registration description submitted."}
            </p>
          </div>
        </div>

        {/* VIN & Certifications Security Info */}
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
            <h3 className="font-display text-lg font-bold text-slate-900 mb-3 border-b border-slate-100 pb-2 flex items-center space-x-2">
              <Shield className="h-4 w-4 text-slate-400" />
              <span>Mechanical Specs</span>
            </h3>

            <div className="space-y-4 font-sans text-xs">
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-450 text-slate-400 uppercase tracking-wider font-semibold font-mono text-[9px]">VIN</span>
                <span className="font-mono font-medium text-slate-800">{vehicle.vin}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-450 text-slate-400 uppercase tracking-wider font-semibold font-mono text-[9px]">Engine Type</span>
                <span className="font-semibold text-slate-800">{vehicle.engine}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-450 text-slate-400 uppercase tracking-wider font-semibold font-mono text-[9px]">Body Ext. Color</span>
                <span className="font-semibold text-slate-800">{vehicle.exteriorColor}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-450 text-slate-400 uppercase tracking-wider font-semibold font-mono text-[9px]">Int. Color</span>
                <span className="font-semibold text-slate-800">{vehicle.interiorColor}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-450 text-slate-400 uppercase tracking-wider font-semibold font-mono text-[9px]">Certification</span>
                <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-bold uppercase text-[9px] tracking-wider font-mono">
                  AURORA CERTIFIED
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Appointment booking Modal popup */}
      {showTestDrive && (
        <TestDriveModal vehicle={vehicle} onClose={() => setShowTestDrive(false)} />
      )}

      {/* Contact modal popup */}
      {showContact && (
        <InquiryModal vehicle={vehicle} onClose={() => setShowContact(false)} />
      )}
    </div>
  );
}
