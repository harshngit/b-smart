import api from '../lib/api';

// Admin-managed promo banner cards shown at the top of the marketplace
// (e.g. "Extra 25% off", "Beauty Essential 50% OFF") — same mechanism as
// marketplaceCategoryService.js / marketplaceTagService.js.
export const listPromoBanners = async () => {
  const res = await api.get('/marketplace-banners');
  return res.data?.banners || [];
};

export default { listPromoBanners };
