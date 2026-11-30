import { createSlice } from '@reduxjs/toolkit';

// Instagram-style floating chat popups — up to MAX_POPUPS open at once.
// Opening one more than the limit closes the OLDEST one (array index 0),
// not the least-recently-used one, per the behavior requested.
const MAX_POPUPS = 2;

const initialState = {
  popups: [], // [{ conversationId, conversation, messages, page, hasMore, isLoadingMessages, typingUserIds, minimized }]
  isPanelOpen: false, // the "Messages" list panel (pick-a-person), separate from the popups themselves
};

const findPopup = (state, conversationId) =>
  state.popups.find((p) => p.conversationId === conversationId);

const chatPopupsSlice = createSlice({
  name: 'chatPopups',
  initialState,
  reducers: {
    openPopup: (state, action) => {
      const conversation = action.payload;
      const conversationId = conversation?._id;
      if (!conversationId) return;

      const existing = findPopup(state, conversationId);
      if (existing) {
        existing.minimized = false;
        return;
      }

      if (state.popups.length >= MAX_POPUPS) {
        state.popups.shift(); // drop the oldest-opened popup
      }

      state.popups.push({
        conversationId,
        conversation,
        messages: [],
        page: 1,
        hasMore: true,
        isLoadingMessages: false,
        typingUserIds: [],
        minimized: false,
      });
    },
    closePopup: (state, action) => {
      state.popups = state.popups.filter((p) => p.conversationId !== action.payload);
    },
    toggleMinimizePopup: (state, action) => {
      const popup = findPopup(state, action.payload);
      if (popup) popup.minimized = !popup.minimized;
    },
    setPopupLoading: (state, action) => {
      const { conversationId, isLoading } = action.payload || {};
      const popup = findPopup(state, conversationId);
      if (popup) popup.isLoadingMessages = Boolean(isLoading);
    },
    setPopupMessages: (state, action) => {
      const { conversationId, messages, page, hasMore, append } = action.payload || {};
      const popup = findPopup(state, conversationId);
      if (!popup) return;
      popup.messages = append ? [...(Array.isArray(messages) ? messages : []), ...popup.messages] : (Array.isArray(messages) ? messages : []);
      if (page !== undefined) popup.page = page;
      if (hasMore !== undefined) popup.hasMore = Boolean(hasMore);
    },
    appendPopupMessage: (state, action) => {
      const { conversationId, message } = action.payload || {};
      const popup = findPopup(state, conversationId);
      if (!popup || !message) return;
      if (message._id && popup.messages.some((m) => m._id === message._id)) {
        popup.messages = popup.messages.map((m) => (m._id === message._id ? { ...m, ...message } : m));
        return;
      }
      popup.messages.push(message);
    },
    updatePopupMessage: (state, action) => {
      const { conversationId, messageId, changes } = action.payload || {};
      const popup = findPopup(state, conversationId);
      if (!popup || !messageId) return;
      popup.messages = popup.messages.map((m) => (m._id === messageId ? { ...m, ...changes } : m));
    },
    setPopupTyping: (state, action) => {
      const { conversationId, userId, isTyping } = action.payload || {};
      const popup = findPopup(state, conversationId);
      if (!popup || !userId) return;
      const current = new Set(popup.typingUserIds);
      if (isTyping) current.add(userId); else current.delete(userId);
      popup.typingUserIds = Array.from(current);
    },
    toggleMessagesPanel: (state) => {
      state.isPanelOpen = !state.isPanelOpen;
    },
    closeMessagesPanel: (state) => {
      state.isPanelOpen = false;
    },
  },
});

export const {
  openPopup,
  closePopup,
  toggleMinimizePopup,
  setPopupLoading,
  setPopupMessages,
  appendPopupMessage,
  updatePopupMessage,
  setPopupTyping,
  toggleMessagesPanel,
  closeMessagesPanel,
} = chatPopupsSlice.actions;

export default chatPopupsSlice.reducer;
