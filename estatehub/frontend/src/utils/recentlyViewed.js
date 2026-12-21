// Stores and retrieves each user's recently viewed properties in browser storage.
const RECENTLY_VIEWED_PREFIX = "estatehub_recently_viewed";

export const getRecentlyViewedKey = (userId) =>
  userId
    ? `${RECENTLY_VIEWED_PREFIX}_${userId}`
    : `${RECENTLY_VIEWED_PREFIX}_guest`;

export const readRecentlyViewed = (userId) => {
  try {
    const raw = localStorage.getItem(getRecentlyViewedKey(userId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 10) : [];
  } catch {
    return [];
  }
};

export const saveRecentlyViewed = (userId, property) => {
  try {
    const previous = readRecentlyViewed(userId);
    const next = [
      {
        id: property.id,
        title: property.title,
        city: property.city,
        state: property.state,
        price: property.price,
        imageUrl: property.imageUrl,
      },
      ...previous.filter((item) => item.id !== property.id),
    ].slice(0, 10);

    localStorage.setItem(getRecentlyViewedKey(userId), JSON.stringify(next));
  } catch {
    // Keep browsing functional when localStorage is unavailable.
  }
};
