import api from '../lib/api';

// Replaces the old hardcoded CATEGORIES / SERVICE_CATEGORIES arrays —
// categories are now admin-managed (src/models/MarketplaceCategory.js on
// the backend), so a category can be added/renamed/retired without a
// frontend deploy.
export const listCategories = async (type) => {
  const res = await api.get('/marketplace-categories', { params: type ? { type } : {} });
  return res.data?.categories || [];
};

export default { listCategories };
