import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Building2, Eye, EyeOff, Home, Loader2, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ToastNotification from "../components/ToastNotification";
import GoogleSignInButton from "../components/GoogleSignInButton";

function Login({ defaultRole = "buyer" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    user,
    loading: authLoading,
    authError,
    setAuthError,
    loginUser,
    loginWithGoogle,
  } = useAuth();

  const [role, setRole] = useState(defaultRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [toast, setToast] = useState({ type: "", message: "" });

  const fromLocation = location.state?.from;
  const fromPath = fromLocation
    ? `${fromLocation.pathname || ""}${fromLocation.search || ""}`
    : "";

  const getDestination = (loggedInRole) => {
    if (loggedInRole === "owner") {
      return fromPath.startsWith("/owner") ? fromPath : "/owner/dashboard";
    }
    return fromPath && !fromPath.startsWith("/owner") ? fromPath : "/";
  };

  if (!authLoading && user) {
    return <Navigate to={getDestination(user.role)} replace />;
  }

  const validateForm = () => {
    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      newErrors.email = "Enter a valid email address.";
    }
    if (!password) {
      newErrors.password = "Password is required.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const getFriendlyAuthError = (error) => {
    const code = error?.code;
    if (
      code === "auth/invalid-credential" ||
      code === "auth/wrong-password" ||
      code === "auth/user-not-found"
    ) {
      return "Invalid email or password.";
    }
    if (code === "auth/too-many-requests") {
      return "Too many failed attempts. Please try again later.";
    }
    if (code === "auth/operation-not-allowed") {
      return "Google Sign-In is not enabled in Firebase Console yet.";
    }
    return error?.response?.data?.message || error?.message || "Login failed.";
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setAuthError("");
    try {
      const signedInUser = await loginWithGoogle(role);
      navigate(getDestination(signedInRole(signedInUser)), { replace: true });
    } catch (error) {
      if (error?.code !== "auth/popup-closed-by-user") {
        setToast({ type: "error", message: getFriendlyAuthError(error) });
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const signedInRole = (signedInUser) => signedInUser?.role || role;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    setAuthError("");
    try {
      const signedInUser = await loginUser(email, password, role);
      navigate(getDestination(signedInRole(signedInUser)), { replace: true });
    } catch (error) {
      setToast({ type: "error", message: getFriendlyAuthError(error) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4 py-10">
      <ToastNotification
        type={toast.type || (authError ? "error" : "")}
        message={toast.message || authError}
        onClose={() => {
          setToast({ type: "", message: "" });
          setAuthError("");
        }}
      />

      <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-sm p-8">
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[#172554] text-white">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#172554]">EstateHub</h1>
              <p className="text-sm text-slate-500">
                {role === "buyer" ? "Buyer / Tenant Sign In" : "Owner Portal Sign In"}
              </p>
            </div>
          </Link>
        </div>

        {/* Account Role Selector */}
        <div className="mb-5">
          <p className="text-xs font-medium text-slate-600 mb-2">Sign in as</p>
          <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setRole("buyer")}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                role === "buyer"
                  ? "bg-[#172554] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <User className="w-3.5 h-3.5" />
              Buyer / Tenant
            </button>
            <button
              type="button"
              onClick={() => setRole("owner")}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                role === "owner"
                  ? "bg-[#172554] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              Property Owner
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
              }}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
            />
            {errors.email && <p className="text-xs text-[#DC2626] mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: "" }));
                }}
                placeholder="Enter your password"
                className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-[#DC2626] mt-1">{errors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting || googleLoading}
            className="w-full py-2.5 px-4 rounded-lg bg-[#172554] text-white text-sm font-semibold hover:bg-[#1e3a8a] disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitting
              ? "Signing In..."
              : `Sign In as ${role === "buyer" ? "Buyer" : "Owner"}`}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="flex-1 h-px bg-slate-200" />
          <span className="text-xs font-medium uppercase text-slate-400">or</span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        <GoogleSignInButton
          onClick={handleGoogleLogin}
          loading={googleLoading}
          label={`Sign in with Google (${role === "buyer" ? "Buyer" : "Owner"})`}
        />

        <p className="text-sm text-center text-slate-600 mt-6">
          New to EstateHub?{" "}
          <Link
            to={role === "owner" ? "/owner/register" : "/register"}
            state={location.state}
            className="text-[#2563EB] font-medium hover:underline"
          >
            Create an account
          </Link>
        </p>

        <p className="text-xs text-center text-slate-500 mt-3">
          <Link to="/" className="hover:text-[#2563EB] hover:underline">
            Browse approved properties without signing in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
