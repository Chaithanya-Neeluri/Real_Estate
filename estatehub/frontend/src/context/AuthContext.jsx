// Shares role-aware Firebase authentication, backend profiles, and buyer wishlist state across the app.
import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { auth } from "../config/firebase";
import {
  getCurrentUserApi,
  registerGoogleUserApi,
  registerUserApi,
} from "../services/authService";
import {
  addToWishlistApi,
  getWishlistApi,
  removeFromWishlistApi,
} from "../services/wishlistService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [wishlistIds, setWishlistIds] = useState([]);
  // Explicit auth flows sync the profile themselves, so ignore observer events they trigger.
  const isAuthenticatingRef = useRef(false);

  const loadWishlistForBuyer = async (profile) => {
    if (profile?.role !== "buyer") {
      setWishlistIds([]);
      return;
    }
    try {
      const data = await getWishlistApi();
      const ids = (data.wishlist || []).map((item) => item.propertyId);
      setWishlistIds(ids);
    } catch {
      setWishlistIds([]);
    }
  };

  // Fetch the authenticated user's profile from /api/v1/auth/me
  const syncUserProfile = async (expectedRole = null) => {
    try {
      const data = await getCurrentUserApi();
      if (data.success && data.user) {
        if (expectedRole && data.user.role !== expectedRole) {
          await signOut(auth);
          setUser(null);
          setWishlistIds([]);
          const roleLabel = expectedRole === "owner" ? "Owner" : "Buyer";
          const actualLabel = data.user.role === "owner" ? "Owner" : "Buyer";
          const msg = `This account is registered as a ${actualLabel}. Please select '${actualLabel}' or sign in with a ${roleLabel} account.`;
          setAuthError(msg);
          return null;
        }

        setUser(data.user);
        setAuthError("");
        await loadWishlistForBuyer(data.user);
        return data.user;
      }

      await signOut(auth);
      setUser(null);
      setWishlistIds([]);
      setAuthError("Unable to verify user profile.");
      return null;
    } catch (error) {
      await signOut(auth);
      setUser(null);
      setWishlistIds([]);
      const message =
        error.response?.data?.message ||
        "Unable to verify account. Please try again.";
      setAuthError(message);
      return null;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (isAuthenticatingRef.current) {
        return;
      }

      if (firebaseUser) {
        await syncUserProfile();
      } else {
        setUser(null);
        setWishlistIds([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Register a buyer or owner account on backend, then sign in with Firebase Auth
  const registerUser = async (formData, role = "buyer") => {
    setAuthError("");
    isAuthenticatingRef.current = true;
    try {
      await registerUserApi({ ...formData, role });
      await signInWithEmailAndPassword(
        auth,
        formData.email.trim(),
        formData.password
      );
      const verifiedUser = await syncUserProfile(role);
      if (!verifiedUser) {
        throw new Error("Registration succeeded, but account verification failed.");
      }
      return verifiedUser;
    } finally {
      isAuthenticatingRef.current = false;
      setLoading(false);
    }
  };

  // Sign in with email & password and verify expected role (if specified)
  const loginUser = async (email, password, expectedRole = null) => {
    setAuthError("");
    isAuthenticatingRef.current = true;
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      const verifiedUser = await syncUserProfile(expectedRole);
      if (!verifiedUser) {
        throw new Error(
          expectedRole
            ? `Access denied: ${expectedRole} account required.`
            : "Account verification failed."
        );
      }
      return verifiedUser;
    } finally {
      isAuthenticatingRef.current = false;
      setLoading(false);
    }
  };

  const signInWithGoogle = async (role = "buyer") => {
    setAuthError("");
    isAuthenticatingRef.current = true;
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      await signInWithPopup(auth, provider);
      // Firebase authenticates the identity; the backend creates or retrieves its app profile.
      const profileResponse = await registerGoogleUserApi(role);
      if (profileResponse.user?.role !== role) {
        const actualLabel =
          profileResponse.user?.role === "owner" ? "Owner" : "Buyer";
        throw new Error(
          `This account is registered as a ${actualLabel}. Select ${actualLabel} to continue.`
        );
      }

      const verifiedUser = await syncUserProfile(role);
      if (!verifiedUser) {
        throw new Error("Account verification failed.");
      }
      return verifiedUser;
    } catch (error) {
      if (auth.currentUser) {
        await signOut(auth);
        setUser(null);
        setWishlistIds([]);
      }
      throw error;
    } finally {
      isAuthenticatingRef.current = false;
      setLoading(false);
    }
  };

  const logoutUser = async () => {
    await signOut(auth);
    setUser(null);
    setWishlistIds([]);
    setAuthError("");
  };

  const toggleWishlist = async (propertyId) => {
    if (!user || user.role !== "buyer") {
      return { requiresAuth: true };
    }

    const isSaved = wishlistIds.includes(propertyId);
    if (isSaved) {
      await removeFromWishlistApi(propertyId);
      setWishlistIds((prev) => prev.filter((id) => id !== propertyId));
      return { saved: false };
    }

    await addToWishlistApi(propertyId);
    setWishlistIds((prev) => [...prev, propertyId]);
    return { saved: true };
  };

  const refreshWishlist = () => loadWishlistForBuyer(user);

  const owner = user?.role === "owner" ? user : null;
  const buyer = user?.role === "buyer" ? user : null;

  const value = {
    user,
    owner,
    buyer,
    setUser,
    setOwner: setUser,
    loading,
    authError,
    setAuthError,
    wishlistIds,
    wishlistCount: wishlistIds.length,
    toggleWishlist,
    refreshWishlist,
    registerUser,
    loginUser,
    signInWithGoogle,
    logoutUser,
    refreshUserProfile: () => syncUserProfile(),
    // Backward-compatible aliases for existing Owner components
    registerOwner: (formData) => registerUser(formData, "owner"),
    loginOwner: (email, password) => loginUser(email, password, "owner"),
    logoutOwner: logoutUser,
    refreshOwnerProfile: () => syncUserProfile("owner"),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
