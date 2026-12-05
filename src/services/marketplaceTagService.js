import api from '../lib/api';

// Admin-managed, optional, multi-value badges (e.g. "25% off", "New") for
// products/services — same mechanism as marketplaceCategoryService.js.
export const listTags = async (type) => {
  const res = await api.get('/marketplace-tags', { params: type ? { type } : {} });
  return res.data?.tags || [];
};

export default { listTags };
