// Loads and filters an owner's listings and coordinates their deletion.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  Plus,
  X,
  MapPin,
  BedDouble,
  Bath,
  Maximize2,
  AlertCircle,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  getMyPropertiesApi,
  deletePropertyApi,
} from "../services/propertyService";
import SearchBar from "../components/SearchBar";
import StatusBadge from "../components/StatusBadge";
import ConfirmDialog from "../components/ConfirmDialog";
import LoadingSpinner from "../components/LoadingSpinner";
import EmptyState from "../components/EmptyState";
import ToastNotification from "../components/ToastNotification";

const FILTER_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

function MyProperties() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [propertyToDelete, setPropertyToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState({ type: "", message: "" });

  const loadProperties = async () => {
    setLoading(true);
    try {
      const data = await getMyPropertiesApi();
      setProperties(data.properties || []);
    } catch (error) {
      setToast({
        type: "error",
        message: error.response?.data?.message || "Failed to load properties.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProperties();
  }, []);

  const handleConfirmDelete = async () => {
    if (!propertyToDelete) return;
    setDeleting(true);
    try {
      await deletePropertyApi(propertyToDelete.id);
      setProperties((prev) =>
        prev.filter((item) => item.id !== propertyToDelete.id)
      );
      setToast({ type: "success", message: "Property deleted successfully." });
      setPropertyToDelete(null);
    } catch (error) {
      setToast({
        type: "error",
        message: error.response?.data?.message || "Failed to delete property.",
      });
    } finally {
      setDeleting(false);
    }
  };

  // Filter properties by search query (title or location) and approval status
  const filteredProperties = properties.filter((property) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      property.title?.toLowerCase().includes(query) ||
      property.city?.toLowerCase().includes(query) ||
      property.state?.toLowerCase().includes(query) ||
      property.address?.toLowerCase().includes(query);

    const matchesStatus =
      statusFilter === "all" || property.approvalStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const formatPrice = (price) => {
    if (typeof price !== "number") return "N/A";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  if (loading) {
    return <LoadingSpinner message="Loading your properties..." />;
  }

  return (
    <div className="space-y-6">
      <ToastNotification
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ type: "", message: "" })}
      />

      {/* Page Header & Add Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Submitted Properties ({properties.length})
          </h2>
          <p className="text-sm text-slate-600">
            Manage your listings and track administrator approval status.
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

      {/* Search & Filter Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by property title, city, state, or address..."
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="sm:w-52 px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          aria-label="Filter by approval status"
        >
          {FILTER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Properties Grid or Empty State */}
      {properties.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No properties yet"
          description="You haven't submitted any properties yet. Add your first property to get started."
          actionLabel="Add Property"
          actionTo="/owner/properties/add"
        />
      ) : filteredProperties.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No matching properties"
          description="Try clearing your search or selecting a different approval status filter."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearchQuery("");
            setStatusFilter("all");
          }}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Property</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Approval status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredProperties.map((property) => (
                  <tr key={property.id} className="hover:bg-[#f7faf7]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={property.imageUrl || "https://placehold.co/96x72?text=Home"}
                          alt=""
                          className="h-12 w-16 shrink-0 rounded-lg bg-slate-100 object-cover"
                          onError={(event) => {
                            event.currentTarget.src =
                              "https://placehold.co/96x72?text=Home";
                          }}
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900">
                            {property.title}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-500">
                            <MapPin className="h-3 w-3 shrink-0" />
                            {property.city}, {property.state}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700">
                      {formatPrice(property.price)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={property.approvalStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedProperty(property)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                        <Link
                          to={`/owner/properties/edit/${property.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => setPropertyToDelete(property)}
                          aria-label={`Delete ${property.title}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-100 px-2.5 py-1.5 text-xs font-medium text-[#c94f4a] hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="border-t border-slate-100 px-4 py-2.5 text-xs text-slate-500">
            Showing {filteredProperties.length}{" "}
            {filteredProperties.length === 1 ? "property" : "properties"}
          </p>
        </div>
      )}

      {/* View Property Details Modal */}
      {selectedProperty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="w-full max-w-2xl bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[#172554]">
                {selectedProperty.title}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedProperty(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Close details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <img
                src={selectedProperty.imageUrl}
                alt={selectedProperty.title}
                className="w-full h-60 object-cover rounded-lg bg-slate-100"
                onError={(e) => {
                  e.currentTarget.src = "https://placehold.co/600x400?text=No+Image";
                }}
              />

              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#172554] text-white">
                  {selectedProperty.type}
                </span>
                <StatusBadge status={selectedProperty.approvalStatus} />
                <StatusBadge status={selectedProperty.status || "Available"} />
              </div>

              <p className="text-xl font-bold text-[#172554]">
                {formatPrice(selectedProperty.price)}
              </p>

              <div className="grid grid-cols-3 gap-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-sm">
                <div className="flex items-center gap-2 text-slate-700">
                  <Maximize2 className="w-4 h-4 text-slate-400" />
                  <span>{selectedProperty.area} sq ft</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <BedDouble className="w-4 h-4 text-slate-400" />
                  <span>{selectedProperty.bedrooms} Beds</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Bath className="w-4 h-4 text-slate-400" />
                  <span>{selectedProperty.bathrooms} Baths</span>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Location
                </p>
                <p className="text-sm text-slate-700 flex items-start gap-1.5">
                  <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                  <span>
                    {selectedProperty.address}, {selectedProperty.city},{" "}
                    {selectedProperty.state}
                  </span>
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Description
                </p>
                <p className="text-sm text-slate-700 whitespace-pre-line">
                  {selectedProperty.description}
                </p>
              </div>

              {selectedProperty.approvalStatus === "rejected" &&
                selectedProperty.rejectionReason && (
                  <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-[#DC2626] shrink-0 mt-0.5" />
                    <div className="text-sm text-[#DC2626]">
                      <p className="font-semibold">Admin Rejection Reason</p>
                      <p className="mt-0.5">{selectedProperty.rejectionReason}</p>
                    </div>
                  </div>
                )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(propertyToDelete)}
        title="Delete Property"
        message={`Are you sure you want to delete "${propertyToDelete?.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPropertyToDelete(null)}
      />
    </div>
  );
}

export default MyProperties;
