import api from '../lib/api';
import { normalizeInfluencerProduct } from './influencerProductService';
import { normalizeInfluencerService } from './influencerServiceService';

const firstArray = (value, keys) => {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== 'object') return [];
  const candidates = keys.flatMap((key) => [value[key], value.data?.[key]]);
  return candidates.find(Array.isArray) || [];
};

const wishlistService = {
  list: async () => {
    const { data } = await api.get('/wishlist');
    const products = firstArray(data, ['products', 'items']).map((item) => ({
      type: 'product',
      ...normalizeInfluencerProduct(item),
      wishlistedAt: item.wishlisted_at || item.wishlistedAt || '',
    }));
    const services = firstArray(data, ['services']).map((item) => ({
      type: 'service',
      ...normalizeInfluencerService(item),
      wishlistedAt: item.wishlisted_at || item.wishlistedAt || '',
    }));
    return [...products, ...services];
  },
  addItem: async (type, id) => {
    await api.post('/wishlist/items', { item_type: type, item_id: id });
    return { type, id };
  },
  removeItem: async (type, id) => {
    await api.delete(`/wishlist/items/${type}/${id}`);
    return { type, id };
  },
  clear: async () => {
    await api.delete('/wishlist');
    return [];
  },
};

export default wishlistService;
