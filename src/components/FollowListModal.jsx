import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Search, X } from 'lucide-react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  bulkCheckFollowStatus,
  followUser,
  getFollowers,
  getFollowing,
  removeFollower,
  unfollowUser,
} from '../services/followService';
import { searchUsers } from '../services/searchService';
import Avatar from './Avatar';

const PAGE_LIMIT = 20;

const getUserId = (user) => user?._id || user?.id || '';
const getUserName = (user) => user?.username || 'user';
const getFullName = (user) => user?.full_name || user?.name || '';

const TABS = [
  { key: 'followers', label: 'Followers' },
  { key: 'following', label: 'Following' },
  { key: 'search', label: 'Search People' },
];

// Merged Followers / Following / Search People into one tabbed modal
// (previously three separate surfaces: FollowersModal.jsx, FollowingModal.jsx,
// and no "search all users" UI at all) — one search box, one list area,
// behavior swapped per active tab instead of three different popups.
export default function FollowListModal({ isOpen, onClose, userId, isOwnProfile, initialTab = 'followers' }) {
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state.auth?.userObject);
  const currentUserId = getUserId(currentUser);
  const scrollRef = useRef(null);

  const [tab, setTab] = useState(initialTab);
  const [search, setSearch] = useState('');

  const [followers, setFollowers] = useState({ users: [], page: 1, total: 0, hasMore: true, loading: false, loadingMore: false });
  const [following, setFollowing] = useState({ users: [], page: 1, total: 0, hasMore: true, loading: false, loadingMore: false });
  const [searchResults, setSearchResults] = useState({ users: [], loading: false });
  const [actionUserId, setActionUserId] = useState('');

  useEffect(() => {
    if (isOpen) { setTab(initialTab); setSearch(''); }
  }, [isOpen, initialTab]);

  const loadFollowers = useCallback(async (nextPage = 1, nextSearch = '', replace = false) => {
    if (!userId) return;
    setFollowers((prev) => ({ ...prev, loading: replace, loadingMore: !replace }));
    try {
      const response = await getFollowers(userId, { search: nextSearch, page: nextPage, limit: PAGE_LIMIT });
      let nextUsers = Array.isArray(response?.users) ? response.users : [];
      const ids = nextUsers.map(getUserId).filter(Boolean);
      if (ids.length && currentUserId) {
        try {
          const statuses = await bulkCheckFollowStatus(ids);
          const statusMap = new Map((statuses || []).map((item) => [String(item.userId), item]));
          nextUsers = nextUsers.map((user) => ({
            ...user,
            ...(statusMap.get(String(getUserId(user))) || {}),
            isFollowing: statusMap.get(String(getUserId(user)))?.isFollowing ?? Boolean(user.isFollowing),
          }));
        } catch { /* non-fatal */ }
      }
      const total = Number(response?.total || 0);
      setFollowers((prev) => ({
        users: replace ? nextUsers : [...prev.users, ...nextUsers],
        page: nextPage,
        total,
        hasMore: nextPage * PAGE_LIMIT < total,
        loading: false,
        loadingMore: false,
      }));
    } catch (error) {
      console.error('Failed to load followers:', error);
      if (replace) setFollowers({ users: [], page: 1, total: 0, hasMore: false, loading: false, loadingMore: false });
      else setFollowers((prev) => ({ ...prev, loading: false, loadingMore: false }));
    }
  }, [currentUserId, userId]);

  const loadFollowing = useCallback(async (nextPage = 1, nextSearch = '', replace = false) => {
    if (!userId) return;
    setFollowing((prev) => ({ ...prev, loading: replace, loadingMore: !replace }));
    try {
      const response = await getFollowing(userId, { search: nextSearch, page: nextPage, limit: PAGE_LIMIT });
      const viewingOwnFollowing = String(userId) === String(currentUserId) || isOwnProfile;
      let nextUsers = (Array.isArray(response?.users) ? response.users : []).map((user) => ({
        ...user,
        isFollowing: viewingOwnFollowing ? true : Boolean(user.isFollowing),
        isFollowedBy: Boolean(user.isFollowedBy),
      }));
      const ids = nextUsers.map(getUserId).filter(Boolean);
      if (ids.length && currentUserId) {
        try {
          const statuses = await bulkCheckFollowStatus(ids);
          const statusMap = new Map((statuses || []).map((item) => [String(item.userId), item]));
          nextUsers = nextUsers.map((user) => ({
            ...user,
            ...(statusMap.get(String(getUserId(user))) || {}),
            isFollowing: viewingOwnFollowing ? true : (statusMap.get(String(getUserId(user)))?.isFollowing ?? Boolean(user.isFollowing)),
            isFollowedBy: statusMap.get(String(getUserId(user)))?.isFollowedBy ?? Boolean(user.isFollowedBy),
          }));
        } catch { /* non-fatal */ }
      }
      const total = Number(response?.total || 0);
      setFollowing((prev) => ({
        users: replace ? nextUsers : [...prev.users, ...nextUsers],
        page: nextPage,
        total,
        hasMore: nextPage * PAGE_LIMIT < total,
        loading: false,
        loadingMore: false,
      }));
    } catch (error) {
      console.error('Failed to load following:', error);
      if (replace) setFollowing({ users: [], page: 1, total: 0, hasMore: false, loading: false, loadingMore: false });
      else setFollowing((prev) => ({ ...prev, loading: false, loadingMore: false }));
    }
  }, [currentUserId, isOwnProfile, userId]);

  const loadSearch = useCallback(async (query) => {
    if (!query.trim()) { setSearchResults({ users: [], loading: false }); return; }
    setSearchResults((prev) => ({ ...prev, loading: true }));
    try {
      let users = await searchUsers(query, PAGE_LIMIT);
      users = users.filter((u) => String(getUserId(u)) !== String(currentUserId));
      const ids = users.map(getUserId).filter(Boolean);
      if (ids.length && currentUserId) {
        try {
          const statuses = await bulkCheckFollowStatus(ids);
          const statusMap = new Map((statuses || []).map((item) => [String(item.userId), item]));
          users = users.map((user) => ({ ...user, ...(statusMap.get(String(getUserId(user))) || {}) }));
        } catch { /* non-fatal */ }
      }
      setSearchResults({ users, loading: false });
    } catch (error) {
      console.error('Failed to search people:', error);
      setSearchResults({ users: [], loading: false });
    }
  }, [currentUserId]);

  // Debounced fetch for whichever tab is active, re-firing whenever the tab
  // or the search box changes.
  useEffect(() => {
    if (!isOpen || !userId) return undefined;
    const timeout = setTimeout(() => {
      if (tab === 'followers') loadFollowers(1, search, true);
      else if (tab === 'following') loadFollowing(1, search, true);
      else loadSearch(search);
    }, 250);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, tab, search, userId]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleScroll = useCallback((event) => {
    const node = event.currentTarget;
    const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 120;
    if (!atBottom) return;
    if (tab === 'followers' && followers.hasMore && !followers.loading && !followers.loadingMore) {
      loadFollowers(followers.page + 1, search, false);
    } else if (tab === 'following' && following.hasMore && !following.loading && !following.loadingMore) {
      loadFollowing(following.page + 1, search, false);
    }
  }, [tab, followers, following, search, loadFollowers, loadFollowing]);

  const handleFollowBack = async (targetUserId) => {
    if (!targetUserId || actionUserId) return;
    setActionUserId(targetUserId);
    try {
      await followUser(targetUserId);
      setFollowers((prev) => ({ ...prev, users: prev.users.map((u) => (getUserId(u) === targetUserId ? { ...u, isFollowing: true } : u)) }));
      setSearchResults((prev) => ({ ...prev, users: prev.users.map((u) => (getUserId(u) === targetUserId ? { ...u, isFollowing: true } : u)) }));
    } catch (error) {
      console.error('Failed to follow user:', error);
    } finally {
      setActionUserId('');
    }
  };

  const handleToggleFollow = async (targetUserId, isFollowing) => {
    if (!targetUserId || actionUserId) return;
    setActionUserId(targetUserId);
    try {
      if (isFollowing) await unfollowUser(targetUserId);
      else await followUser(targetUserId);
      setFollowing((prev) => ({ ...prev, users: prev.users.map((u) => (getUserId(u) === targetUserId ? { ...u, isFollowing: !isFollowing } : u)) }));
      setSearchResults((prev) => ({ ...prev, users: prev.users.map((u) => (getUserId(u) === targetUserId ? { ...u, isFollowing: !isFollowing } : u)) }));
    } catch (error) {
      console.error('Failed to update following status:', error);
    } finally {
      setActionUserId('');
    }
  };

  const handleRemoveFollower = async (followerId) => {
    if (!followerId || actionUserId) return;
    setActionUserId(followerId);
    try {
      await removeFollower(followerId);
      setFollowers((prev) => ({ ...prev, users: prev.users.filter((u) => getUserId(u) !== followerId), total: Math.max(0, prev.total - 1) }));
    } catch (error) {
      console.error('Failed to remove follower:', error);
    } finally {
      setActionUserId('');
    }
  };

  const openProfile = useCallback((targetUser) => {
    const targetUserId = getUserId(targetUser);
    if (!targetUserId) return;
    onClose();
    navigate(`/profile/${targetUserId}`);
  }, [navigate, onClose]);

  const activeList = tab === 'followers' ? followers : tab === 'following' ? following : null;
  const isLoading = tab === 'search' ? searchResults.loading : (activeList?.loading ?? false);
  const rows = tab === 'search' ? searchResults.users : (activeList?.users ?? []);

  const emptyLabel = useMemo(() => {
    if (tab === 'followers') return search.trim() ? 'No followers found for that search.' : 'No followers yet.';
    if (tab === 'following') return search.trim() ? 'No following users found for that search.' : 'Not following anyone yet.';
    return search.trim() ? `No people found for "${search}".` : 'Search for people to follow by name or username.';
  }, [tab, search]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center bg-black/75 backdrop-blur-sm md:items-center" onClick={onClose}>
      <div
        className="flex h-[100dvh] w-full flex-col overflow-hidden rounded-none bg-white dark:bg-zinc-900 text-gray-900 dark:text-white md:h-[72vh] md:max-h-[720px] md:w-full md:max-w-lg md:rounded-3xl md:border border-gray-100 dark:border-white/10"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-white/10 px-5 py-4">
          <div className="flex items-center gap-5">
            {TABS.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`text-sm font-semibold transition-colors ${
                  tab === key ? 'text-gray-900 dark:text-white' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                }`}
              >
                {label}
                {key !== 'search' && (
                  <span className={`ml-1 text-xs ${tab === key ? 'text-gray-500 dark:text-gray-400' : 'text-gray-300 dark:text-gray-600'}`}>
                    {key === 'followers' ? followers.total || '' : following.total || ''}
                  </span>
                )}
              </button>
            ))}
          </div>
          <button onClick={onClose} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div className="border-b border-gray-100 dark:border-white/10 px-4 py-3">
          <div className="flex items-center gap-3 rounded-full bg-gray-100 dark:bg-zinc-800 px-4 py-3 text-sm">
            <Search size={16} className="text-gray-400 dark:text-white/50" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={tab === 'search' ? 'Search by name or username' : 'Search'}
              className="w-full bg-transparent outline-none text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-white/50"
            />
          </div>
        </div>

        <div ref={scrollRef} onScroll={handleScroll} className="flex-1 overflow-y-auto px-2 py-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {isLoading && rows.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 size={24} className="animate-spin text-orange-400" />
            </div>
          ) : rows.length === 0 ? (
            <div className="flex h-full items-center justify-center px-6 text-center text-sm text-gray-400">
              {emptyLabel}
            </div>
          ) : (
            <>
              {rows.map((user) => {
                const targetUserId = getUserId(user);
                const isFollowingUser = Boolean(user.isFollowing);
                const showFollowBadge = tab === 'followers' && !isFollowingUser && targetUserId !== currentUserId;

                return (
                  <div key={targetUserId} className="group flex items-center gap-3 rounded-2xl px-3 py-3 transition hover:bg-gray-100 dark:hover:bg-zinc-800/80">
                    <button type="button" onClick={() => openProfile(user)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                      <Avatar user={user} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-medium group-hover:font-semibold text-gray-900 dark:text-white">{getUserName(user)}</p>
                          {showFollowBadge ? (
                            <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[11px] font-semibold text-blue-500 dark:text-blue-400">Follow</span>
                          ) : null}
                        </div>
                        <p className="truncate text-sm text-gray-500 dark:text-gray-400">{getFullName(user)}</p>
                      </div>
                    </button>

                    {tab === 'followers' ? (
                      isOwnProfile ? (
                        <button type="button" onClick={() => handleRemoveFollower(targetUserId)} disabled={actionUserId === targetUserId}
                          className="rounded-full border border-gray-200 dark:border-white/10 bg-gray-100 dark:bg-zinc-800 px-4 py-2 text-sm font-medium text-gray-900 dark:text-white transition hover:bg-gray-200 dark:hover:bg-zinc-700 disabled:opacity-60">
                          {actionUserId === targetUserId ? 'Removing...' : 'Remove'}
                        </button>
                      ) : showFollowBadge ? (
                        <button type="button" onClick={() => handleFollowBack(targetUserId)} disabled={actionUserId === targetUserId}
                          className="rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm font-medium text-blue-500 transition hover:bg-blue-500/20 disabled:opacity-60 dark:text-blue-400">
                          {actionUserId === targetUserId ? 'Following...' : 'Follow'}
                        </button>
                      ) : null
                    ) : targetUserId !== currentUserId ? (
                      <button type="button" onClick={() => handleToggleFollow(targetUserId, isFollowingUser)} disabled={actionUserId === targetUserId}
                        className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition disabled:opacity-60 ${
                          isFollowingUser
                            ? 'border border-gray-200 dark:border-white/10 bg-gray-100 dark:bg-zinc-800 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-zinc-700'
                            : 'bg-blue-500 text-white hover:bg-blue-600'
                        }`}>
                        {actionUserId === targetUserId ? 'Updating...' : (isFollowingUser ? 'Following' : 'Follow')}
                      </button>
                    ) : null}
                  </div>
                );
              })}
              {(tab === 'followers' ? followers.loadingMore : tab === 'following' ? following.loadingMore : false) ? (
                <div className="flex justify-center py-4">
                  <Loader2 size={20} className="animate-spin text-orange-400" />
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
