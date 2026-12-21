// Renders a property preview for buyer listings, including price and wishlist actions.
import { Link } from "react-router-dom";
import { Bath, BedDouble, Heart, MapPin, Maximize2 } from "lucide-react";

const formatPrice = (price, listingType) => {
  if (typeof price !== "number") return "Price on Request";
  const formatted = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
  return listingType === "Rent" ? `${formatted}/mo` : formatted;
};

function BuyerPropertyCard({
  property,
  isSaved = false,
  onToggleWishlist,
  wishlistLoading = false,
}) {
  const showRooms = property.type !== "Plot";
  const listingType = property.listingType || "Sale";

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg transition-shadow flex flex-col">
      {/* Cover Image */}
      <div className="relative h-48 bg-slate-100">
        <Link to={`/properties/${property.id}`} className="block w-full h-full">
          <img
            src={property.imageUrl || "https://placehold.co/600x400?text=Property"}
            alt={property.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.src = "https://placehold.co/600x400?text=No+Image";
            }}
          />
        </Link>

        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#183f32] text-white">
            {property.type}
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
              listingType === "Rent"
                ? "bg-[#37805d] text-white"
                : "bg-[#25825b] text-white"
            }`}
          >
            For {listingType}
          </span>
        </div>

        {onToggleWishlist && (
          <button
            type="button"
            disabled={wishlistLoading}
            onClick={() => onToggleWishlist(property.id)}
            aria-label={isSaved ? "Remove from wishlist" : "Add to wishlist"}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 hover:bg-white shadow-sm flex items-center justify-center cursor-pointer disabled:opacity-60"
          >
            <Heart
              className={`w-4 h-4 ${
                isSaved ? "fill-[#DC2626] text-[#DC2626]" : "text-slate-600"
              }`}
            />
          </button>
        )}
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col">
        <Link to={`/properties/${property.id}`}>
          <h3 className="text-base font-semibold text-slate-900 line-clamp-1 hover:text-[#2563EB]">
            {property.title}
          </h3>
        </Link>

        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">
            {property.locality ? `${property.locality}, ` : ""}
            {property.city}, {property.state}
          </span>
        </p>

        <p className="mt-3 text-lg font-bold text-[#183f32]">
          {formatPrice(property.price, listingType)}
        </p>

        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-4 text-xs text-slate-600">
          {showRooms && (
            <>
              <span className="flex items-center gap-1">
                <BedDouble className="w-3.5 h-3.5 text-slate-400" />
                {property.bedrooms} Beds
              </span>
              <span className="flex items-center gap-1">
                <Bath className="w-3.5 h-3.5 text-slate-400" />
                {property.bathrooms} Baths
              </span>
            </>
          )}
          <span className="flex items-center gap-1 ml-auto">
            <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
            {property.area} sq ft
          </span>
        </div>

        <div className="mt-4">
          <Link
            to={`/properties/${property.id}`}
            className="w-full inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#183f32] text-white text-xs font-semibold hover:bg-[#245b45]"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}

export default BuyerPropertyCard;
