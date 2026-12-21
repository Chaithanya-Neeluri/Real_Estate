// Maps a property or request status to a consistently styled label.
function StatusBadge({ status }) {
  const normalized = (status || "").toLowerCase();

  const styles = {
    approved: "bg-green-50 text-[#25825b] border-green-200",
    available: "bg-green-50 text-[#25825b] border-green-200",
    accepted: "bg-green-50 text-[#25825b] border-green-200",
    completed: "bg-green-50 text-[#25825b] border-green-200",
    reviewed: "bg-green-50 text-[#25825b] border-green-200",
    pending: "bg-amber-50 text-[#b77d1d] border-amber-200",
    rescheduled: "bg-[#edf4f0] text-[#37805d] border-[#cfe0d5]",
    rejected: "bg-red-50 text-[#c94f4a] border-red-200",
    cancelled: "bg-slate-100 text-slate-600 border-slate-200",
    sold: "bg-slate-100 text-slate-700 border-slate-300",
    rented: "bg-slate-100 text-slate-700 border-slate-300",
    new: "bg-[#edf4f0] text-[#37805d] border-[#cfe0d5]",
    contacted: "bg-amber-50 text-[#b77d1d] border-amber-200",
    closed: "bg-slate-100 text-slate-600 border-slate-200",
    dismissed: "bg-slate-100 text-slate-600 border-slate-200",
  };

  const labels = {
    approved: "Approved",
    available: "Available",
    accepted: "Accepted",
    completed: "Completed",
    reviewed: "Reviewed",
    pending: "Pending",
    rescheduled: "Rescheduled",
    rejected: "Rejected",
    cancelled: "Cancelled",
    sold: "Sold",
    rented: "Rented",
    new: "New",
    contacted: "Contacted",
    closed: "Closed",
    dismissed: "Dismissed",
  };

  const badgeClass =
    styles[normalized] || "bg-slate-100 text-slate-700 border-slate-200";
  const label = labels[normalized] || status || "Unknown";

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badgeClass}`}
    >
      {label}
    </span>
  );
}

export default StatusBadge;
