import { useState } from "react";
import { FirebaseProvider, useFirebase } from "./context/FirebaseContext";
import Navbar from "./components/Navbar";
import PublicDealerSite from "./components/PublicDealerSite";
import VehicleDetails from "./components/VehicleDetails";
import LoginPortal from "./components/LoginPortal";
import AdminPortal from "./components/AdminPortal";
import InquiryModal from "./components/InquiryModal";
import { Loader2 } from "lucide-react";

function AppInner() {
  const { userProfile, loading, logout } = useFirebase();
  const [currentView, setCurrentView] = useState<"public" | "admin">("public");
  const [selectedVehicle, setSelectedVehicle] = useState<any | null>(null);
  const [showGeneralContact, setShowGeneralContact] = useState(false);

  // Global Loader during initialization / auto-login lookup
  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50 font-sans">
        <div className="text-center p-8">
          <Loader2 className="mx-auto h-8 w-8 text-slate-900 animate-spin" />
          <h2 className="mt-4 font-display font-bold text-base text-slate-800">
            Aurora Auto Group
          </h2>
          <p className="mt-1 text-xs text-slate-400 font-medium">
            Acquiring central showroom catalogs...
          </p>
        </div>
      </div>
    );
  }

  // Action View changing (Clears individual car detail views)
  const handleViewChange = (view: "public" | "admin") => {
    setSelectedVehicle(null);
    setCurrentView(view);
  };

  return (
    <div className="bg-slate-50 min-h-screen text-slate-900 flex flex-col font-sans">
      {/* Sticky Top Universal Header */}
      <Navbar
        currentView={currentView}
        onViewChange={handleViewChange}
        userProfile={userProfile}
        onLogout={logout}
      />

      {/* Main viewport area selection */}
      <main className="flex-1">
        {currentView === "public" ? (
          selectedVehicle ? (
            <VehicleDetails
              vehicle={selectedVehicle}
              onBack={() => setSelectedVehicle(null)}
            />
          ) : (
            <PublicDealerSite
              onSelectVehicle={(v) => setSelectedVehicle(v)}
              onOpenGeneralContact={() => setShowGeneralContact(true)}
            />
          )
        ) : (
          /* Admin views are gated by Employee Portal Logins */
          !userProfile ? (
            <LoginPortal />
          ) : (
            <AdminPortal />
          )
        )}
      </main>

      {/* Footer information */}
      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-400 font-mono mt-auto">
        <p>© {new Date().getFullYear()} Aurora Auto Group Corporation. Fredericton, New Brunswick.</p>
        <p className="mt-1 text-[10px] text-slate-400 uppercase tracking-widest font-black">Quality releases • Trust • Integrity</p>
      </footer>

      {/* CRM Contact popup */}
      {showGeneralContact && (
        <InquiryModal onClose={() => setShowGeneralContact(false)} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <FirebaseProvider>
      <AppInner />
    </FirebaseProvider>
  );
}
