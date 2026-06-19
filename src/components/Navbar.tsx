import { Key, LogIn, LogOut, Car, ShieldAlert, FileText, Phone, Settings } from "lucide-react";
import { UserProfile } from "../types";

const dealershipLogo = "/src/assets/images/dealership_logo_1781884374928.jpg";

interface NavbarProps {
  currentView: "public" | "admin";
  onViewChange: (view: "public" | "admin") => void;
  userProfile: UserProfile | null;
  onLogout: () => void;
}

export default function Navbar({
  currentView,
  onViewChange,
  userProfile,
  onLogout,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/95 shadow-xs backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Identity */}
        <div 
          onClick={() => onViewChange("public")} 
          className="flex cursor-pointer items-center space-x-3 transition hover:opacity-90"
          id="navbar-brand-group"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 shadow-md overflow-hidden">
            <img 
              src={dealershipLogo} 
              alt="Aurora Auto Group" 
              className="h-full w-full object-cover" 
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight text-slate-900 leading-none">
              Aurora Auto Group
            </h1>
            <p className="font-mono text-[9px] tracking-widest text-slate-400 uppercase mt-1">
              Corporation
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => onViewChange("public")}
            className={`font-sans text-sm font-semibold transition px-3 py-2 rounded-lg ${
              currentView === "public"
                ? "text-slate-900 bg-slate-100"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            }`}
            id="nav-btn-inventory"
          >
            Inventory
          </button>

          {userProfile ? (
            <div className="flex items-center space-x-3">
              {/* Logged in admin controls */}
              <button
                onClick={() => onViewChange("admin")}
                className={`flex items-center space-x-1 font-sans text-sm font-semibold transition px-3 py-2 rounded-lg ${
                  currentView === "admin"
                    ? "text-slate-900 bg-slate-100"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
                id="nav-btn-portal"
              >
                <Settings className="h-4 w-4" />
                <span>Dashboard</span>
              </button>

              <div className="hidden md:flex flex-col items-end border-l border-slate-200 pl-3">
                <span className="text-xs font-semibold text-slate-800">
                  {userProfile.displayName}
                </span>
                <span className="font-mono text-[9px] text-slate-505 bg-slate-100 px-1.5 py-0.5 rounded text-slate-500">
                  {userProfile.role}
                </span>
              </div>

              <button
                onClick={onLogout}
                title="Log Out"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-2xs hover:bg-slate-50 hover:text-red-600 transition"
                id="nav-btn-logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => onViewChange("admin")}
              className="inline-flex items-center justify-center space-x-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2 transition"
              id="nav-btn-login"
            >
              <LogIn className="h-4 w-4" />
              <span>Employee Portal</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
