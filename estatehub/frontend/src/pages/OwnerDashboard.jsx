// Summarizes an owner's listing and enquiry activity with links to management pages.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  CheckCircle2,
  Clock,
  XCircle,
  MessageSquare,
  Plus,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getOwnerDashboardApi } from "../services/ownerService";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import LoadingSpinner from "../components/LoadingSpinner";
import EmptyState from "../components/EmptyState";

function OwnerDashboard() {
  const { owner } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getOwnerDashboardApi();
      setDashboard(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Loading dashboard statistics..." />;
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-6 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-[#DC2626] mt-0.5 shrink-0" />
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Could not load dashboard
            </h2>
            <p className="text-sm text-slate-600 mt-1">{error}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadDashboard}
          className="px-3.5 py-2 rounded-lg bg-[#172554] text-white text-sm font-medium hover:bg-[#1e3a8a] cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const stats = dashboard?.stats || {
    totalProperties: 0,
    approvedProperties: 0,
    pendingProperties: 0,
    rejectedProperties: 0,
    totalEnquiries: 0,
  };
  const recentProperties = dashboard?.recentProperties || [];
  const recentEnquiries = dashboard?.recentEnquiries || [];

  const formatPrice = (price) => {
    if (typeof price !== "number") return "N/A";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const formatDate = (isoDate) => {
    if (!isoDate) return "—";
    return new Date(isoDate).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      {/* Welcome header & quick action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#52715d]">
            Owner workspace
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#183f32]">
            Welcome back, {owner?.name || "Owner"}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Monitor your property listings, approval status, and customer enquiries.
          </p>
        </div>

        <Link
          to="/owner/properties/add"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1d5b41] text-white text-sm font-semibold hover:bg-[#287653] shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Property
        </Link>
      </div>

      {/* Statistics cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Properties"
          value={stats.totalProperties}
          icon={Building2}
          color="primary"
        />
        <StatCard
          title="Approved"
          value={stats.approvedProperties}
          icon={CheckCircle2}
          color="success"
        />
        <StatCard
          title="Pending"
          value={stats.pendingProperties}
          icon={Clock}
          color="warning"
        />
        <StatCard
          title="Rejected"
          value={stats.rejectedProperties}
          icon={XCircle}
          color="error"
        />
        <StatCard
          title="Total Enquiries"
          value={stats.totalEnquiries}
          icon={MessageSquare}
          color="blue"
        />
      </div>

      {/* Recent Properties & Recent Enquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Properties */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              Recent Property Listings
            </h3>
            <Link
              to="/owner/properties"
              className="inline-flex items-center gap-1 text-sm font-medium text-[#285c43] hover:underline"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {recentProperties.length === 0 ? (
            <EmptyState
              icon={Building2}
              title="No properties listed yet"
              description="Submit your first property to start tracking approvals and receiving customer enquiries."
              actionLabel="Add Property"
              actionTo="/owner/properties/add"
            />
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200">
              {recentProperties.map((property) => (
                <div
                  key={property.id}
                  className="p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={property.imageUrl || "https://placehold.co/80x60?text=Home"}
                      alt={property.title}
                      className="w-14 h-12 rounded-lg object-cover bg-slate-100 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {property.title}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {property.city}, {property.state} • {formatPrice(property.price)}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={property.approvalStatus} />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Enquiries */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              Recent Customer Enquiries
            </h3>
            <Link
              to="/owner/enquiries"
              className="inline-flex items-center gap-1 text-sm font-medium text-[#285c43] hover:underline"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {recentEnquiries.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="No customer enquiries yet"
              description="Enquiries from interested buyers or tenants will appear here once your properties are approved."
            />
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200">
              {recentEnquiries.map((enquiry) => (
                <div
                  key={enquiry.id}
                  className="p-4 flex items-start justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {enquiry.customerName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {enquiry.propertyTitle} • {formatDate(enquiry.createdAt)}
                    </p>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-1">
                      {enquiry.message}
                    </p>
                  </div>
                  <StatusBadge status={enquiry.status} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default OwnerDashboard;
