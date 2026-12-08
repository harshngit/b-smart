import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import wishlistService from '../services/wishlistService';

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async (_, thunkAPI) => {
  try {
    return await wishlistService.list();
  } catch (error) {
    return thunkAPI.rejectWithValue(error?.response?.data?.message || 'Could not load wishlist.');
  }
});

// Accepts either the old shape ({ productId, product }, product-only — kept
// for any caller still using it) or the new { type, id, product }.
const wishlistArg = (value) => {
  if (value && typeof value === 'object' && 'type' in value) {
    return { type: value.type, id: value.id, product: value.product || null };
  }
  if (value && typeof value === 'object') {
    return { type: 'product', id: value.productId ?? value.id, product: value.product || null };
  }
  return { type: 'product', id: value, product: null };
};

export const addWishlistItem = createAsyncThunk('wishlist/addItem', async (value, thunkAPI) => {
  const { type, id } = wishlistArg(value);
  try {
    return await wishlistService.addItem(type, id);
  } catch (error) {
    return thunkAPI.rejectWithValue(error?.response?.data?.message || 'Could not add to wishlist.');
  }
});

export const removeWishlistItem = createAsyncThunk('wishlist/removeItem', async (value, thunkAPI) => {
  const { type, id } = wishlistArg(value);
  try {
    return await wishlistService.removeItem(type, id);
  } catch (error) {
    return thunkAPI.rejectWithValue(error?.response?.data?.message || 'Could not remove from wishlist.');
  }
});

export const clearWishlist = createAsyncThunk('wishlist/clear', async (_, thunkAPI) => {
  try {
    return await wishlistService.clear();
  } catch (error) {
    return thunkAPI.rejectWithValue(error?.response?.data?.message || 'Could not clear wishlist.');
  }
});

const matches = (item, type, id) => item.type === type && String(item.id) === String(id);

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    products: [],
    loading: false,
    error: '',
  },
  reducers: {},
  extraReducers: (builder) => {
    const pending = (state) => {
      state.loading = true;
      state.error = '';
    };
    const fulfilled = (state, action) => {
      state.loading = false;
      state.products = action.payload || [];
      state.error = '';
    };
    const rejected = (state, action) => {
      state.loading = false;
      state.error = action.payload || 'Wishlist update failed.';
    };

    builder
      .addCase(fetchWishlist.pending, pending)
      .addCase(fetchWishlist.fulfilled, fulfilled)
      .addCase(fetchWishlist.rejected, rejected)
      .addCase(addWishlistItem.pending, (state, action) => {
        state.loading = true;
        state.error = '';
        const { type, id, product } = wishlistArg(action.meta.arg);
        if (id != null && !state.products.some((item) => matches(item, type, id))) {
          state.products.unshift({ ...(product || {}), type, id, optimistic: true });
        }
      })
      .addCase(addWishlistItem.fulfilled, (state, action) => {
        state.loading = false;
        state.error = '';
        const { type, id } = action.payload || {};
        const item = state.products.find((product) => matches(product, type, id));
        if (item) item.optimistic = false;
      })
      .addCase(addWishlistItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Wishlist update failed.';
        const { type, id } = wishlistArg(action.meta.arg);
        state.products = state.products.filter((item) => !matches(item, type, id));
      })
      .addCase(removeWishlistItem.pending, (state, action) => {
        state.loading = true;
        state.error = '';
        const { type, id } = wishlistArg(action.meta.arg);
        state.products = state.products.filter((item) => !matches(item, type, id));
      })
      .addCase(removeWishlistItem.fulfilled, (state) => {
        state.loading = false;
        state.error = '';
      })
      .addCase(removeWishlistItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Wishlist update failed.';
        const { type, id, product } = wishlistArg(action.meta.arg);
        if (id != null && product && !state.products.some((item) => matches(item, type, id))) {
          state.products.unshift({ ...product, type, id });
        }
      })
      .addCase(clearWishlist.pending, pending)
      .addCase(clearWishlist.fulfilled, fulfilled)
      .addCase(clearWishlist.rejected, rejected);
  },
});

export default wishlistSlice.reducer;
