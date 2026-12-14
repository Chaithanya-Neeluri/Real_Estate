function StatusBadge({ status }) {
  const normalized = (status || "").toLowerCase();

  const styles = {
    approved: "bg-green-50 text-[#16A34A] border-green-200",
    available: "bg-green-50 text-[#16A34A] border-green-200",
    pending: "bg-amber-50 text-[#F59E0B] border-amber-200",
    rejected: "bg-red-50 text-[#DC2626] border-red-200",
    new: "bg-blue-50 text-[#2563EB] border-blue-200",
    contacted: "bg-amber-50 text-[#F59E0B] border-amber-200",
    closed: "bg-slate-100 text-slate-600 border-slate-200",
  };

  const labels = {
    approved: "Approved",
    available: "Available",
    pending: "Pending",
    rejected: "Rejected",
    new: "New",
    contacted: "Contacted",
    closed: "Closed",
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
