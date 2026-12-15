import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Flag,
  Heart,
  Loader2,
  MapPin,
  Maximize2,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getBuyerPropertyByIdApi } from "../services/buyerService";
import { createInspectionRequestApi } from "../services/inspectionService";
import { submitPropertyReportApi } from "../services/reportService";
import LoadingSpinner from "../components/LoadingSpinner";
import EmptyState from "../components/EmptyState";
import ToastNotification from "../components/ToastNotification";

const TIME_SLOTS = [
  "09:00 AM - 10:00 AM",
  "10:00 AM - 11:00 AM",
  "11:00 AM - 12:00 PM",
  "02:00 PM - 03:00 PM",
  "04:00 PM - 05:00 PM",
  "05:00 PM - 06:00 PM",
];

const REPORT_REASONS = [
  { value: "INCORRECT_INFO", label: "Incorrect property information" },
  { value: "DUPLICATE_LISTING", label: "Duplicate listing" },
  { value: "SUSPICIOUS_MISLEADING", label: "Suspicious or misleading listing" },
  { value: "UNAVAILABLE_PROPERTY", label: "Unavailable property" },
  { value: "OTHER", label: "Other issue" },
];

const RECENTLY_VIEWED_KEY = "estatehub_recently_viewed";

const getTodayInputValue = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

function PropertyDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, buyer, owner, wishlistIds, toggleWishlist } = useAuth();

  const [property, setProperty] = useState(null);
  const [activeImage, setActiveImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [wishlistBusy, setWishlistBusy] = useState(false);
  const [toast, setToast] = useState({ type: "", message: "" });

  // Inspection request modal state
  const [showInspectionModal, setShowInspectionModal] = useState(false);
  const [requestedDate, setRequestedDate] = useState(getTodayInputValue());
  const [requestedSlot, setRequestedSlot] = useState(TIME_SLOTS[0]);
  const [inspectionMessage, setInspectionMessage] = useState("");
  const [submittingInspection, setSubmittingInspection] = useState(false);
  const [inspectionSubmitted, setInspectionSubmitted] = useState(false);

  // Property report modal state
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0].value);
  const [reportDetails, setReportDetails] = useState("");
  const [submittingReport, setSubmittingReport] = useState(false);

  useEffect(() => {
    const loadProperty = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await getBuyerPropertyByIdApi(id);
        const prop = data.property;
        setProperty(prop);
        const gallery =
          Array.isArray(prop.images) && prop.images.length > 0
            ? prop.images
            : [prop.imageUrl];
        setActiveImage(gallery[0] || "");

        // Save to Recently Viewed list (last 10, deduplicated, latest first)
        try {
          const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
          const prev = raw ? JSON.parse(raw) : [];
          const filtered = Array.isArray(prev)
            ? prev.filter((item) => item.id !== prop.id)
            : [];
          const next = [
            {
              id: prop.id,
              title: prop.title,
              city: prop.city,
              state: prop.state,
              price: prop.price,
              imageUrl: prop.imageUrl,
            },
            ...filtered,
          ].slice(0, 10);
          localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(next));
        } catch {
          // Ignore localStorage quota errors
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Property not found or no longer available."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProperty();
  }, [id]);

  const requireBuyerAuth = () => {
    if (!user) {
      navigate("/login", { state: { from: location } });
      return false;
    }
    if (owner) {
      setToast({
        type: "info",
        message: "Please sign in with a Buyer account to perform buyer actions.",
      });
      return false;
    }
    return true;
  };

  const handleToggleWishlist = async () => {
    if (!requireBuyerAuth()) return;
    setWishlistBusy(true);
    try {
      const result = await toggleWishlist(property.id);
      setToast({
        type: "success",
        message: result.saved
          ? "Property saved to your wishlist."
          : "Property removed from your wishlist.",
      });
    } catch (err) {
      setToast({
        type: "error",
        message: err.response?.data?.message || "Failed to update wishlist.",
      });
    } finally {
      setWishlistBusy(false);
    }
  };

  const handleOpenInterested = () => {
    if (!requireBuyerAuth()) return;
    setInspectionSubmitted(false);
    setShowInspectionModal(true);
  };

  const handleSubmitInspection = async (e) => {
    e.preventDefault();
    if (!requestedDate || !requestedSlot) {
      setToast({
        type: "error",
        message: "Please select both a preferred date and time slot.",
      });
      return;
    }

    setSubmittingInspection(true);
    try {
      await createInspectionRequestApi({
        propertyId: property.id,
        requestedDate,
        requestedSlot,
        message: inspectionMessage,
      });
      setInspectionSubmitted(true);
      setInspectionMessage("");
      setToast({
        type: "success",
        message: "Inspection request sent! Waiting for seller confirmation.",
      });
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message || "Failed to submit inspection request.",
      });
    } finally {
      setSubmittingInspection(false);
    }
  };

  const handleOpenReport = () => {
    if (!requireBuyerAuth()) return;
    setShowReportModal(true);
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    setSubmittingReport(true);
    try {
      const res = await submitPropertyReportApi({
        propertyId: property.id,
        reason: reportReason,
        details: reportDetails,
      });
      setShowReportModal(false);
      setReportDetails("");
      setToast({
        type: "success",
        message: res.message || "Property report submitted.",
      });
    } catch (err) {
      setToast({
        type: "error",
        message: err.response?.data?.message || "Failed to submit report.",
      });
    } finally {
      setSubmittingReport(false);
    }
  };

  const formatPrice = (price, listingType) => {
    if (typeof price !== "number") return "Price on Request";
    const formatted = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
    return listingType === "Rent" ? `${formatted} / month` : formatted;
  };

  if (loading) {
    return <LoadingSpinner message="Loading property details..." />;
  }

  if (error || !property) {
    return (
      <EmptyState
        icon={Building2}
        title="Property Unavailable"
        description={error || "This property may have been sold, rented, or removed."}
        actionLabel="Browse Available Properties"
        actionTo="/"
      />
    );
  }

  const galleryImages =
    Array.isArray(property.images) && property.images.length > 0
      ? property.images
      : [property.imageUrl];
  const isSaved = Boolean(buyer && wishlistIds.includes(property.id));
  const listingType = property.listingType || "Sale";
  const showRooms = property.type !== "Plot";

  return (
    <div className="space-y-6">
      <ToastNotification
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ type: "", message: "" })}
      />

      {/* Back Link */}
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#172554]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Properties
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Gallery & Description */}
        <div className="lg:col-span-2 space-y-6">
          {/* Image Gallery */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="relative h-72 sm:h-96 bg-slate-100">
              <img
                src={activeImage || property.imageUrl}
                alt={property.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src =
                    "https://placehold.co/800x500?text=No+Image";
                }}
              />
              <div className="absolute top-4 left-4 flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#172554] text-white">
                  {property.type}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    listingType === "Rent"
                      ? "bg-[#2563EB] text-white"
                      : "bg-[#16A34A] text-white"
                  }`}
                >
                  For {listingType}
                </span>
              </div>
            </div>

            {galleryImages.length > 1 && (
              <div className="p-3 flex items-center gap-2 overflow-x-auto border-t border-slate-100">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(imgUrl)}
                    className={`w-20 h-16 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                      activeImage === imgUrl
                        ? "border-[#2563EB]"
                        : "border-transparent opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${property.title} view ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Core Specs & Description */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-[#172554]">
                    {property.title}
                  </h1>
                  <p className="text-sm text-slate-600 mt-1.5 flex items-start gap-1.5">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>
                      {property.address}
                      {property.locality ? `, ${property.locality}` : ""},{" "}
                      {property.city}, {property.state}
                    </span>
                  </p>
                </div>

                <p className="text-2xl font-bold text-[#172554]">
                  {formatPrice(property.price, listingType)}
                </p>
              </div>
            </div>

            {/* Key Measurements */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Area</p>
                <p className="text-sm font-semibold text-slate-900 flex items-center gap-1.5 mt-0.5">
                  <Maximize2 className="w-4 h-4 text-[#2563EB]" />
                  {property.area} sq ft
                </p>
              </div>

              {showRooms && (
                <>
                  <div>
                    <p className="text-xs text-slate-500">Bedrooms</p>
                    <p className="text-sm font-semibold text-slate-900 flex items-center gap-1.5 mt-0.5">
                      <BedDouble className="w-4 h-4 text-[#2563EB]" />
                      {property.bedrooms}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Bathrooms</p>
                    <p className="text-sm font-semibold text-slate-900 flex items-center gap-1.5 mt-0.5">
                      <Bath className="w-4 h-4 text-[#2563EB]" />
                      {property.bathrooms}
                    </p>
                  </div>
                </>
              )}

              <div>
                <p className="text-xs text-slate-500">Listing Type</p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">
                  For {listingType}
                </p>
              </div>
            </div>

            {/* Description */}
            <div>
              <h2 className="text-base font-semibold text-[#172554] mb-2">
                Property Description
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
            </div>

            {/* Amenities & Features */}
            <div>
              <h2 className="text-base font-semibold text-[#172554] mb-2">
                Amenities & Facilities
              </h2>
              {Array.isArray(property.amenities) && property.amenities.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {property.amenities.map((amenity) => (
                    <span
                      key={amenity}
                      className="px-3 py-1.5 rounded-lg bg-blue-50 text-[#172554] text-xs font-medium border border-blue-100"
                    >
                      {amenity}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  Standard residential utilities and neighborhood access included. Request an inspection for a complete walkthrough.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right: Actions & Seller Card */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 sticky top-24">
            <h2 className="text-base font-semibold text-[#172554]">
              Interested in this property?
            </h2>
            <p className="text-xs text-slate-500">
              Schedule an in-person inspection with the owner to verify the property details before making any decision.
            </p>

            <button
              type="button"
              onClick={handleOpenInterested}
              className="w-full py-3 px-4 rounded-lg bg-[#172554] text-white text-sm font-semibold hover:bg-[#1e3a8a] flex items-center justify-center gap-2 cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              I&apos;m Interested
            </button>

            <button
              type="button"
              disabled={wishlistBusy}
              onClick={handleToggleWishlist}
              className={`w-full py-2.5 px-4 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 ${
                isSaved
                  ? "border-red-200 bg-red-50 text-[#DC2626]"
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Heart className={`w-4 h-4 ${isSaved ? "fill-[#DC2626]" : ""}`} />
              {isSaved ? "Saved in Wishlist" : "Save to Wishlist"}
            </button>

            {/* Seller Summary */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Listed By
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-100 text-[#172554] flex items-center justify-center font-bold text-sm">
                  {property.seller?.name ? (
                    property.seller.name.charAt(0).toUpperCase()
                  ) : (
                    <User className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {property.seller?.name || "Verified Property Owner"}
                  </p>
                  <p className="text-xs text-slate-500">Property Owner / Landlord</p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleOpenReport}
                className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#DC2626] py-1.5 cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" />
                Report this listing
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Inspection Request Modal */}
      {showInspectionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#172554]">
                Request Property Inspection
              </h3>
              <button
                type="button"
                onClick={() => setShowInspectionModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Close inspection dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {inspectionSubmitted ? (
              <div className="p-6 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-green-50 text-[#16A34A] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">
                    Inspection Request Submitted
                  </h4>
                  <p className="text-sm text-slate-600 mt-1">
                    Your request is now <strong>PENDING</strong> owner approval. You will see confirmation updates in My Inspections.
                  </p>
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowInspectionModal(false)}
                    className="flex-1 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 cursor-pointer"
                  >
                    Close
                  </button>
                  <Link
                    to="/buyer/inspections"
                    className="flex-1 py-2 rounded-lg bg-[#172554] text-white text-sm font-semibold text-center"
                  >
                    View My Requests
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitInspection} className="p-6 space-y-4">
                <p className="text-xs text-slate-500">
                  Property: <span className="font-semibold text-slate-700">{property.title}</span>
                </p>

                <div>
                  <label
                    htmlFor="inspection-date"
                    className="block text-sm font-medium text-slate-700 mb-1"
                  >
                    Preferred Date *
                  </label>
                  <input
                    id="inspection-date"
                    type="date"
                    min={getTodayInputValue()}
                    value={requestedDate}
                    onChange={(e) => setRequestedDate(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inspection-slot"
                    className="block text-sm font-medium text-slate-700 mb-1"
                  >
                    Preferred Time Slot *
                  </label>
                  <div className="relative">
                    <Clock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                    <select
                      id="inspection-slot"
                      value={requestedSlot}
                      onChange={(e) => setRequestedSlot(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inspection-message"
                    className="block text-sm font-medium text-slate-700 mb-1"
                  >
                    Message for Owner (Optional)
                  </label>
                  <textarea
                    id="inspection-message"
                    rows={3}
                    value={inspectionMessage}
                    onChange={(e) => setInspectionMessage(e.target.value)}
                    placeholder="Share any questions or preferences for your visit..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowInspectionModal(false)}
                    className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingInspection}
                    className="px-4 py-2 rounded-lg bg-[#172554] text-white text-sm font-semibold hover:bg-[#1e3a8a] disabled:opacity-60 inline-flex items-center gap-2 cursor-pointer"
                  >
                    {submittingInspection && (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    )}
                    Submit Request
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Report Property Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#172554]">
                Report Property Listing
              </h3>
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Close report dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitReport} className="p-6 space-y-4">
              <div>
                <label
                  htmlFor="report-reason"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Reason *
                </label>
                <select
                  id="report-reason"
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  {REPORT_REASONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="report-details"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Additional Details (Optional)
                </label>
                <textarea
                  id="report-details"
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Describe the issue you noticed..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReport}
                  className="px-4 py-2 rounded-lg bg-[#DC2626] text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-60 inline-flex items-center gap-2 cursor-pointer"
                >
                  {submittingReport && (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  )}
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default PropertyDetails;
