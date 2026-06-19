import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, signInAnonymously } from "firebase/auth";
import { auth, db } from "../firebase";
import { UserProfile, UserRole } from "../types";
import { getUserProfile, saveUserProfile, getUserProfileByEmail, deleteUserProfile } from "../db";
import { seedDatabase, createDemoProfiles } from "../seed";

interface FirebaseContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  isDemo: boolean;
  loginWithGoogle: () => Promise<void>;
  loginAsDemo: (role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  // Initial Seed & Auth Observer
  useEffect(() => {
    let unsubscribeUser: () => void = () => {};

    const initialize = async () => {
      // Monitor real Firebase auth state
      unsubscribeUser = onAuthStateChanged(auth, async (currentUser) => {
        setUser(currentUser);
        if (currentUser) {
          try {
            let profile = await getUserProfile(currentUser.uid);
            if (!profile && currentUser.email) {
              const pendingProfile = await getUserProfileByEmail(currentUser.email);
              if (pendingProfile && pendingProfile.uid.startsWith("emp_")) {
                await deleteUserProfile(pendingProfile.uid);
                profile = {
                  ...pendingProfile,
                  uid: currentUser.uid,
                  displayName: currentUser.displayName || pendingProfile.displayName,
                };
                await saveUserProfile(profile);
              }
            }
            if (!profile) {
              // Create default profile for first time signing in
              const userEmailLower = (currentUser.email || "").toLowerCase().trim();
              const isOwnerByEmail = userEmailLower === "j.sheyda@gmail.com" || userEmailLower === "owner@aurora.com";
              profile = {
                uid: currentUser.uid,
                email: currentUser.email || `${currentUser.uid.slice(0, 8)}@demo.com`,
                displayName: currentUser.displayName || (currentUser.isAnonymous ? "Demo Manager" : "Employee"),
                role: isOwnerByEmail ? "OWNER" : "EMPLOYEE",
                allowFinancialView: true,
                createdAt: new Date().toISOString(),
              };
              await saveUserProfile(profile);
            }
            setUserProfile(profile);
            setIsDemo(currentUser.isAnonymous);

            // Trigger database seeding only when authenticated as a manager
            if (profile.role === "OWNER" || profile.role === "EMPLOYEE") {
              try {
                await seedDatabase();
              } catch (seedErr) {
                console.warn("DB Seeding issue inside state change: ", seedErr);
              }
            }
          } catch (err) {
            console.error("Error setting up user profile: ", err);
          }
        } else {
          setUserProfile(null);
          setIsDemo(false);
        }
        setLoading(false);
      });
    };

    initialize();

    return () => {
      unsubscribeUser();
    };
  }, []);

  const loginWithGoogle = async () => {
    setLoading(true);
    setIsDemo(false);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      console.error("Google Sign-In failed: ", err);
      setLoading(false);
      throw err;
    }
  };

  const loginAsDemo = async (role: UserRole) => {
    setLoading(true);
    try {
      // 1. Authenticate anonymously on the real Firebase backend
      const userCredential = await signInAnonymously(auth);
      const fbUser = userCredential.user;

      const demoEmail = role === "OWNER" ? "owner@aurora.com" : "sales@aurora.com";
      const demoName = role === "OWNER" ? "Arthur Pendragon (Owner)" : "Gwen Cooper (Sales)";

      // 2. Set up the profile document in Firestore with current anonymous UID & metadata
      await createDemoProfiles(fbUser.uid, demoEmail, role, demoName);
      
      const profile: UserProfile = {
        uid: fbUser.uid,
        email: demoEmail,
        displayName: demoName,
        role,
        allowFinancialView: true,
        createdAt: new Date().toISOString(),
      };

      setUser(fbUser);
      setUserProfile(profile);
      setIsDemo(true);

      // Trigger seed immediately after setting up demographic profile
      await seedDatabase();
    } catch (err) {
      console.error("Demo login failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    setIsDemo(false);
    setUserProfile(null);
    setUser(null);
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Logout failed: ", err);
    } finally {
      setLoading(false);
    }
  };

  const refreshProfile = async () => {
    if (user) {
      try {
        const profile = await getUserProfile(user.uid);
        if (profile) setUserProfile(profile);
      } catch (err) {
        console.error("Profile refresh failed:", err);
      }
    }
  };

  return (
    <FirebaseContext.Provider
      value={{
        user,
        userProfile,
        loading,
        isDemo,
        loginWithGoogle,
        loginAsDemo,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase() {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error("useFirebase must be used within a FirebaseProvider");
  }
  return context;
}
