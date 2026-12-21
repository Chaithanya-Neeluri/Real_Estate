// Renders an owner-managed property row with status, edit, view, and delete actions.
import { Link } from "react-router-dom";
import { MapPin, Maximize2, Eye, Pencil, Trash2, AlertCircle } from "lucide-react";
import StatusBadge from "./StatusBadge";

const approvalHelpText = {
  pending: "Waiting for admin approval.",
  approved: "Approved and visible to customers.",
  rejected: "Rejected by the administrator.",
};

function PropertyCard({ property, onView, onDelete }) {
  const formatPrice = (price) => {
    if (typeof price !== "number") return "N/A";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs flex flex-col">
      {/* Property image */}
      <div className="relative h-48 bg-slate-100">
        <img
          src={property.imageUrl || "https://placehold.co/600x400?text=Property"}
          alt={property.title}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.currentTarget.src = "https://placehold.co/600x400?text=No+Image";
          }}
        />
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#172554] text-white">
            {property.type}
          </span>
          <StatusBadge status={property.status || "Available"} />
        </div>
      </div>

      {/* Card body */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900 line-clamp-1">
            {property.title}
          </h3>
          <StatusBadge status={property.approvalStatus} />
        </div>

        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">
            {property.city}, {property.state}
          </span>
        </p>

        <div className="mt-3 flex items-center justify-between text-sm">
          <span className="font-bold text-[#172554]">
            {formatPrice(property.price)}
          </span>
          <span className="text-slate-600 flex items-center gap-1 text-xs">
            <Maximize2 className="w-3.5 h-3.5" />
            {property.area} sq ft
          </span>
        </div>

        {/* Approval tracking message */}
        <p className="text-xs text-slate-500 mt-3 pt-3 border-t border-slate-100">
          {approvalHelpText[property.approvalStatus] || "Status unavailable."}
        </p>

        {/* Rejection reason when rejected */}
        {property.approvalStatus === "rejected" && property.rejectionReason && (
          <div className="mt-2 p-2.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
            <p className="text-xs text-[#DC2626]">
              <span className="font-semibold">Reason:</span> {property.rejectionReason}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onView(property)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            View
          </button>
          <Link
            to={`/owner/properties/edit/${property.id}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-medium hover:bg-blue-700"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit
          </Link>
          <button
            type="button"
            onClick={() => onDelete(property)}
            className="inline-flex items-center justify-center p-2 rounded-lg border border-red-200 text-[#DC2626] hover:bg-red-50 cursor-pointer"
            aria-label={`Delete ${property.title}`}
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default PropertyCard;
