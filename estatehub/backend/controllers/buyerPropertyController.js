// List and retrieve approved public properties with buyer-facing search and pagination.
const propertyService = require("../services/propertyService");

const ALLOWED_SORTS = new Set(["newest", "price_asc", "price_desc"]);

// Validate and normalize query parameters for search, sort, and pagination
const parsePropertyQuery = (query) => {
  const {
    search = "",
    sort = "newest",
    page = "1",
    limit = "12",
  } = query;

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
