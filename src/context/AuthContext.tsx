import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { getFirebaseAuth } from "../firebase/config";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  role: string | null;
  country: string | null;
  outlet: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<string | null>(null);
  const [country, setCountry] = useState<string | null>(null);
  const [outlet, setOutlet] = useState<string | null>(null);

  useEffect(() => {
    let unsubscribe: () => void;
    
    try {
      const auth = getFirebaseAuth();
      unsubscribe = onAuthStateChanged(auth, async (user) => {
        setUser(user);
        if (user) {
          // Force refresh token to get latest custom claims
          const idTokenResult = await user.getIdTokenResult(true);
          setRole(idTokenResult.claims.role as string || null);
          setCountry(idTokenResult.claims.country as string || null);
          setOutlet(idTokenResult.claims.outlet as string || null);
        } else {
          setRole(null);
          setCountry(null);
          setOutlet(null);
        }
        setLoading(false);
      });
    } catch (error) {
      console.error("Firebase Auth initialization failed:", error);
      setLoading(false);
    }

    return () => unsubscribe?.();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, role, country, outlet }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
