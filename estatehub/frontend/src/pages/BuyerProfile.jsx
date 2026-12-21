// Loads and saves buyer account details and provides account sign-out.
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, LogOut, Mail, Phone, Save, ShieldCheck, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { updateBuyerProfileApi } from "../services/buyerService";
import ToastNotification from "../components/ToastNotification";

function BuyerProfile() {
  const navigate = useNavigate();
  const { buyer, refreshUserProfile, logoutUser } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ type: "", message: "" });

  useEffect(() => {
    setName(buyer?.name || "");
    setPhone(buyer?.phone || "");
  }, [buyer]);

  const handleSave = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = "Full name must be at least 2 characters.";
    }
    if (!/^[0-9]{10,15}$/.test(phone.trim())) {
      nextErrors.phone = "Enter a valid 10 to 15 digit phone number.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      await updateBuyerProfileApi({
        name: name.trim(),
        phone: phone.trim(),
      });
      await refreshUserProfile();
      setToast({ type: "success", message: "Profile updated successfully." });
    } catch (error) {
      setToast({
        type: "error",
        message: error.response?.data?.message || "Failed to update profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    navigate("/login", { replace: true });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 px-4 py-6 sm:px-0">
      <ToastNotification
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ type: "", message: "" })}
      />

      <div className="bg-white rounded-xl border border-slate-200 p-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#172554] text-white flex items-center justify-center text-xl font-bold">
            {buyer?.name ? buyer.name.charAt(0).toUpperCase() : <User />}
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#172554]">{buyer?.name}</h1>
            <p className="text-sm text-slate-500">{buyer?.email}</p>
            <span className="inline-flex items-center gap-1 mt-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-[#2563EB]">
              <ShieldCheck className="w-3.5 h-3.5" />
              Buyer / Tenant
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-red-200 text-sm font-medium text-[#DC2626] hover:bg-red-50 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-xl border border-slate-200 p-6 space-y-5"
        noValidate
      >
        <div>
          <h2 className="text-base font-semibold text-[#172554]">
            Account Information
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Email and account role cannot be changed.
          </p>
        </div>

        <div>
          <label htmlFor="buyer-name" className="block text-sm font-medium text-slate-700 mb-1">
            Full Name
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              id="buyer-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>
          {errors.name && <p className="text-xs text-[#DC2626] mt-1">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="buyer-email" className="block text-sm font-medium text-slate-700 mb-1">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              id="buyer-email"
              value={buyer?.email || ""}
              disabled
              className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-500"
            />
          </div>
        </div>

        <div>
          <label htmlFor="buyer-phone" className="block text-sm font-medium text-slate-700 mb-1">
            Phone Number
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              id="buyer-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>
          {errors.phone && <p className="text-xs text-[#DC2626] mt-1">{errors.phone}</p>}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#172554] text-white text-sm font-semibold hover:bg-[#1e3a8a] disabled:opacity-60 cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default BuyerProfile;
