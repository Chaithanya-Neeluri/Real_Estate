// Validate and handle owner requests to create, view, update, and remove property listings.
const propertyService = require("../services/propertyService");

const ALLOWED_TYPES = [
  "Apartment",
  "House",
  "Independent House",
  "Villa",
  "Plot",
  "Commercial Property",
];
const ALLOWED_LISTING_TYPES = ["Sale", "Rent"];
const ALLOWED_AVAILABILITY = ["Available", "Sold", "Rented"];

// Validate incoming property payload on the backend
const validatePropertyInput = (body) => {
  const {
    title,
    type,
    listingType,
    description,
    city,
    state,
    locality,
    address,
    price,
    area,
    bedrooms,
    bathrooms,
    imageUrl,
    images,
    amenities,
    status,
  } = body;

  if (
    !title ||
    !type ||
    !description ||
    !city ||
    !state ||
    !address ||
    price === undefined ||
    price === "" ||
    area === undefined ||
    area === "" ||
    bedrooms === undefined ||
    bedrooms === "" ||
    bathrooms === undefined ||
    bathrooms === "" ||
    !imageUrl
  ) {
    return { valid: false, message: "All required property fields must be filled." };
  }

  if (!ALLOWED_TYPES.includes(type)) {
    return {
      valid: false,
      message: `Property type must be one of: ${ALLOWED_TYPES.join(", ")}.`,
    };
  }

  const numericPrice = Number(price);
  const numericArea = Number(area);
  const numericBedrooms = Number(bedrooms);
  const numericBathrooms = Number(bathrooms);

  if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
    return { valid: false, message: "Price must be a valid positive number." };
  }
  if (!Number.isFinite(numericArea) || numericArea <= 0) {
    return { valid: false, message: "Area must be a valid positive number." };
  }
  if (!Number.isInteger(numericBedrooms) || numericBedrooms < 0) {
    return { valid: false, message: "Bedrooms must be a non-negative whole number." };
  }
  if (!Number.isInteger(numericBathrooms) || numericBathrooms < 0) {
    return { valid: false, message: "Bathrooms must be a non-negative whole number." };
  }

  const trimmedImageUrl = imageUrl.trim();
  if (!/^https?:\/\/.+/i.test(trimmedImageUrl)) {
    return {
      valid: false,
      message: "Image URL must start with http:// or https://.",
    };
  }

  const resolvedListingType =
    listingType && ALLOWED_LISTING_TYPES.includes(listingType)
      ? listingType
      : "Sale";

  let normalizedImages = [trimmedImageUrl];
  if (Array.isArray(images)) {
    const validExtraImages = images
      .map((url) => (typeof url === "string" ? url.trim() : ""))
      .filter((url) => /^https?:\/\/.+/i.test(url) && url !== trimmedImageUrl);
    normalizedImages = [trimmedImageUrl, ...validExtraImages];
  }

  let normalizedAmenities = [];
  if (Array.isArray(amenities)) {
    normalizedAmenities = amenities
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean);
  } else if (typeof amenities === "string" && amenities.trim()) {
    normalizedAmenities = amenities
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  const availabilityStatus =
    status && ALLOWED_AVAILABILITY.includes(status) ? status : "Available";

  return {
    valid: true,
    data: {
      title: title.trim(),
      type,
      listingType: resolvedListingType,
      description: description.trim(),
      city: city.trim(),
      state: state.trim(),
      locality: typeof locality === "string" ? locality.trim() : "",
      address: address.trim(),
      price: numericPrice,
      area: numericArea,
      bedrooms: numericBedrooms,
      bathrooms: numericBathrooms,
      imageUrl: trimmedImageUrl,
      images: normalizedImages,
      amenities: normalizedAmenities,
      status: availabilityStatus,
    },
  };
};

// POST /api/properties - Add a new property
const addProperty = async (req, res) => {
  try {
    const validation = validatePropertyInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    // Always assign ownerId and approvalStatus on the backend
    const newProperty = await propertyService.createProperty({
      ...validation.data,
      ownerId: req.owner.uid,
      approvalStatus: "pending",
      rejectionReason: "",
    });

    return res.status(201).json({
      success: true,
      message: "Property submitted for approval.",
      property: newProperty,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to add property.",
      error: error.message,
    });
  }
};

// GET /api/properties/my-properties - Get all properties for the logged-in owner
const getMyProperties = async (req, res) => {
  try {
    const properties = await propertyService.getPropertiesByOwner(req.owner.uid);
    return res.status(200).json({
      success: true,
      properties,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch properties.",
      error: error.message,
    });
  }
};

// GET /api/properties/:id - Get single property details (only if owned by logged-in owner)
const getPropertyDetails = async (req, res) => {
  try {
    const property = await propertyService.getPropertyById(req.params.id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found.",
      });
    }

    // Only allow the owner to access their own property
    if (property.ownerId !== req.owner.uid) {
      return res.status(403).json({
        success: false,
        message: "Access denied: You do not own this property.",
      });
    }

    return res.status(200).json({
      success: true,
      property,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch property details.",
      error: error.message,
    });
  }
};

// PUT /api/properties/:id - Update property details
const updateProperty = async (req, res) => {
  try {
    const existingProperty = await propertyService.getPropertyById(req.params.id);

    if (!existingProperty) {
      return res.status(404).json({
        success: false,
        message: "Property not found.",
      });
    }

    // Only allow the owner to update their own property
    if (existingProperty.ownerId !== req.owner.uid) {
      return res.status(403).json({
        success: false,
        message: "Access denied: You can only update your own properties.",
      });
    }

    const validation = validatePropertyInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    // Reset approvalStatus to 'pending' if an approved (or rejected) property is edited
    let nextApprovalStatus = existingProperty.approvalStatus;
    let nextRejectionReason = existingProperty.rejectionReason || "";

    if (
      existingProperty.approvalStatus === "approved" ||
      existingProperty.approvalStatus === "rejected"
    ) {
      nextApprovalStatus = "pending";
      nextRejectionReason = "";
    }

    const updatedProperty = await propertyService.updatePropertyById(
      req.params.id,
      {
        ...validation.data,
        approvalStatus: nextApprovalStatus,
        rejectionReason: nextRejectionReason,
      }
    );

    return res.status(200).json({
      success: true,
      message:
        existingProperty.approvalStatus === "approved"
          ? "Property updated and resubmitted for admin approval."
          : "Property updated successfully.",
      property: updatedProperty,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update property.",
      error: error.message,
    });
  }
};

// DELETE /api/properties/:id - Delete property
const deleteProperty = async (req, res) => {
  try {
    const existingProperty = await propertyService.getPropertyById(req.params.id);

    if (!existingProperty) {
      return res.status(404).json({
        success: false,
        message: "Property not found.",
      });
    }

    // Only allow the owner to delete their own property
    if (existingProperty.ownerId !== req.owner.uid) {
      return res.status(403).json({
        success: false,
        message: "Access denied: You can only delete your own properties.",
      });
    }

    await propertyService.deletePropertyById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Property deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete property.",
      error: error.message,
    });
  }
};

module.exports = {
  addProperty,
  getMyProperties,
  getPropertyDetails,
  updateProperty,
  deleteProperty,
};
