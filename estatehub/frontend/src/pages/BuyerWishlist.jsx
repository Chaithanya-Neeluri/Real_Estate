// Displays a buyer's saved properties and removes items from the wishlist.
import { useEffect, useState } from "react";
import { Heart, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  getWishlistApi,
  removeFromWishlistApi,
} from "../services/wishlistService";
import BuyerPropertyCard from "../components/BuyerPropertyCard";
import LoadingSpinner from "../components/LoadingSpinner";
import EmptyState from "../components/EmptyState";
import ToastNotification from "../components/ToastNotification";

function BuyerWishlist() {
  const { refreshWishlist } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [toast, setToast] = useState({ type: "", message: "" });

  useEffect(() => {
    const loadWishlist = async () => {
      try {
        const data = await getWishlistApi();
        setEntries(data.wishlist || []);
      } catch (error) {
        setToast({
          type: "error",
          message: error.response?.data?.message || "Failed to load wishlist.",
        });
      } finally {
        setLoading(false);
      }
    };

    loadWishlist();
  }, []);

  const handleRemove = async (propertyId) => {
    setBusyId(propertyId);
    try {
      await removeFromWishlistApi(propertyId);
      await refreshWishlist();
      setEntries((prev) =>
        prev.filter((entry) => entry.propertyId !== propertyId)
      );
      setToast({ type: "success", message: "Removed from your wishlist." });
    } catch (error) {
      setToast({
        type: "error",
        message: error.response?.data?.message || "Failed to remove property.",
      });
    } finally {
      setBusyId("");
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading your wishlist..." />;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <ToastNotification
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ type: "", message: "" })}
      />

      <div>
        <h1 className="text-xl font-bold text-[#172554]">My Wishlist</h1>
        <p className="text-sm text-slate-500">
          Saved properties remain available after you sign out and sign back in.
        </p>
      </div>

      {entries.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Save properties from the marketplace to view them here."
          actionLabel="Browse Properties"
          actionTo="/explore"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {entries.map((entry) =>
            entry.property ? (
              <BuyerPropertyCard
                key={entry.propertyId}
                property={entry.property}
                isSaved
                onToggleWishlist={handleRemove}
                wishlistLoading={busyId === entry.propertyId}
              />
            ) : (
              <div
                key={entry.propertyId}
                className="bg-white rounded-xl border border-slate-200 p-5"
              >
                <p className="text-sm font-semibold text-slate-900">
                  Property unavailable
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {entry.unavailableReason ||
                    "This listing is no longer available."}
                </p>
                <button
                  type="button"
                  disabled={busyId === entry.propertyId}
                  onClick={() => handleRemove(entry.propertyId)}
                  className="mt-4 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-red-200 text-sm font-medium text-[#DC2626] hover:bg-red-50 disabled:opacity-60 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Remove
                </button>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}

export default BuyerWishlist;
