// Captures and validates property listing details and images for create or edit pages.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ImageIcon, Loader2 } from "lucide-react";

const PROPERTY_TYPES = [
  "Apartment",
  "House",
  "Independent House",
  "Villa",
  "Plot",
  "Commercial Property",
];
const LISTING_TYPES = ["Sale", "Rent"];
const AVAILABILITY_STATUSES = ["Available", "Sold", "Rented"];

const initialValues = {
  title: "",
  type: "Apartment",
  listingType: "Sale",
  description: "",
  city: "",
  state: "",
  locality: "",
  address: "",
  price: "",
  area: "",
  bedrooms: "",
  bathrooms: "",
  imageUrl: "",
  additionalImages: "",
  amenities: "",
  status: "Available",
};

function PropertyForm({
  initialData = null,
  isEdit = false,
  submitting = false,
  onSubmit,
}) {
  const [formData, setFormData] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || "",
        type: initialData.type || "Apartment",
        listingType: initialData.listingType || "Sale",
        description: initialData.description || "",
        city: initialData.city || "",
        state: initialData.state || "",
        locality: initialData.locality || "",
        address: initialData.address || "",
        price: initialData.price ?? "",
        area: initialData.area ?? "",
        bedrooms: initialData.bedrooms ?? "",
        bathrooms: initialData.bathrooms ?? "",
        imageUrl: initialData.imageUrl || "",
        additionalImages:
          Array.isArray(initialData.images) && initialData.images.length > 1
            ? initialData.images.slice(1).join("\n")
            : "",
        amenities: Array.isArray(initialData.amenities)
          ? initialData.amenities.join(", ")
          : "",
        status: initialData.status || "Available",
      });
      setImageError(false);
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "imageUrl") {
      setImageError(false);
    }
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.title.trim()) newErrors.title = "Property title is required.";
    if (!formData.type) newErrors.type = "Property type is required.";
    if (!formData.description.trim()) {
      newErrors.description = "Description is required.";
    }
    if (!formData.city.trim()) newErrors.city = "City is required.";
    if (!formData.state.trim()) newErrors.state = "State is required.";
    if (!formData.address.trim()) newErrors.address = "Full address is required.";

    const priceNum = Number(formData.price);
    if (!formData.price || !Number.isFinite(priceNum) || priceNum <= 0) {
      newErrors.price = "Enter a valid positive price.";
    }

    const areaNum = Number(formData.area);
    if (!formData.area || !Number.isFinite(areaNum) || areaNum <= 0) {
      newErrors.area = "Enter a valid positive area in sq ft.";
    }

    const bedroomsNum = Number(formData.bedrooms);
    if (
      formData.bedrooms === "" ||
      !Number.isInteger(bedroomsNum) ||
      bedroomsNum < 0
    ) {
      newErrors.bedrooms = "Enter 0 or a positive whole number.";
    }

    const bathroomsNum = Number(formData.bathrooms);
    if (
      formData.bathrooms === "" ||
      !Number.isInteger(bathroomsNum) ||
      bathroomsNum < 0
    ) {
      newErrors.bathrooms = "Enter 0 or a positive whole number.";
    }

    if (!formData.imageUrl.trim() || !/^https?:\/\/.+/i.test(formData.imageUrl.trim())) {
      newErrors.imageUrl = "Enter a valid image URL starting with http:// or https://.";
    }

    const extraImageUrls = formData.additionalImages
      .split(/[\n,]+/)
      .map((url) => url.trim())
      .filter(Boolean);
    if (
      extraImageUrls.some((url) => !/^https?:\/\/.+/i.test(url))
    ) {
      newErrors.additionalImages =
        "Additional image URLs must start with http:// or https://.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const extraImageUrls = formData.additionalImages
      .split(/[\n,]+/)
      .map((url) => url.trim())
      .filter(Boolean);
    const amenities = formData.amenities
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    const propertyData = { ...formData };
    delete propertyData.additionalImages;

    onSubmit({
      ...propertyData,
      price: Number(formData.price),
      area: Number(formData.area),
      bedrooms: Number(formData.bedrooms),
      bathrooms: Number(formData.bathrooms),
      amenities,
      images: [formData.imageUrl.trim(), ...extraImageUrls],
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Important notice when editing an approved property */}
      {isEdit && initialData?.approvalStatus === "approved" && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" />
          <p className="text-sm text-amber-900">
            This property is currently <strong>approved</strong>. Updating its
            details will reset the approval status to <strong>pending</strong> for
            admin review before republishing.
          </p>
        </div>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(280px,0.8fr)]">
        <div className="space-y-5">
      {/* Basic Information */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-sm">
        <h3 className="text-base font-semibold text-[#183f32]">Listing Information</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-1">
              Property Title *
            </label>
            <input
              id="title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Spacious 2BHK Apartment"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            {errors.title && <p className="text-xs text-[#DC2626] mt-1">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="listingType" className="block text-sm font-medium text-slate-700 mb-1">
              Listing Type *
            </label>
            <select
              id="listingType"
              name="listingType"
              value={formData.listingType}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              {LISTING_TYPES.map((listingType) => (
                <option key={listingType} value={listingType}>
                  For {listingType}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="type" className="block text-sm font-medium text-slate-700 mb-1">
              Property Type *
            </label>
            <select
              id="type"
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              {PROPERTY_TYPES.map((typeOption) => (
                <option key={typeOption} value={typeOption}>
                  {typeOption}
                </option>
              ))}
            </select>
            {errors.type && <p className="text-xs text-[#DC2626] mt-1">{errors.type}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1">
            Description *
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe key features, amenities, and surroundings..."
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
          {errors.description && (
            <p className="text-xs text-[#DC2626] mt-1">{errors.description}</p>
          )}
        </div>
      </div>

      {/* Location Details */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-sm">
        <h3 className="text-base font-semibold text-[#183f32]">Location</h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="city" className="block text-sm font-medium text-slate-700 mb-1">
              City *
            </label>
            <input
              id="city"
              name="city"
              type="text"
              value={formData.city}
              onChange={handleChange}
              placeholder="e.g., Bangalore"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            {errors.city && <p className="text-xs text-[#DC2626] mt-1">{errors.city}</p>}
          </div>

          <div>
            <label htmlFor="locality" className="block text-sm font-medium text-slate-700 mb-1">
              Locality
            </label>
            <input
              id="locality"
              name="locality"
              type="text"
              value={formData.locality}
              onChange={handleChange}
              placeholder="e.g., Whitefield"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div>
            <label htmlFor="state" className="block text-sm font-medium text-slate-700 mb-1">
              State *
            </label>
            <input
              id="state"
              name="state"
              type="text"
              value={formData.state}
              onChange={handleChange}
              placeholder="e.g., Karnataka"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            {errors.state && <p className="text-xs text-[#DC2626] mt-1">{errors.state}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="address" className="block text-sm font-medium text-slate-700 mb-1">
            Full Address *
          </label>
          <input
            id="address"
            name="address"
            type="text"
            value={formData.address}
            onChange={handleChange}
            placeholder="Street, locality, landmark"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
          {errors.address && <p className="text-xs text-[#DC2626] mt-1">{errors.address}</p>}
        </div>

        <div>
          <label htmlFor="amenities" className="block text-sm font-medium text-slate-700 mb-1">
            Amenities
          </label>
          <input
            id="amenities"
            name="amenities"
            type="text"
            value={formData.amenities}
            onChange={handleChange}
            placeholder="Parking, Lift, Power Backup"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
          <p className="text-xs text-slate-500 mt-1">
            Separate multiple amenities with commas.
          </p>
        </div>
      </div>

      {/* Property Information */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-sm">
        <h3 className="text-base font-semibold text-[#183f32]">Price and Specifications</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="price" className="block text-sm font-medium text-slate-700 mb-1">
              Price (INR) *
            </label>
            <input
              id="price"
              name="price"
              type="number"
              min="1"
              value={formData.price}
              onChange={handleChange}
              placeholder="5500000"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            {errors.price && <p className="text-xs text-[#DC2626] mt-1">{errors.price}</p>}
          </div>

          <div>
            <label htmlFor="area" className="block text-sm font-medium text-slate-700 mb-1">
              Area (sq ft) *
            </label>
            <input
              id="area"
              name="area"
              type="number"
              min="1"
              value={formData.area}
              onChange={handleChange}
              placeholder="1200"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            {errors.area && <p className="text-xs text-[#DC2626] mt-1">{errors.area}</p>}
          </div>

          <div>
            <label htmlFor="bedrooms" className="block text-sm font-medium text-slate-700 mb-1">
              Bedrooms *
            </label>
            <input
              id="bedrooms"
              name="bedrooms"
              type="number"
              min="0"
              value={formData.bedrooms}
              onChange={handleChange}
              placeholder="2"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            {errors.bedrooms && (
              <p className="text-xs text-[#DC2626] mt-1">{errors.bedrooms}</p>
            )}
          </div>

          <div>
            <label htmlFor="bathrooms" className="block text-sm font-medium text-slate-700 mb-1">
              Bathrooms *
            </label>
            <input
              id="bathrooms"
              name="bathrooms"
              type="number"
              min="0"
              value={formData.bathrooms}
              onChange={handleChange}
              placeholder="2"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
            {errors.bathrooms && (
              <p className="text-xs text-[#DC2626] mt-1">{errors.bathrooms}</p>
            )}
          </div>
        </div>

        {isEdit && (
          <div className="max-w-xs pt-2">
            <label htmlFor="status" className="block text-sm font-medium text-slate-700 mb-1">
              Availability Status
            </label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              {AVAILABILITY_STATUSES.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusOption}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Property Image */}
        </div>
        <aside className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-sm lg:sticky lg:top-24">
        <h3 className="text-base font-semibold text-[#183f32]">Property Photo</h3>
        <p className="text-xs text-slate-500">
          Add a clear cover image. It will appear on the marketplace listing.
        </p>

        <div>
          <label htmlFor="imageUrl" className="block text-sm font-medium text-slate-700 mb-1">
            Image URL *
          </label>
          <input
            id="imageUrl"
            name="imageUrl"
            type="url"
            value={formData.imageUrl}
            onChange={handleChange}
            placeholder="https://example.com/property.jpg"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
          {errors.imageUrl && (
            <p className="text-xs text-[#DC2626] mt-1">{errors.imageUrl}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="additionalImages"
            className="block text-sm font-medium text-slate-700 mb-1"
          >
            Additional Image URLs
          </label>
          <textarea
            id="additionalImages"
            name="additionalImages"
            rows={3}
            value={formData.additionalImages}
            onChange={handleChange}
            placeholder="Enter one image URL per line"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
          {errors.additionalImages && (
            <p className="text-xs text-[#DC2626] mt-1">
              {errors.additionalImages}
            </p>
          )}
        </div>

        {/* Live Image Preview */}
        <div className="border border-dashed border-slate-300 rounded-xl p-3 bg-slate-50">
          <p className="text-xs font-medium text-slate-500 mb-2">Image Preview</p>
          {formData.imageUrl.trim() && !imageError ? (
            <img
              src={formData.imageUrl.trim()}
              alt="Property preview"
              onError={() => setImageError(true)}
              className="h-48 w-full object-cover rounded-lg border border-slate-200"
            />
          ) : (
            <div className="h-40 w-full rounded-lg bg-white border border-slate-200 flex flex-col items-center justify-center text-slate-400 text-xs gap-2">
              <ImageIcon className="w-6 h-6" />
              <span>
                {imageError
                  ? "Could not load image from the provided URL."
                  : "Enter an image URL above to see a preview."}
              </span>
            </div>
          )}
        </div>
        </aside>
      </div>

      {/* Submit & Cancel */}
      <div className="flex items-center justify-end gap-3">
        <Link
          to="/owner/properties"
          className="px-5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 rounded-lg bg-[#183f32] text-white text-sm font-semibold hover:bg-[#245b45] disabled:opacity-60 inline-flex items-center gap-2 cursor-pointer"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {submitting
            ? isEdit
              ? "Saving Changes..."
              : "Submitting Property..."
            : isEdit
            ? "Save Changes"
            : "Submit Property"}
        </button>
      </div>
    </form>
  );
}

export default PropertyForm;
