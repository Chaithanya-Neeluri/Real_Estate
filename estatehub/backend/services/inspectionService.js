// Provide shared inspection-slot rules, date validation, and deterministic slot-lock IDs.
const ALLOWED_SLOTS = [
  "09:00 AM - 10:00 AM",
  "10:00 AM - 11:00 AM",
  "11:00 AM - 12:00 PM",
  "02:00 PM - 03:00 PM",
  "04:00 PM - 05:00 PM",
  "05:00 PM - 06:00 PM",
];

const ACTIVE_REQUEST_STATUSES = new Set(["PENDING", "ACCEPTED", "RESCHEDULED"]);

const isValidDateString = (dateStr) => {
  if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [year, month, day] = dateStr.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
};

const getTodayDateString = (now = new Date()) => {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const isPastDate = (dateStr, now = new Date()) => {
  return dateStr < getTodayDateString(now);
};

const validateInspectionRequestInput = ({
  propertyId,
  requestedDate,
  requestedSlot,
  message = "",
}) => {
  if (!propertyId || !requestedDate || !requestedSlot) {
    return {
      valid: false,
      message: "Property ID, requested date, and time slot are required.",
    };
  }

  const cleanDate = String(requestedDate).trim();
  if (!isValidDateString(cleanDate)) {
    return {
      valid: false,
      message: "Please provide a valid date in YYYY-MM-DD format.",
    };
  }

  if (isPastDate(cleanDate)) {
    return {
      valid: false,
      message: "Inspection date cannot be in the past.",
    };
  }

  const cleanSlot = String(requestedSlot).trim();
  if (!ALLOWED_SLOTS.includes(cleanSlot)) {
    return {
      valid: false,
      message: `Invalid time slot. Allowed slots: ${ALLOWED_SLOTS.join(", ")}.`,
    };
  }

  if (typeof message !== "string") {
    return { valid: false, message: "Message must be a text string." };
  }

  return {
    valid: true,
    data: {
      propertyId: String(propertyId).trim(),
      requestedDate: cleanDate,
      requestedSlot: cleanSlot,
      message: message.trim().slice(0, 1000),
    },
  };
};

const buildSlotLockId = (propertyId, dateStr, slotStr) => {
  const safeSlot = slotStr.replace(/[^a-zA-Z0-9]/g, "_");
  return `${propertyId}_${dateStr}_${safeSlot}`;
};

module.exports = {
  ALLOWED_SLOTS,
  ACTIVE_REQUEST_STATUSES,
  isValidDateString,
  getTodayDateString,
  isPastDate,
  validateInspectionRequestInput,
  buildSlotLockId,
};
