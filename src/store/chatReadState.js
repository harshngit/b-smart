// Remembers, in this browser, how many unread messages the server was still
// reporting for a conversation when the user read it. If the server keeps
// sending that same stale count, we subtract it so the badge stays cleared;
// only messages that arrive afterwards show up as new.
// (Keyed by the login token so another account on this browser is unaffected.)

const storageKey = () => {
  try { return `bsmart_chat_reads:${(localStorage.getItem('token') || '').slice(-16)}`; } catch { return 'bsmart_chat_reads:'; }
};

const load = () => {
  try { return JSON.parse(localStorage.getItem(storageKey()) || '{}') || {}; } catch { return {}; }
};

const save = (data) => {
  try { localStorage.setItem(storageKey(), JSON.stringify(data)); } catch { /* storage unavailable */ }
};

// The user just read a conversation that was showing `shownCount` unread.
export const rememberRead = (conversationId, shownCount) => {
  const count = Number(shownCount || 0);
  if (!conversationId || count <= 0) return;
  const data = load();
  data[conversationId] = Number(data[conversationId] || 0) + count;
  save(data);
};

// Turns the server's unread count into the count to show.
export const adjustUnread = (conversationId, serverCount) => {
  const count = Number(serverCount || 0);
  const data = load();
  const stale = data[conversationId];
  if (!stale) return count;
  if (count === 0 || count < stale) {
    // The server caught up (or changed), so the saved number no longer applies.
    delete data[conversationId];
    save(data);
    return count;
  }
  return count - stale;
};
