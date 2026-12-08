import api from '../lib/api';

// Real "search all users" endpoint (same one src/pages/Search.jsx already
// calls directly via fetch) — wrapped here so other callers (e.g. the
// "Search People" tab in FollowListModal) don't have to duplicate the raw
// fetch + manual auth-header plumbing.
export const searchUsers = async (query, limit = 20) => {
  const trimmed = String(query || '').trim();
  if (!trimmed) return [];
  const response = await api.get('/search', { params: { q: trimmed, limit } });
  const users = response.data?.results?.users || [];
  return users.filter((u) => u?.search_discovery?.allow_search_by_username !== false);
};

export default { searchUsers };
