// Loads and saves owner account details and provides account sign-out.
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Mail, Phone, ShieldCheck, LogOut, Loader2, Save } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { updateOwnerProfileApi } from "../services/ownerService";
import ToastNotification from "../components/ToastNotification";

function OwnerProfile() {
  const navigate = useNavigate();
  const { owner, refreshOwnerProfile, logoutOwner } = useAuth();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ type: "", message: "" });

  useEffect(() => {
    if (owner) {
      setName(owner.name || "");
      setPhone(owner.phone || "");
    }
  }, [owner]);

  const validate = () => {
    const newErrors = {};
    if (!name.trim() || name.trim().length < 2) {
      newErrors.name = "Full name must be at least 2 characters.";
    }
    const phoneRegex = /^[0-9]{10,15}$/;
    if (!phoneRegex.test(phone.trim())) {
      newErrors.phone = "Enter a valid 10 to 15 digit phone number.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      await updateOwnerProfileApi({
        name: name.trim(),
        phone: phone.trim(),
      });
      await refreshOwnerProfile();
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
    await logoutOwner();
    navigate("/owner/login", { replace: true });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <ToastNotification
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ type: "", message: "" })}
      />

      {/* Profile Header Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#172554] text-white flex items-center justify-center text-xl font-bold shrink-0">
            {owner?.name ? owner.name.charAt(0).toUpperCase() : <User className="w-6 h-6" />}
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#172554]">{owner?.name}</h2>
            <p className="text-sm text-slate-500">{owner?.email}</p>
            <span className="inline-flex items-center gap-1 mt-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-[#2563EB] border border-blue-200">
              <ShieldCheck className="w-3.5 h-3.5" />
              Role: {owner?.role || "owner"}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-red-200 text-sm font-medium text-[#DC2626] hover:bg-red-50 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>

      {/* Edit Profile Form */}
      <form
        onSubmit={handleSave}
        className="bg-white rounded-xl border border-slate-200 p-6 space-y-5"
        noValidate
      >
        <div>
          <h3 className="text-base font-semibold text-[#172554]">
            Account Information
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            You can update your name and phone number. Email and account role cannot be modified.
          </p>
        </div>

        <div>
          <label htmlFor="profile-name" className="block text-sm font-medium text-slate-700 mb-1">
            Owner Name
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
              }}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>
          {errors.name && <p className="text-xs text-[#DC2626] mt-1">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="profile-email" className="block text-sm font-medium text-slate-700 mb-1">
            Email Address (Read-only)
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
            <input
              id="profile-email"
              type="email"
              value={owner?.email || ""}
              disabled
              className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-500 cursor-not-allowed"
            />
          </div>
        </div>

        <div>
          <label htmlFor="profile-phone" className="block text-sm font-medium text-slate-700 mb-1">
            Phone Number
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
            <input
              id="profile-phone"
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
              }}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>
          {errors.phone && <p className="text-xs text-[#DC2626] mt-1">{errors.phone}</p>}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#172554] text-white text-sm font-semibold hover:bg-[#1e3a8a] disabled:opacity-60 cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saving ? "Saving Changes..." : "Save Profile Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default OwnerProfile;
