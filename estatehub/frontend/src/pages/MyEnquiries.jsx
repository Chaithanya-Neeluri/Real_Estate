// Lists enquiries submitted about an owner's properties and updates their contact status.
import { useEffect, useState } from "react";
import {
  MessageSquare,
  Phone,
  Mail,
  Eye,
  X,
  Building2,
  Calendar,
} from "lucide-react";
import {
  getMyEnquiriesApi,
  updateEnquiryStatusApi,
} from "../services/enquiryService";
import SearchBar from "../components/SearchBar";
import StatusBadge from "../components/StatusBadge";
import LoadingSpinner from "../components/LoadingSpinner";
import EmptyState from "../components/EmptyState";
import ToastNotification from "../components/ToastNotification";

const STATUS_OPTIONS = ["New", "Contacted", "Closed"];

function MyEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [updatingId, setUpdatingId] = useState("");
  const [toast, setToast] = useState({ type: "", message: "" });

  const loadEnquiries = async () => {
    setLoading(true);
    try {
      const data = await getMyEnquiriesApi();
      setEnquiries(data.enquiries || []);
    } catch (error) {
      setToast({
        type: "error",
        message: error.response?.data?.message || "Failed to load enquiries.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnquiries();
  }, []);

  const handleStatusChange = async (enquiryId, newStatus) => {
    setUpdatingId(enquiryId);
    try {
      await updateEnquiryStatusApi(enquiryId, newStatus);
      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === enquiryId ? { ...item, status: newStatus } : item
        )
      );
      if (selectedEnquiry?.id === enquiryId) {
        setSelectedEnquiry((prev) => ({ ...prev, status: newStatus }));
      }
      setToast({
        type: "success",
        message: `Enquiry marked as ${newStatus}.`,
      });
    } catch (error) {
      setToast({
        type: "error",
        message:
          error.response?.data?.message || "Failed to update enquiry status.",
      });
    } finally {
      setUpdatingId("");
    }
  };

  // Search by customer name and filter by status
  const filteredEnquiries = enquiries.filter((enquiry) => {
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !query || enquiry.customerName?.toLowerCase().includes(query);
    const matchesStatus =
      statusFilter === "all" || enquiry.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const formatDate = (isoDate) => {
    if (!isoDate) return "—";
    return new Date(isoDate).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return <LoadingSpinner message="Loading customer enquiries..." />;
  }

  return (
    <div className="space-y-6">
      <ToastNotification
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ type: "", message: "" })}
      />

      {/* Page Header */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Customer Enquiries ({enquiries.length})
        </h2>
        <p className="text-sm text-slate-600">
          View enquiries for your properties, contact customers, and update follow-up status.
        </p>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by customer name..."
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="sm:w-48 px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          aria-label="Filter by enquiry status"
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {/* Enquiries List / Table */}
      {enquiries.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No enquiries yet"
          description="When customers submit enquiries on your approved properties, they will appear here."
        />
      ) : filteredEnquiries.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No matching enquiries"
          description="Try clearing your search or changing the status filter."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearchQuery("");
            setStatusFilter("all");
          }}
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-3.5">Customer</th>
                    <th className="px-5 py-3.5">Interested Property</th>
                    <th className="px-5 py-3.5">Date</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredEnquiries.map((enquiry) => (
                    <tr key={enquiry.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">
                          {enquiry.customerName}
                        </p>
                        <p className="text-xs text-slate-500">{enquiry.email}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">
                          {enquiry.propertyTitle}
                        </p>
                        {enquiry.propertyLocation && (
                          <p className="text-xs text-slate-500">
                            {enquiry.propertyLocation}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(enquiry.createdAt)}
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={enquiry.status}
                          disabled={updatingId === enquiry.id}
                          onChange={(e) =>
                            handleStatusChange(enquiry.id, e.target.value)
                          }
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                          aria-label={`Status for ${enquiry.customerName}`}
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <a
                            href={`tel:${enquiry.phone}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1d5b41] text-white text-xs font-medium hover:bg-[#287653]"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            Call
                          </a>
                          <button
                            type="button"
                            onClick={() => setSelectedEnquiry(enquiry)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden space-y-4">
            {filteredEnquiries.map((enquiry) => (
              <div
                key={enquiry.id}
                className="bg-white rounded-xl border border-slate-200 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {enquiry.customerName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {enquiry.propertyTitle} • {formatDate(enquiry.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={enquiry.status} />
                </div>

                <p className="text-xs text-slate-600 line-clamp-2">
                  {enquiry.message}
                </p>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <a
                    href={`tel:${enquiry.phone}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#1d5b41] text-white text-xs font-medium"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelectedEnquiry(enquiry)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Complete Enquiry Details Modal */}
      {selectedEnquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#172554]">
                Enquiry Details
              </h3>
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Close enquiry details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-base font-bold text-slate-900">
                    {selectedEnquiry.customerName}
                  </p>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(selectedEnquiry.createdAt)}
                  </p>
                </div>
                <StatusBadge status={selectedEnquiry.status} />
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center gap-2 text-slate-700">
                  <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="font-medium">
                    {selectedEnquiry.propertyTitle}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                  <a
                    href={`tel:${selectedEnquiry.phone}`}
                    className="text-[#2563EB] hover:underline"
                  >
                    {selectedEnquiry.phone}
                  </a>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <a
                    href={`mailto:${selectedEnquiry.email}`}
                    className="text-[#2563EB] hover:underline"
                  >
                    {selectedEnquiry.email}
                  </a>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Message
                </p>
                <p className="text-slate-700 bg-white border border-slate-200 rounded-lg p-3.5 whitespace-pre-line">
                  {selectedEnquiry.message}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-200">
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="modal-enquiry-status"
                    className="text-xs font-semibold text-slate-600"
                  >
                    Update Status:
                  </label>
                  <select
                    id="modal-enquiry-status"
                    value={selectedEnquiry.status}
                    disabled={updatingId === selectedEnquiry.id}
                    onChange={(e) =>
                      handleStatusChange(selectedEnquiry.id, e.target.value)
                    }
                    className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <a
                  href={`tel:${selectedEnquiry.phone}`}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#1d5b41] text-white text-xs font-semibold hover:bg-[#287653]"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Contact Customer
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyEnquiries;
