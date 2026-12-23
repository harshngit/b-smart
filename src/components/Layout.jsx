import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import BottomNav from './BottomNav';
import TopBar from './TopBar';
import Sidebar from './Sidebar';
import CreatePostModal from './CreatePostModal';
import OnboardingTour from './OnboardingTour';
import CoinRewardModal from './CoinRewardModal';
import api from '../lib/api';
import { fetchMe, setUser, clearDailyReward } from '../store/authSlice';
import { setWalletBalance } from '../store/walletSlice';
import { toggleMessagesPanel } from '../store/chatPopupsSlice';


const Layout = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const { userObject, dailyReward } = useSelector((state) => state.auth);
  const chatConversations = useSelector((state) => state.chat?.conversations || []);
  const chatUnreadCount = useSelector((state) =>
    Object.values(state.chat?.unreadCounts || {}).reduce((sum, count) => sum + Number(count || 0), 0)
  );
  const isMessagesPanelOpen = useSelector((state) => state.chatPopups?.isPanelOpen);
  const isMessagesPage = location.pathname.startsWith('/messages');
  const isProfilePage = location.pathname.startsWith('/profile');
  const isSettingsPage = location.pathname.startsWith('/settings');
  const isExcludedPage = ['/promote'].includes(location.pathname) || isMessagesPage || isProfilePage || isSettingsPage;
  const isFullScreenPage = ['/reels', '/promote', '/ads'].includes(location.pathname);
  const showTopBar = !isExcludedPage && !isFullScreenPage;

  const currentUserId = userObject?._id || userObject?.id;
  const recentConversations = useMemo(() => (
    [...chatConversations]
      .sort((a, b) => new Date(b.lastMessageAt || 0) - new Date(a.lastMessageAt || 0))
      .slice(0, 3)
  ), [chatConversations]);


  // The AdSense script itself is now loaded statically from index.html's
  // <head> on every page (required for AdSense's site-ownership
  // verification to see it) — no need to inject it from here anymore.

  // Direct /wallet/me call — syncs Redux so TopBar and the Home search bar's
  // wallet chip stay live.
  const loadWallet = useCallback(async () => {
    try {
      const res = await api.get('/wallet/me');
      const data = res?.data;
      const bal =
        data?.wallet?.balance ??
        data?.balance ??
        data?.data?.wallet?.balance ??
        data?.data?.balance ??
        null;
      if (bal !== null && bal !== undefined) {
        dispatch(setWalletBalance(Math.floor(Number(bal))));
      }
    } catch {
      // silent — keep last known value
    }
  }, [dispatch]);

  useEffect(() => {
    const userId = userObject?._id || userObject?.id;
    if (!userId) return;
    loadWallet();
    const interval = setInterval(loadWallet, 30000);
    return () => clearInterval(interval);
  }, [loadWallet, userObject?._id, userObject?.id]);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createType, setCreateType] = useState('post');
  const [showProfileSetup, setShowProfileSetup] = useState(false);
  const [savingProfileSetup, setSavingProfileSetup] = useState(false);
  const [profileSetupError, setProfileSetupError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const userId = userObject?._id || userObject?.id || '';

  const initialSetupState = useMemo(() => {
    const rawGender = (userObject?.gender || userObject?.sex || '').toString().toLowerCase();
    const gender = rawGender === 'male' || rawGender === 'female' ? rawGender : '';
    const a = userObject?.address || {};
    return {
      gender,
      age: userObject?.age ? String(userObject.age) : '',
      address_line1: a.address_line1 || a.addressLine1 || '',
      address_line2: a.address_line2 || a.addressLine2 || '',
      pincode: a.pincode || '',
      city: a.city || '',
      state: a.state || '',
      country: a.country || '',
    };
  }, [userObject?.address, userObject?.gender, userObject?.sex, userObject?.age]);

  const [profileSetupForm, setProfileSetupForm] = useState(initialSetupState);

  useEffect(() => {
    setProfileSetupForm(initialSetupState);
  }, [initialSetupState]);

  // Profile setup popup disabled — users complete their profile via Settings > Account

  const closeProfileSetup = useCallback(() => {
    const key = userId ? `profile_setup_dismissed_${userId}` : 'profile_setup_dismissed';
    sessionStorage.setItem(key, '1');
    setShowProfileSetup(false);
    setProfileSetupError('');
    setSaveSuccess(false);
  }, [userId]);

  // ── Save handler: PATCH /api/users/{id} → then re-fetch /api/auth/me ──────
  const saveProfileSetup = useCallback(async () => {
    const gender = (profileSetupForm.gender || '').toLowerCase();
    const age = parseInt(profileSetupForm.age || '', 10);
    const address = {
      address_line1: profileSetupForm.address_line1 || '',
      address_line2: profileSetupForm.address_line2 || '',
      pincode: profileSetupForm.pincode || '',
      city: profileSetupForm.city || '',
      state: profileSetupForm.state || '',
      country: profileSetupForm.country || '',
    };

    if (!gender) {
      setProfileSetupError('Please select your gender.');
      return;
    }
    if (!age || age < 13 || age > 100) {
      setProfileSetupError('Please enter a valid age (13–100).');
      return;
    }
    if (!address.address_line1 || !address.pincode || !address.city || !address.state || !address.country) {
      setProfileSetupError('Please fill all required address fields (Address Line 1, Pincode, City, State, Country).');
      return;
    }

    if (!userId) {
      setProfileSetupError('User session not found. Please log in again.');
      return;
    }

    setSavingProfileSetup(true);
    setProfileSetupError('');
    setSaveSuccess(false);

    const payload = {
      gender,
      age,
      address,
      // Also derive location string from city + country for convenience
      location: [address.city, address.country].filter(Boolean).join(', '),
    };

    try {
      // Step 1: PATCH /api/users/{id}
      await api.patch(`/users/${userId}`, payload);
    } catch {
      // Fallback: try PUT if PATCH not supported
      try {
        await api.put(`/users/${userId}`, payload);
      } catch {
        setSavingProfileSetup(false);
        setProfileSetupError('Failed to save profile. Please try again.');
        return;
      }
    }

    // Step 2: Re-fetch /api/auth/me to refresh Redux store with latest data
    try {
      const meRes = await api.get('/auth/me');
      const freshUser =
        meRes?.data?.user ??
        meRes?.data?.data ??
        meRes?.data;

      if (freshUser && typeof freshUser === 'object') {
        dispatch(setUser(freshUser));
      } else {
        // Fallback: use fetchMe thunk
        dispatch(fetchMe());
      }
    } catch {
      // Even if re-fetch fails, still dispatch fetchMe as fallback
      dispatch(fetchMe());
    }

    setSavingProfileSetup(false);
    setSaveSuccess(true);

    // Close after a short success flash
    setTimeout(() => {
      setShowProfileSetup(false);
      setSaveSuccess(false);
    }, 900);
  }, [dispatch, profileSetupForm, userId]);

  const handleOpenCreateModal = (type = 'post') => {
    setCreateType(type);
    setIsCreateModalOpen(true);
  };

  const field = (name, label, placeholder, type = 'text') => (
    <div className="space-y-1">
      <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
        {label}
        {['address_line1', 'pincode', 'city', 'state', 'country'].includes(name) && (
          <span className="text-red-400 ml-0.5">*</span>
        )}
      </label>
      <input
        type={type}
        value={profileSetupForm[name]}
        onChange={(e) => setProfileSetupForm((p) => ({ ...p, [name]: e.target.value }))}
        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-insta-pink/20 focus:border-insta-pink transition-all text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600"
        placeholder={placeholder}
      />
    </div>
  );

  return (
    <div className={`flex min-h-screen ${isMessagesPage ? 'bg-white' : 'bg-page'} dark:bg-black md:pb-0 ${isFullScreenPage ? 'pb-0' : 'pb-16'}`}>
      <Sidebar onOpenCreateModal={handleOpenCreateModal} />

<div className="flex-1 min-w-0 min-h-screen md:ml-20">
        {showTopBar && <TopBar />}

        <div className={`
          ${showTopBar ? 'pt-16' : 'pt-0'} md:pt-0
          w-full
        `}>
          {/* Main content */}
          <div className={`
            w-full min-w-0
            ${isMessagesPage ? 'w-full' : ''}
          `}>
            <Outlet />
          </div>
        </div>
      </div>

      <BottomNav onOpenCreateModal={handleOpenCreateModal} />

      <CoinRewardModal
        isOpen={!!dailyReward?.granted}
        onClose={() => dispatch(clearDailyReward())}
        amount={dailyReward?.amount || 0}
        title="Daily reward!"
        message="Thanks for coming back today — here are some coins on us."
      />

      {/* Create Post Modal */}
      <CreatePostModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        initialType={createType}
      />

      {/* ── Profile Setup Modal ─────────────────────────────────────────── */}
      {showProfileSetup && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-[#1c1c1c] rounded-2xl border border-gray-100 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

            {/* Header */}
            <div className="px-5 py-4 border-b border-gray-100 dark:border-white/10 flex items-center justify-between shrink-0">
              <div className="min-w-0">
                <div className="text-base font-bold text-gray-900 dark:text-white">Complete your profile</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Add your details to continue.{' '}
                  <span className="text-red-400">* required</span>
                </div>
              </div>
              <button
                type="button"
                onClick={closeProfileSetup}
                className="w-9 h-9 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 flex items-center justify-center text-gray-500 dark:text-gray-300 transition-colors shrink-0"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {/* Scrollable body */}
            <div className="p-5 space-y-4 overflow-y-auto flex-1">

              {/* Error */}
              {profileSetupError && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-300 text-sm flex items-start gap-2">
                  <span className="mt-0.5 shrink-0">⚠️</span>
                  <span>{profileSetupError}</span>
                </div>
              )}

              {/* Success */}
              {saveSuccess && (
                <div className="p-3 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-900/30 text-green-600 dark:text-green-300 text-sm flex items-center gap-2">
                  <span>✅</span>
                  <span>Profile saved successfully!</span>
                </div>
              )}

              {/* Gender + Age row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Gender */}
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    Gender <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={profileSetupForm.gender}
                    onChange={(e) => setProfileSetupForm((p) => ({ ...p, gender: e.target.value }))}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-insta-pink/20 focus:border-insta-pink transition-all text-gray-900 dark:text-white"
                  >
                    <option value="" disabled>Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {/* Age */}
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
                    Age <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="number"
                    min="13"
                    max="100"
                    value={profileSetupForm.age}
                    onChange={(e) => setProfileSetupForm((p) => ({ ...p, age: e.target.value }))}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-insta-pink/20 focus:border-insta-pink transition-all text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600"
                    placeholder="e.g. 25"
                  />
                </div>
              </div>

              {/* Address Line 1 */}
              {field('address_line1', 'Address Line 1', 'Flat / House No., Building, Street')}

              {/* Address Line 2 */}
              {field('address_line2', 'Address Line 2 (optional)', 'Area, Landmark')}

              {/* Pincode + City */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {field('pincode', 'Pincode', '560001')}
                {field('city', 'City', 'Bengaluru')}
              </div>

              {/* State + Country */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {field('state', 'State', 'Karnataka')}
                {field('country', 'Country', 'India')}
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-gray-100 dark:border-white/10 flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={closeProfileSetup}
                disabled={savingProfileSetup}
                className="px-4 py-2 rounded-xl bg-gray-100 dark:bg-white/10 text-gray-800 dark:text-gray-200 font-semibold hover:bg-gray-200 dark:hover:bg-white/15 transition-colors disabled:opacity-50"
              >
                Later
              </button>
              <button
                type="button"
                onClick={saveProfileSetup}
                disabled={savingProfileSetup}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-insta-purple via-insta-pink to-insta-orange text-white font-bold shadow-lg shadow-insta-pink/20 disabled:opacity-70 flex items-center gap-2 transition-opacity"
              >
                {savingProfileSetup ? (
                  <>
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Saving…
                  </>
                ) : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Messages shortcut for Desktop — real recent conversations
          from the chat slice (kept live app-wide by Sidebar's socket sync).
          Clicking it opens the Messages panel (full conversation list) —
          picking a person FROM that panel is what opens their chat as a
          floating popup (Instagram-style), handled by FloatingChatManager. */}
      {!isExcludedPage && recentConversations.length > 0 && (
        <button
          type="button"
          onClick={() => dispatch(toggleMessagesPanel())}
          className={`hidden md:flex fixed bottom-6 right-8 z-50 bg-white dark:bg-[#262626] rounded-full shadow-lg py-2 pl-2 pr-4 items-center gap-2 border border-gray-100 dark:border-gray-800 transition-all duration-300 ease-out cursor-pointer ${
            isMessagesPanelOpen
              ? 'opacity-0 scale-90 translate-y-2 pointer-events-none'
              : 'opacity-100 scale-100 translate-y-0 animate-fade-in hover:scale-105'
          }`}
        >
          <div className="flex -space-x-2">
            {recentConversations.map((conversation) => {
              const person = !conversation.isGroup
                ? (conversation.participants || []).find((p) => String(p?._id) !== String(currentUserId)) || conversation.participants?.[0]
                : null;
              const avatar = person ? (person.avatar_url || person.avatar || person.profile_picture) : null;
              const label = person ? (person.username || person.full_name || 'U') : (conversation.groupName || 'Group');
              return (
                <div key={conversation._id} className="w-8 h-8 rounded-full border-2 border-white dark:border-[#262626] overflow-hidden bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-[10px] font-bold text-gray-500 dark:text-gray-300">
                  {avatar ? <img src={avatar} alt={label} className="w-full h-full object-cover" /> : label[0]?.toUpperCase()}
                </div>
              );
            })}
          </div>
          <span className="text-sm font-bold text-gray-900 dark:text-white">Messages</span>
          {chatUnreadCount > 0 && (
            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center leading-none">
              {chatUnreadCount > 99 ? '99+' : chatUnreadCount}
            </span>
          )}
        </button>
      )}


      <OnboardingTour />
    </div>
  );
};

export default Layout;
