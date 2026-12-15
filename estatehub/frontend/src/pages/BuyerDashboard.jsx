import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Filter,
  RotateCcw,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getBuyerPropertiesApi } from "../services/buyerService";
import BuyerPropertyCard from "../components/BuyerPropertyCard";
import SearchBar from "../components/SearchBar";
import LoadingSpinner from "../components/LoadingSpinner";
import EmptyState from "../components/EmptyState";
import ToastNotification from "../components/ToastNotification";

const PROPERTY_TYPES = [
  { value: "", label: "All Types" },
  { value: "Apartment", label: "Apartment" },
  { value: "Independent House", label: "Independent House" },
  { value: "Villa", label: "Villa" },
  { value: "Plot", label: "Plot" },
  { value: "Commercial Property", label: "Commercial Property" },
];

const LISTING_TYPES = [
  { value: "", label: "Buy & Rent" },
  { value: "SALE", label: "For Sale" },
  { value: "RENT", label: "For Rent" },
];

const BEDROOM_OPTIONS = [
  { value: "", label: "Any Bedrooms" },
  { value: "1", label: "1 BHK" },
  { value: "2", label: "2 BHK" },
  { value: "3", label: "3 BHK" },
  { value: "4+", label: "4+ BHK" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

const RECENTLY_VIEWED_KEY = "estatehub_recently_viewed";

function BuyerDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { buyer, owner, wishlistIds, toggleWishlist } = useAuth();

  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [wishlistBusyId, setWishlistBusyId] = useState("");
  const [toast, setToast] = useState({ type: "", message: "" });
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  // Controlled search input synced with URL query parameter
  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");
  const [cityInput, setCityInput] = useState(searchParams.get("city") || "");

  const currentType = searchParams.get("type") || "";
  const currentListingType = searchParams.get("listingType") || "";
  const currentMinPrice = searchParams.get("minPrice") || "";
  const currentMaxPrice = searchParams.get("maxPrice") || "";
  const currentBedrooms = searchParams.get("bedrooms") || "";
  const currentSort = searchParams.get("sort") || "newest";
  const currentPage = Number(searchParams.get("page") || "1");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setRecentlyViewed(parsed.slice(0, 10));
      }
    } catch {
      setRecentlyViewed([]);
    }
  }, []);

  // Debounce search text & city into URL query parameters
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (searchInput.trim()) next.set("search", searchInput.trim());
      else next.delete("search");

      if (cityInput.trim()) next.set("city", cityInput.trim());
      else next.delete("city");

      const currentSearch = searchParams.get("search") || "";
      const currentCity = searchParams.get("city") || "";
      if (searchInput.trim() !== currentSearch || cityInput.trim() !== currentCity) {
        next.set("page", "1");
        setSearchParams(next, { replace: true });
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput, cityInput]);

  useEffect(() => {
    const fetchProperties = async () => {
      setLoading(true);
      setError("");
      try {
        const params = {
          page: currentPage,
          limit: 12,
          sort: currentSort,
        };
        const searchVal = searchParams.get("search");
        const cityVal = searchParams.get("city");
        if (searchVal) params.search = searchVal;
        if (cityVal) params.city = cityVal;
        if (currentType) params.type = currentType;
        if (currentListingType) params.listingType = currentListingType;
        if (currentMinPrice) params.minPrice = currentMinPrice;
        if (currentMaxPrice) params.maxPrice = currentMaxPrice;
        if (currentBedrooms) params.bedrooms = currentBedrooms;

        const data = await getBuyerPropertiesApi(params);
        setProperties(data.properties || []);
        setPagination(
          data.pagination || { page: 1, limit: 12, total: 0, totalPages: 1 }
        );
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load property listings."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, [searchParams]);

  const updateFilterParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value !== "" && value !== null && value !== undefined) {
      next.set(key, String(value));
    } else {
      next.delete(key);
    }
    if (key !== "page") {
      next.set("page", "1");
    }
    setSearchParams(next);
  };

  const handleClearFilters = () => {
    setSearchInput("");
    setCityInput("");
    setSearchParams(new URLSearchParams());
  };

  const hasActiveFilters = Boolean(
    searchParams.get("search") ||
      searchParams.get("city") ||
      currentType ||
      currentListingType ||
      currentMinPrice ||
      currentMaxPrice ||
      currentBedrooms ||
      currentSort !== "newest"
  );

  const handleWishlistToggle = async (propertyId) => {
    if (owner) {
      setToast({
        type: "info",
        message: "Sign in with a Buyer account to save properties to your wishlist.",
      });
      return;
    }

    if (!buyer) {
      navigate("/login", { state: { from: location } });
      return;
    }

    setWishlistBusyId(propertyId);
    try {
      const result = await toggleWishlist(propertyId);
      setToast({
        type: "success",
        message: result.saved
          ? "Added to your wishlist."
          : "Removed from your wishlist.",
      });
    } catch (err) {
      setToast({
        type: "error",
        message: err.response?.data?.message || "Failed to update wishlist.",
      });
    } finally {
      setWishlistBusyId("");
    }
  };

  const formatPrice = (price) => {
    if (typeof price !== "number") return "N/A";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="space-y-6">
      <ToastNotification
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ type: "", message: "" })}
      />

      {/* Search & Filter Header Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#172554]">
              Explore Verified Properties
            </h1>
            <p className="text-sm text-slate-500">
              Browse approved homes, plots, and commercial spaces available for sale or rent.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {pagination.total} {pagination.total === 1 ? "property" : "properties"} found
          </span>
        </div>

        {/* Search + Sort + Filter Toggle Row */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1">
            <SearchBar
              value={searchInput}
              onChange={setSearchInput}
              placeholder="Search by property title, city, or locality..."
            />
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
            <select
              value={currentSort}
              onChange={(e) => updateFilterParam("sort", e.target.value)}
              aria-label="Sort properties"
              className="px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-medium cursor-pointer ${
                showFilters
                  ? "bg-[#172554] text-white border-[#172554]"
                  : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
              }`}
            >
              <Filter className="w-4 h-4" />
              Filters
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-red-200 text-sm font-medium text-[#DC2626] hover:bg-red-50 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Expandable Filter Controls */}
        {(showFilters || hasActiveFilters) && (
          <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                City / Locality
              </label>
              <input
                type="text"
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                placeholder="e.g., Bangalore"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Property Type
              </label>
              <select
                value={currentType}
                onChange={(e) => updateFilterParam("type", e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                {PROPERTY_TYPES.map((opt) => (
                  <option key={opt.label} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Listing Type
              </label>
              <select
                value={currentListingType}
                onChange={(e) => updateFilterParam("listingType", e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                {LISTING_TYPES.map((opt) => (
                  <option key={opt.label} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Min Price (INR)
              </label>
              <input
                type="number"
                min="0"
                value={currentMinPrice}
                onChange={(e) => updateFilterParam("minPrice", e.target.value)}
                placeholder="e.g., 2000000"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Max Price (INR)
              </label>
              <input
                type="number"
                min="0"
                value={currentMaxPrice}
                onChange={(e) => updateFilterParam("maxPrice", e.target.value)}
                placeholder="e.g., 8000000"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Bedrooms
              </label>
              <select
                value={currentBedrooms}
                onChange={(e) => updateFilterParam("bedrooms", e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                {BEDROOM_OPTIONS.map((opt) => (
                  <option key={opt.label} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Results Area */}
      {loading ? (
        <LoadingSpinner message="Finding available properties..." />
      ) : error ? (
        <EmptyState
          icon={Building2}
          title="Could not load properties"
          description={error}
          actionLabel="Clear Filters"
          onAction={handleClearFilters}
        />
      ) : properties.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No matching properties found"
          description="Try adjusting your search keywords, price range, or property filters."
          actionLabel={hasActiveFilters ? "Clear Filters" : undefined}
          onAction={hasActiveFilters ? handleClearFilters : undefined}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property) => (
              <BuyerPropertyCard
                key={property.id}
                property={property}
                isSaved={wishlistIds.includes(property.id)}
                onToggleWishlist={handleWishlistToggle}
                wishlistLoading={wishlistBusyId === property.id}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => updateFilterParam("page", pagination.page - 1)}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>
              <span className="text-sm text-slate-600 font-medium">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => updateFilterParam("page", pagination.page + 1)}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}

      {/* Recently Viewed Properties */}
      {recentlyViewed.length > 0 && (
        <section className="pt-4 space-y-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#2563EB]" />
            <h2 className="text-base font-semibold text-[#172554]">
              Recently Viewed Properties
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {recentlyViewed.map((item) => (
              <Link
                key={item.id}
                to={`/properties/${item.id}`}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-sm transition-shadow"
              >
                <img
                  src={item.imageUrl || "https://placehold.co/300x200?text=Property"}
                  alt={item.title}
                  className="w-full h-28 object-cover bg-slate-100"
                />
                <div className="p-3">
                  <p className="text-xs font-semibold text-slate-900 truncate">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    {item.city}, {item.state}
                  </p>
                  <p className="text-xs font-bold text-[#172554] mt-1">
                    {formatPrice(item.price)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default BuyerDashboard;
