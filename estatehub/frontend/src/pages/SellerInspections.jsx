// Lets owners review incoming inspection requests and accept or reject them.
import { useEffect, useState } from "react";
import { CalendarCheck, Clock, Mail, Phone, User } from "lucide-react";
import {
  acceptSellerInspectionApi,
  getSellerInspectionsApi,
  rejectSellerInspectionApi,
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

function SellerInspections() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState("");
  const [acceptTarget, setAcceptTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [toast, setToast] = useState({ type: "", message: "" });

  useEffect(() => {
    const loadRequests = async () => {
      try {
        const data = await getSellerInspectionsApi();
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

  const handleAccept = async () => {
    if (!acceptTarget) return;
    setActionId(acceptTarget.id);
    try {
      const data = await acceptSellerInspectionApi(acceptTarget.id);
      setRequests((prev) =>
        prev.map((item) =>
          item.id === acceptTarget.id ? { ...item, ...data.request } : item
        )
      );
      setAcceptTarget(null);
      setToast({ type: "success", message: "Inspection request accepted." });
    } catch (error) {
      setToast({
        type: "error",
        message:
          error.response?.data?.message ||
          "Failed to accept inspection request.",
      });
    } finally {
      setActionId("");
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setActionId(rejectTarget.id);
    try {
      const data = await rejectSellerInspectionApi(rejectTarget.id, {
        rejectionReason,
      });
      setRequests((prev) =>
        prev.map((item) =>
          item.id === rejectTarget.id ? { ...item, ...data.request } : item
        )
      );
      setRejectTarget(null);
      setRejectionReason("");
      setToast({ type: "success", message: "Inspection request rejected." });
    } catch (error) {
      setToast({
        type: "error",
        message:
          error.response?.data?.message ||
          "Failed to reject inspection request.",
      });
    } finally {
      setActionId("");
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading inspection requests..." />;
  }

  return (
    <div className="space-y-6">
      <ToastNotification
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ type: "", message: "" })}
      />

      <div>
        <h1 className="text-xl font-bold text-slate-900">
          Inspection Requests
        </h1>
        <p className="text-sm text-slate-600">
          Review buyer requests for your property listings.
        </p>
      </div>

      {requests.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title="No inspection requests"
          description="Requests from interested buyers will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {requests.map((request) => (
            <div
              key={request.id}
              className="bg-white rounded-xl border border-slate-200 p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    {request.propertyTitle}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    {request.propertyLocation}
                  </p>
                </div>
                <StatusBadge status={request.status} />
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 space-y-2 text-sm">
                <p className="flex items-center gap-2 text-slate-700">
                  <User className="w-4 h-4 text-slate-400" />
                  {request.buyerName || "Buyer"}
                </p>
                <p className="flex items-center gap-2 text-slate-700">
                  <Phone className="w-4 h-4 text-slate-400" />
                  {request.buyerPhone || "Phone not provided"}
                </p>
                <p className="flex items-center gap-2 text-slate-700">
                  <Mail className="w-4 h-4 text-slate-400" />
                  {request.buyerEmail || "Email not provided"}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Requested Date</p>
                  <p className="font-medium text-slate-800 mt-1">
                    {formatDate(request.requestedDate)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Requested Slot</p>
                  <p className="font-medium text-slate-800 mt-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {request.requestedSlot}
                  </p>
                </div>
              </div>

              {request.message && (
                <p className="text-sm text-slate-600 bg-white border border-slate-200 rounded-lg p-3">
                  {request.message}
                </p>
              )}

              {request.status === "PENDING" && (
                <div className="flex gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={actionId === request.id}
                    onClick={() => setAcceptTarget(request)}
                    className="flex-1 px-3.5 py-2 rounded-lg bg-[#16A34A] text-white text-sm font-semibold hover:bg-green-700 disabled:opacity-60 cursor-pointer"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    disabled={actionId === request.id}
                    onClick={() => {
                      setRejectTarget(request);
                      setRejectionReason("");
                    }}
                    className="flex-1 px-3.5 py-2 rounded-lg bg-[#DC2626] text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(acceptTarget)}
        title="Accept Inspection Request"
        message={`Confirm the requested visit for "${acceptTarget?.propertyTitle}"?`}
        confirmLabel="Accept Request"
        loading={actionId === acceptTarget?.id}
        onConfirm={handleAccept}
        onCancel={() => setAcceptTarget(null)}
      />

      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <form
            onSubmit={handleReject}
            className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-lg p-6 space-y-4"
          >
            <div>
              <h2 className="text-base font-semibold text-[#172554]">
                Reject Inspection Request
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Optionally explain why this visit cannot be confirmed.
              </p>
            </div>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionId === rejectTarget.id}
                className="px-4 py-2 rounded-lg bg-[#DC2626] text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
              >
                Reject Request
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default SellerInspections;
