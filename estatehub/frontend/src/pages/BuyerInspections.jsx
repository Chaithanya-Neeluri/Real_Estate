// Lists a buyer's inspection requests and lets them cancel eligible requests.
import { useEffect, useState } from "react";
import { CalendarCheck, Clock } from "lucide-react";
import {
  cancelBuyerInspectionApi,
  getBuyerInspectionsApi,
} from "../services/inspectionService";
import LoadingSpinner from "../components/LoadingSpinner";
import EmptyState from "../components/EmptyState";
import StatusBadge from "../components/StatusBadge";
import ConfirmDialog from "../components/ConfirmDialog";
import ToastNotification from "../components/ToastNotification";

const formatDate = (date) => {
  if (!date) return "Not set";
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function BuyerInspections() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [toast, setToast] = useState({ type: "", message: "" });

  useEffect(() => {
    const loadRequests = async () => {
      try {
        const data = await getBuyerInspectionsApi();
        setRequests(data.requests || []);
      } catch (error) {
        setToast({
          type: "error",
          message:
            error.response?.data?.message ||
            "Failed to load inspection requests.",
        });
      } finally {
        setLoading(false);
      }
    };

    loadRequests();
  }, []);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await cancelBuyerInspectionApi(cancelTarget.id);
      setRequests((prev) =>
        prev.map((item) =>
          item.id === cancelTarget.id ? { ...item, status: "CANCELLED" } : item
        )
      );
      setCancelTarget(null);
      setToast({ type: "success", message: "Inspection request cancelled." });
    } catch (error) {
      setToast({
        type: "error",
        message:
          error.response?.data?.message ||
          "Failed to cancel inspection request.",
      });
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading your inspection requests..." />;
  }

  return (
    <div className="mx-auto my-6 max-w-7xl space-y-6 rounded-2xl bg-[#e7edf7] p-4 sm:p-6 lg:px-8">
      <ToastNotification
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ type: "", message: "" })}
      />

      <div>
        <h1 className="text-xl font-bold text-[#183f32]">
          My Inspection Requests
        </h1>
        <p className="text-sm text-slate-500">
          Track requested property visits and owner responses.
        </p>
      </div>

      {requests.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No inspection requests yet"
          description="Open a property and select I'm Interested to request a visit."
          actionLabel="Browse Properties"
          actionTo="/explore"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {requests.map((request) => (
            <div
              key={request.id}
              className="bg-white rounded-xl border border-slate-200 p-5 space-y-4"
            >
              <div className="flex items-start gap-3">
                <img
                  src={
                    request.propertyImage ||
                    "https://placehold.co/120x90?text=Property"
                  }
                  alt={request.propertyTitle}
                  className="w-24 h-20 rounded-lg object-cover bg-slate-100"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-sm font-semibold text-slate-900 truncate">
                      {request.propertyTitle}
                    </h2>
                    <StatusBadge status={request.status} />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {request.propertyLocation}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <p className="text-xs text-slate-500">Requested Date</p>
                  <p className="font-medium text-slate-800 mt-1">
                    {formatDate(request.requestedDate)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <p className="text-xs text-slate-500">Requested Slot</p>
                  <p className="font-medium text-slate-800 mt-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {request.requestedSlot}
                  </p>
                </div>
              </div>

              {request.status === "ACCEPTED" && (
                <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-sm text-green-800">
                  Confirmed for {formatDate(request.confirmedDate)} at{" "}
                  {request.confirmedSlot}
                </div>
              )}

              {request.status === "REJECTED" && request.rejectionReason && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-[#DC2626]">
                  {request.rejectionReason}
                </div>
              )}

              {request.status === "PENDING" && (
                <button
                  type="button"
                  onClick={() => setCancelTarget(request)}
                  className="px-3.5 py-2 rounded-lg border border-red-200 text-sm font-medium text-[#DC2626] hover:bg-red-50 cursor-pointer"
                >
                  Cancel Request
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        title="Cancel Inspection Request"
        message={`Cancel your request for "${cancelTarget?.propertyTitle}"?`}
        confirmLabel="Cancel Request"
        loading={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}

export default BuyerInspections;
