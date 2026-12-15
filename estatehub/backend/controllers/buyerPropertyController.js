const propertyService = require("../services/propertyService");

const ALLOWED_TYPES = new Set([
  "apartment",
  "house",
  "independenthouse",
  "villa",
  "plot",
  "commercial",
  "commercialproperty",
]);
const ALLOWED_LISTING_TYPES = new Set(["sale", "rent"]);
const ALLOWED_SORTS = new Set(["newest", "price_asc", "price_desc"]);

// Validate and normalize query parameters for property search & filtering
const parsePropertyQuery = (query) => {
  const {
    search = "",
    city = "",
    type = "",
    listingType = "",
    minPrice,
    maxPrice,
    bedrooms,
    sort = "newest",
    page = "1",
    limit = "12",
  } = query;

  if (type) {
    const normalizedType = type.trim().toLowerCase().replace(/[\s_-]+/g, "");
    if (!ALLOWED_TYPES.has(normalizedType)) {
      return {
        valid: false,
        message:
          "Invalid property type filter. Allowed: Apartment, Independent House, Villa, Plot, Commercial Property.",
      };
    }
  }

  if (listingType) {
    const normalizedListing = listingType.trim().toLowerCase();
    if (!ALLOWED_LISTING_TYPES.has(normalizedListing)) {
      return {
        valid: false,
        message: "Invalid listingType filter. Allowed: SALE, RENT.",
      };
    }
  }

  let parsedMinPrice = null;
  if (minPrice !== undefined && minPrice !== "") {
    parsedMinPrice = Number(minPrice);
    if (!Number.isFinite(parsedMinPrice) || parsedMinPrice < 0) {
      return { valid: false, message: "minPrice must be a non-negative number." };
    }
  }

  let parsedMaxPrice = null;
  if (maxPrice !== undefined && maxPrice !== "") {
    parsedMaxPrice = Number(maxPrice);
    if (!Number.isFinite(parsedMaxPrice) || parsedMaxPrice < 0) {
      return { valid: false, message: "maxPrice must be a non-negative number." };
    }
  }

  if (
    parsedMinPrice !== null &&
    parsedMaxPrice !== null &&
    parsedMinPrice > parsedMaxPrice
  ) {
    return {
      valid: false,
      message: "minPrice cannot be greater than maxPrice.",
    };
  }

  let parsedBedrooms = null;
  if (bedrooms !== undefined && bedrooms !== "") {
    if (String(bedrooms).trim() === "4+") {
      parsedBedrooms = "4+";
    } else {
      const numericBedrooms = Number(bedrooms);
      if (!Number.isInteger(numericBedrooms) || numericBedrooms < 0) {
        return {
          valid: false,
          message: "bedrooms must be a non-negative integer or '4+'.",
        };
      }
      parsedBedrooms = numericBedrooms;
    }
  }

  const normalizedSort = String(sort || "newest").trim().toLowerCase();
  if (!ALLOWED_SORTS.has(normalizedSort)) {
    return {
      valid: false,
      message: "Invalid sort option. Allowed: newest, price_asc, price_desc.",
    };
  }

  const parsedPage = Number(page);
  if (!Number.isInteger(parsedPage) || parsedPage < 1) {
    return { valid: false, message: "page must be a positive integer." };
  }

  const parsedLimit = Number(limit);
  if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 50) {
    return {
      valid: false,
      message: "limit must be an integer between 1 and 50.",
    };
  }

  return {
    valid: true,
    filters: {
      search: String(search || ""),
      city: String(city || ""),
      type: String(type || ""),
      listingType: String(listingType || ""),
      minPrice: parsedMinPrice,
      maxPrice: parsedMaxPrice,
      bedrooms: parsedBedrooms,
      sort: normalizedSort,
      page: parsedPage,
      limit: parsedLimit,
    },
  };
};

// GET /api/v1/properties
const listApprovedProperties = async (req, res) => {
  try {
    const parsed = parsePropertyQuery(req.query);
    if (!parsed.valid) {
      return res.status(400).json({
        success: false,
        message: parsed.message,
      });
    }

    const result = await propertyService.searchPublicProperties(parsed.filters);
    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch available properties.",
      error: error.message,
    });
  }
};

// GET /api/v1/properties/:id
const getApprovedPropertyDetails = async (req, res) => {
  try {
    const property = await propertyService.getPublicPropertyDetails(req.params.id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found or no longer available.",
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

module.exports = {
  parsePropertyQuery,
  listApprovedProperties,
  getApprovedPropertyDetails,
};
