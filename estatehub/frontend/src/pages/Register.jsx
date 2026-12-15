import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Building2, Eye, EyeOff, Home, Loader2, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import ToastNotification from "../components/ToastNotification";
import GoogleSignInButton from "../components/GoogleSignInButton";

function Register({ defaultRole = "buyer" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    user,
    loading: authLoading,
    registerUser,
    loginWithGoogle,
  } = useAuth();

  const [role, setRole] = useState(defaultRole);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [toast, setToast] = useState({ type: "", message: "" });

  const fromLocation = location.state?.from;
  const fromPath = fromLocation
    ? `${fromLocation.pathname || ""}${fromLocation.search || ""}`
    : "";

  const getDestination = (signedInRole) => {
    if (signedInRole === "owner") {
      return "/owner/dashboard";
    }
    return fromPath && !fromPath.startsWith("/owner") ? fromPath : "/";
  };

  if (!authLoading && user) {
    return <Navigate to={getDestination(user.role)} replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim() || formData.name.trim().length < 2) {
      newErrors.name = "Full name must be at least 2 characters.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = "Enter a valid email address.";
    }

    const phoneRegex = /^[0-9]{10,15}$/;
    if (!phoneRegex.test(formData.phone.trim())) {
      newErrors.phone = "Enter a valid 10 to 15 digit phone number.";
    }

    if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters.";
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const created = await registerUser(formData, role);
      navigate(getDestination(created?.role || role), { replace: true });
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Registration failed. Please try again.";
      setToast({ type: "error", message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleRegister = async () => {
    setGoogleLoading(true);
    try {
      const created = await loginWithGoogle(role);
      navigate(getDestination(created?.role || role), { replace: true });
    } catch (error) {
      if (error?.code !== "auth/popup-closed-by-user") {
        const message =
          error?.code === "auth/operation-not-allowed"
            ? "Google Sign-In is not enabled in Firebase Console yet."
            : error.response?.data?.message ||
              error.message ||
              "Google sign-up failed.";
        setToast({ type: "error", message });
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4 py-10">
      <ToastNotification
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ type: "", message: "" })}
      />

      <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-sm p-8">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/" className="p-2.5 rounded-lg bg-[#172554] text-white">
            <Building2 className="w-6 h-6" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-[#172554]">EstateHub</h1>
            <p className="text-sm text-slate-500">
              {role === "buyer"
                ? "Create a Buyer / Tenant Account"
                : "Create an Owner Account"}
            </p>
          </div>
        </div>

        {/* Account Role Selector */}
        <div className="mb-5">
          <p className="text-xs font-medium text-slate-600 mb-2">Account Type</p>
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
            <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">
              Full Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="Rahul Kumar"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
            />
            {errors.name && <p className="text-xs text-[#DC2626] mt-1">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
            />
            {errors.email && <p className="text-xs text-[#DC2626] mt-1">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-1">
              Phone Number
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              placeholder="9876543210"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
            />
            {errors.phone && <p className="text-xs text-[#DC2626] mt-1">{errors.phone}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimum 6 characters"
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

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter your password"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent"
            />
            {errors.confirmPassword && (
              <p className="text-xs text-[#DC2626] mt-1">{errors.confirmPassword}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting || googleLoading}
            className="w-full py-2.5 px-4 rounded-lg bg-[#172554] text-white text-sm font-semibold hover:bg-[#1e3a8a] disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitting
              ? "Creating Account..."
              : `Register as ${role === "buyer" ? "Buyer" : "Owner"}`}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="flex-1 h-px bg-slate-200" />
          <span className="text-xs font-medium uppercase text-slate-400">or</span>
          <div className="flex-1 h-px bg-slate-200" />
        </div>

        <GoogleSignInButton
          onClick={handleGoogleRegister}
          loading={googleLoading}
          label={`Sign up with Google (${role === "buyer" ? "Buyer" : "Owner"})`}
        />

        <p className="text-sm text-center text-slate-600 mt-6">
          Already have an account?{" "}
          <Link
            to={role === "owner" ? "/owner/login" : "/login"}
            state={location.state}
            className="text-[#2563EB] font-medium hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
