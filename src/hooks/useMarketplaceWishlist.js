import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  addWishlistItem,
  clearWishlist,
  fetchWishlist,
  removeWishlistItem,
} from '../store/wishlistSlice';

export default function useMarketplaceWishlist() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.userObject);
  const { products, loading, error } = useSelector((state) => state.wishlist);
  const userId = user?._id || user?.id;

  useEffect(() => {
    if (userId) dispatch(fetchWishlist());
  }, [dispatch, userId]);

  const isSaved = (type, id) => (
    products.some((item) => item.type === type && String(item.id) === String(id))
  );

  const toggle = (type, id, product = null) => {
    if (!userId || id == null) return;
    const payload = { type, id, product };
    dispatch(isSaved(type, id) ? removeWishlistItem(payload) : addWishlistItem(payload));
  };

  return {
    items: products.map((item) => ({ type: item.type, id: String(item.id) })),
    products: products.filter((item) => item.type === 'product'),
    services: products.filter((item) => item.type === 'service'),
    loading,
    error,
    isSaved,
    toggle,
    clear: () => dispatch(clearWishlist()),
  };
}
