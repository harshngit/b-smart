import api from '../lib/api';

// Admin-managed slides for the marketplace page's hero carousel — same
// mechanism as marketplaceCategoryService.js / marketplaceTagService.js.
export const listHeroSlides = async () => {
  const res = await api.get('/marketplace-hero-slides');
  return res.data?.slides || [];
};

export default { listHeroSlides };
