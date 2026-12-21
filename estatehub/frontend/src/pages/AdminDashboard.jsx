// Provides admin sign-in and tools to review listings and manage property reports.
import { useEffect, useState } from "react";
import {
  ShieldCheck,
  Building2,
  CheckCircle2,
  XCircle,
  Clock,
  LogOut,
  RefreshCw,
  Loader2,
  MapPin,
  User,
} from "lucide-react";
import {
  adminLoginApi,
  getAdminPropertiesApi,
  reviewPropertyApi,
} from "../services/adminService";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import SearchBar from "../components/SearchBar";
import LoadingSpinner from "../components/LoadingSpinner";
import EmptyState from "../components/EmptyState";
import ToastNotification from "../components/ToastNotification";

const ADMIN_TOKEN_KEY = "estatehub_admin_token";

function AdminDashboard() {
  const [adminToken, setAdminToken] = useState(
    () => sessionStorage.getItem(ADMIN_TOKEN_KEY) || ""
  );
  const [loginId, setLoginId] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [actionId, setActionId] = useState("");

  const [rejectModalProperty, setRejectModalProperty] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [toast, setToast] = useState({ type: "", message: "" });

  const loadProperties = async (tokenToUse = adminToken) => {
    if (!tokenToUse) return;
    setLoading(true);
    try {
      const data = await getAdminPropertiesApi(tokenToUse);
      setProperties(data.properties || []);
    } catch (error) {
      if (error.response?.status === 401) {
        sessionStorage.removeItem(ADMIN_TOKEN_KEY);
        setAdminToken("");
      }
      setToast({
        type: "error",
        message: error.response?.data?.message || "Failed to load properties.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (adminToken) {
      loadProperties(adminToken);
    }
  }, [adminToken]);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginId.trim() || !loginPassword) {
      setToast({ type: "error", message: "Enter Admin ID and password." });
      return;
    }

    setLoginLoading(true);
    try {
      const data = await adminLoginApi(loginId.trim(), loginPassword);
      sessionStorage.setItem(ADMIN_TOKEN_KEY, data.token);
      setAdminToken(data.token);
      setLoginPassword("");
      setToast({ type: "success", message: "Logged in as Administrator." });
    } catch (error) {
      setToast({
        type: "error",
        message: error.response?.data?.message || "Invalid admin credentials.",
      });
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    setAdminToken("");
    setProperties([]);
  };

  const handleApprove = async (propertyId) => {
    setActionId(propertyId);
    try {
      const data = await reviewPropertyApi(adminToken, propertyId, "approved", "");
      setProperties((prev) =>
        prev.map((item) =>
          item.id === propertyId
            ? { ...item, ...data.property }
            : item
        )
      );
      setToast({ type: "success", message: "Property approved and updated in Firestore." });
    } catch (error) {
      setToast({
        type: "error",
        message: error.response?.data?.message || "Failed to approve property.",
      });
    } finally {
      setActionId("");
    }
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectModalProperty) return;

    const propertyId = rejectModalProperty.id;
    setActionId(propertyId);
    try {
      const data = await reviewPropertyApi(
        adminToken,
        propertyId,
        "rejected",
        rejectionReason
      );
      setProperties((prev) =>
        prev.map((item) =>
          item.id === propertyId
            ? { ...item, ...data.property }
            : item
        )
      );
      setRejectModalProperty(null);
      setRejectionReason("");
      setToast({ type: "success", message: "Property rejected and updated in Firestore." });
    } catch (error) {
      setToast({
        type: "error",
        message: error.response?.data?.message || "Failed to reject property.",
      });
    } finally {
      setActionId("");
    }
  };

  const formatPrice = (price) => {
    if (typeof price !== "number") return "N/A";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  // Admin Login Screen
  if (!adminToken) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4 py-10">
        <ToastNotification
          type={toast.type}
          message={toast.message}
          onClose={() => setToast({ type: "", message: "" })}
        />

        <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-sm p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 rounded-lg bg-[#172554] text-white">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#172554]">EstateHub Admin</h1>
              <p className="text-sm text-slate-500">Property Approval Portal</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-id" className="block text-sm font-medium text-slate-700 mb-1">
                Admin ID
              </label>
              <input
                id="admin-id"
                type="text"
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="Enter Admin ID"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-slate-700 mb-1">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter Admin Password"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-2.5 px-4 rounded-lg bg-[#172554] text-white text-sm font-semibold hover:bg-[#1e3a8a] disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
            >
              {loginLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loginLoading ? "Signing In..." : "Sign In as Admin"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const totalCount = properties.length;
  const pendingCount = properties.filter((p) => p.approvalStatus === "pending").length;
  const approvedCount = properties.filter((p) => p.approvalStatus === "approved").length;
  const rejectedCount = properties.filter((p) => p.approvalStatus === "rejected").length;

  const filteredProperties = properties.filter((property) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      property.title?.toLowerCase().includes(query) ||
      property.city?.toLowerCase().includes(query) ||
      property.ownerName?.toLowerCase().includes(query);
    const matchesStatus =
      filterStatus === "all" || property.approvalStatus === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <ToastNotification
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ type: "", message: "" })}
      />

      {/* Top Navbar */}
      <header className="h-16 bg-[#172554] text-white px-4 sm:px-8 flex items-center justify-between sticky top-0 z-20">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-[#2563EB]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold leading-none">
              EstateHub Admin
            </h1>
            <p className="text-[11px] text-blue-200">Property Listing Review</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => loadProperties()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-medium cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Listings" value={totalCount} icon={Building2} color="primary" />
          <StatCard title="Pending Review" value={pendingCount} icon={Clock} color="warning" />
          <StatCard title="Approved" value={approvedCount} icon={CheckCircle2} color="success" />
          <StatCard title="Rejected" value={rejectedCount} icon={XCircle} color="error" />
        </div>

        {/* Search & Status Tabs */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search by property title, city, or owner..."
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {["all", "pending", "approved", "rejected"].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setFilterStatus(status)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                  filterStatus === status
                    ? "bg-[#172554] text-white"
                    : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-50"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Listings */}
        {loading ? (
          <LoadingSpinner message="Loading property listings..." />
        ) : filteredProperties.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No properties found"
            description="No property listings match your current filter."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredProperties.map((property) => (
              <div
                key={property.id}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs flex flex-col"
              >
                <div className="relative h-44 bg-slate-100">
                  <img
                    src={property.imageUrl || "https://placehold.co/600x400?text=Property"}
                    alt={property.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = "https://placehold.co/600x400?text=No+Image";
                    }}
                  />
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#172554] text-white">
                      {property.type}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-semibold text-slate-900 line-clamp-1">
                      {property.title}
                    </h3>
                    <StatusBadge status={property.approvalStatus} />
                  </div>

                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    {property.city}, {property.state}
                  </p>

                  <p className="text-xs text-slate-600 mt-1.5 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                    Owner: <span className="font-medium">{property.ownerName}</span>
                  </p>

                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="font-bold text-[#172554]">
                      {formatPrice(property.price)}
                    </span>
                    <span className="text-xs text-slate-500">
                      {property.area} sq ft
                    </span>
                  </div>

                  {property.approvalStatus === "rejected" && property.rejectionReason && (
                    <p className="mt-3 text-xs text-[#DC2626] bg-red-50 border border-red-200 rounded-lg p-2.5">
                      <span className="font-semibold">Reason:</span>{" "}
                      {property.rejectionReason}
                    </p>
                  )}

                  {/* Approve / Reject Actions */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                    <button
                      type="button"
                      disabled={
                        actionId === property.id ||
                        property.approvalStatus === "approved"
                      }
                      onClick={() => handleApprove(property.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#16A34A] text-white text-xs font-semibold hover:bg-green-700 disabled:opacity-50 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={
                        actionId === property.id ||
                        property.approvalStatus === "rejected"
                      }
                      onClick={() => {
                        setRejectModalProperty(property);
                        setRejectionReason(property.rejectionReason || "");
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#DC2626] text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Reject Reason Modal */}
      {rejectModalProperty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <form
            onSubmit={handleConfirmReject}
            className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-lg p-6 space-y-4"
          >
            <div>
              <h3 className="text-base font-semibold text-[#172554]">
                Reject Property Listing
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Provide a reason for rejecting "{rejectModalProperty.title}". The owner will see this message.
              </p>
            </div>

            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g., Please upload a clearer property image and complete address."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectModalProperty(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionId === rejectModalProperty.id}
                className="px-4 py-2 rounded-lg bg-[#DC2626] text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-60 cursor-pointer"
              >
                Confirm Reject
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
