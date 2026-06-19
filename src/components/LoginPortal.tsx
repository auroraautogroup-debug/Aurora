import { useState } from "react";
import { Key, LogIn, ShieldAlert, Sparkles, User, Users, Lock, Car, Loader2 } from "lucide-react";
import { useFirebase } from "../context/FirebaseContext";

export default function LoginPortal() {
  const { loginWithGoogle, loginAsDemo, loading } = useFirebase();
  const [error, setError] = useState("");
  const [signingAsReal, setSigningAsReal] = useState(false);

  const handleGoogleSignIn = async () => {
    setError("");
    setSigningAsReal(true);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      if (err?.code === "auth/popup-blocked") {
        setError("Sign-In popup blocked by your browser. Please allow popups for this site or use the direct Demo Bypass below.");
      } else {
        setError("Failed to authenticate with Google. Ensure secrets are configured or use the Demo Bypass below.");
      }
    } finally {
      setSigningAsReal(false);
    }
  };

  return (
    <div className="bg-slate-950 min-h-screen flex items-center justify-center p-4 text-white font-sans relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_2px,transparent_2px)] [background-size:24px_24px]" />

      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-805 border-slate-800 bg-slate-900/80 backdrop-blur-xl shadow-2xl p-8" id="login-portal-panel">
        {/* Brand identity */}
        <div className="text-center pb-6 border-b border-slate-800/80">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white text-slate-950 shadow-lg">
            <Car className="h-6 w-6" />
          </div>
          <h2 className="font-display font-black text-2xl tracking-tight text-white mt-4">
            Aurora Auto Group
          </h2>
          <p className="font-mono text-[9px] uppercase tracking-widest text-slate-505 text-slate-500 mt-1">
            Showroom Console Terminal
          </p>
        </div>

        {/* Display connection errors gracefully */}
        {error && (
          <div className="mt-4 rounded-xl bg-rose-500/10 border border-rose-550 border-rose-500/20 p-3 text-xs font-semibold text-rose-455 text-rose-400 flex items-start space-x-2">
            <ShieldAlert className="h-4.5 w-4.5 flex-shrink-0 text-rose-400 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 space-y-6">
          {/* Main action: Firebase Google Login */}
          <div className="space-y-3">
            <p className="text-center font-bold text-slate-400 text-[10px] uppercase tracking-wider">
              Standard Showroom Authentication
            </p>
            <button
              onClick={handleGoogleSignIn}
              disabled={loading || signingAsReal}
              className="w-full inline-flex items-center justify-center space-x-3.5 rounded-xl bg-white text-slate-950 hover:bg-slate-100 disabled:opacity-50 py-3 text-sm font-bold shadow-md transition duration-200"
              id="google-signin-btn"
            >
              {signingAsReal ? (
                <Loader2 className="h-4 w-4 animate-spin text-slate-950" />
              ) : (
                <>
                  <svg className="h-4 w-4" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.11-.3-.11-.53-.11-.63z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Log In with Google Auth</span>
                </>
              )}
            </button>
          </div>

          {/* Symmetrical Separator Divider */}
          <div className="relative flex items-center justify-center">
            <hr className="w-full border-slate-800/80" />
            <span className="absolute bg-slate-900 px-3 font-mono text-[9px] font-bold text-slate-500 uppercase tracking-widest">
              OR DUAL SANDBOX BYPASS
            </span>
          </div>

          {/* Sandbox Bypass Buttons */}
          <div className="space-y-3.5">
            <div className="inline-flex items-center space-x-1.5 rounded-full bg-slate-850 px-2.5 py-0.5 text-[9px] font-semibold text-slate-400 font-mono uppercase tracking-wider">
              <Sparkles className="h-3 w-3 text-sky-400" />
              <span>Supervisor / Auditor Demo Profiles</span>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {/* Option 1: Mock as OWNER */}
              <button
                onClick={() => loginAsDemo("OWNER")}
                disabled={loading}
                className="w-full inline-flex items-center justify-between rounded-xl border border-slate-750 border-slate-700 bg-transparent hover:bg-slate-800/40 hover:border-slate-650 p-4 transition duration-250 text-left"
                id="bypass-owner-btn"
              >
                <div className="flex items-center space-x-3 text-slate-205 text-slate-200">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500">
                    <Users className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold font-sans">Bypass as Dealership Owner</h4>
                    <p className="text-[10px] text-slate-500 font-medium">Full ledger analytics, staff permissions, cost deletion rights</p>
                  </div>
                </div>
                <Lock className="h-3.5 w-3.5 text-slate-600" />
              </button>

              {/* Option 2: Mock as EMPLOYEE */}
              <button
                onClick={() => loginAsDemo("EMPLOYEE")}
                disabled={loading}
                className="w-full inline-flex items-center justify-between rounded-xl border border-slate-755 border-slate-700 bg-transparent hover:bg-slate-800/40 hover:border-slate-650 p-4 transition duration-250 text-left"
                id="bypass-employee-btn"
              >
                <div className="flex items-center space-x-3 text-slate-205 text-slate-200">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-500">
                    <User className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold font-sans">Bypass as Sales Employee</h4>
                    <p className="text-[10px] text-slate-500 font-medium">Log acquisitions, allocate test drives, finalize sales ledgers</p>
                  </div>
                </div>
                <Lock className="h-3.5 w-3.5 text-slate-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Console footer */}
        <div className="mt-8 pt-4 border-t border-slate-800/60 text-center">
          <p className="font-mono text-[9px] text-slate-600 font-semibold leading-normal">
            Console parameters: SECURE DESKTOP WORKSPACE <br />
            Aurora Auto Group Corporation • Fredericton, NB
          </p>
        </div>
      </div>
    </div>
  );
}
