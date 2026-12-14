import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { auth } from "../config/firebase";
import {
  getOwnerProfileApi,
  googleAuthOwnerApi,
  registerOwnerApi,
} from "../services/authService";

const AuthContext = createContext(null);
const googleProvider = new GoogleAuthProvider();

export function AuthProvider({ children }) {
  const [owner, setOwner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const isAuthenticatingRef = useRef(false);

  // Verify the logged-in Firebase user against the Express backend and check owner role
  const syncOwnerProfile = async () => {
    try {
      const data = await getOwnerProfileApi();
      if (data.success && data.owner?.role === "owner") {
        setOwner(data.owner);
        setAuthError("");
        return data.owner;
      }

      // Sign out if account does not have owner role
      await signOut(auth);
      setOwner(null);
      setAuthError("Access denied: This portal is restricted to property owners.");
      return null;
    } catch (error) {
      await signOut(auth);
      setOwner(null);
      const message =
        error.response?.data?.message ||
        "Unable to verify owner account. Please try again.";
      setAuthError(message);
      return null;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      // Skip automatic sync while an explicit login/register/Google flow is running
      if (isAuthenticatingRef.current) {
        return;
      }

      if (firebaseUser) {
        await syncOwnerProfile();
      } else {
        setOwner(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Register owner on backend, then sign in with Firebase Authentication
  const registerOwner = async (formData) => {
    setAuthError("");
    isAuthenticatingRef.current = true;
    try {
      await registerOwnerApi(formData);
      await signInWithEmailAndPassword(auth, formData.email.trim(), formData.password);
      const verifiedOwner = await syncOwnerProfile();
      if (!verifiedOwner) {
        throw new Error("Registration succeeded, but owner verification failed.");
      }
      return verifiedOwner;
    } finally {
      isAuthenticatingRef.current = false;
      setLoading(false);
    }
  };

  // Sign in with Firebase Auth and verify ID token + owner role on backend
  const loginOwner = async (email, password) => {
    setAuthError("");
    isAuthenticatingRef.current = true;
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      const verifiedOwner = await syncOwnerProfile();
      if (!verifiedOwner) {
        throw new Error("Access denied: Owner account required.");
      }
      return verifiedOwner;
    } finally {
      isAuthenticatingRef.current = false;
      setLoading(false);
    }
  };

  // Sign in or register with Google Popup and verify/create owner profile on backend
  const loginWithGoogle = async () => {
    setAuthError("");
    isAuthenticatingRef.current = true;
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const data = await googleAuthOwnerApi({
        name: result.user.displayName || "",
      });

      if (data.success && data.owner?.role === "owner") {
        setOwner(data.owner);
        setAuthError("");
        return data.owner;
      }

      await signOut(auth);
      setOwner(null);
      throw new Error("Access denied: Owner account required.");
    } catch (error) {
      if (auth.currentUser && error.response?.status === 403) {
        await signOut(auth);
        setOwner(null);
      }
      throw error;
    } finally {
      isAuthenticatingRef.current = false;
      setLoading(false);
    }
  };

  // Sign out from Firebase Auth and clear local state
  const logoutOwner = async () => {
    await signOut(auth);
    setOwner(null);
    setAuthError("");
  };

  const value = {
    owner,
    setOwner,
    loading,
    authError,
    setAuthError,
    registerOwner,
    loginOwner,
    loginWithGoogle,
    logoutOwner,
    refreshOwnerProfile: syncOwnerProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
