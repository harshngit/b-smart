import { createSlice } from '@reduxjs/toolkit';
import { variantKey } from '../utils/variantLabel';

// A product with no variant keeps `id === productId` exactly as before (the
// vast majority of products), so every existing consumer that assumes that
// (order creation, catalog lookups, product links) is untouched. Only when
// a variant is actually present does the line get its own composite id —
// otherwise two different variants of the same product (e.g. Red/M and
// Blue/L) would silently merge into one cart line, overwriting each other.
const lineIdFor = (productId, variant) => {
  const sig = variantKey(variant);
  return sig ? `${productId}::${sig}` : String(productId);
};

const CART_STORAGE_KEY = 'cart_items';

// Cart lives client-side only (no per-action backend sync — items are pushed
// to the server in one batch right before checkout, via cartService.syncItems).
// Persisted to localStorage so a page refresh doesn't wipe it; cleared on
// checkout success (setCartItems([])) or clearCart(), which also clears storage.
const getInitialCartItems = () => {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const stored = window.localStorage.getItem(CART_STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const persistCartItems = (items) => {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Storage unavailable (private browsing, quota, etc.) — cart still works for this session.
  }
};

// Ceiling used when a cart item carries no usable stock info at all (e.g.
// inventory tracking is off for that listing) — without this, qty could be
// raised without limit (was reproducible by spamming the "+" button).
const MAX_QTY_FALLBACK = 10;

const capFor = (item) => {
  const trackInventory = item.trackInventory !== false; // default true if unset
  if (trackInventory && Number.isFinite(item.stockQuantity) && item.stockQuantity > 0) return item.stockQuantity;
  return MAX_QTY_FALLBACK;
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: getInitialCartItems(), // { id, name, subtitle, brand, price, qty, category }
  },
  reducers: {
    setCartItems: (state, action) => {
      state.items = action.payload || [];
      persistCartItems(state.items);
    },
    addItem: (state, action) => {
      const { id, productId, qty = 1, variant } = action.payload;
      const lineId = lineIdFor(productId || id, variant);
      const existing = state.items.find((i) => i.id === lineId);
      if (existing) {
        existing.qty = Math.min(existing.qty + qty, capFor(existing));
        existing.saved = false;
        existing.selected = true;
      } else {
        state.items.push({ ...action.payload, id: lineId, productId: productId || id, qty: Math.min(qty, capFor(action.payload)) });
      }
      persistCartItems(state.items);
    },
    removeItem: (state, action) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
      persistCartItems(state.items);
    },
    incrementQty: (state, action) => {
      const item = state.items.find((i) => i.id === action.payload);
      if (item) item.qty = Math.min(item.qty + 1, capFor(item));
      persistCartItems(state.items);
    },
    decrementQty: (state, action) => {
      const item = state.items.find((i) => i.id === action.payload);
      if (item && item.qty > 1) item.qty -= 1;
      persistCartItems(state.items);
    },
    clearCart: (state) => {
      state.items = [];
      persistCartItems(state.items);
    },
    toggleSelection: (state, action) => {
      const item = state.items.find((i) => i.id === action.payload);
      if (item && !item.saved) item.selected = item.selected === false;
      persistCartItems(state.items);
    },
    selectAll: (state, action) => {
      state.items.forEach((item) => { if (!item.saved) item.selected = action.payload; });
      persistCartItems(state.items);
    },
    toggleSaved: (state, action) => {
      const item = state.items.find((i) => i.id === action.payload);
      if (item) { item.saved = !item.saved; item.selected = !item.saved; }
      persistCartItems(state.items);
    },
    checkoutSelected: (state) => {
      state.items = state.items.filter((item) => item.saved || item.selected === false);
      persistCartItems(state.items);
    },
  },
});

export const { setCartItems, addItem, removeItem, incrementQty, decrementQty, clearCart, toggleSelection, selectAll, toggleSaved, checkoutSelected } = cartSlice.actions;
export default cartSlice.reducer;
