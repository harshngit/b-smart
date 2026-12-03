import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Maximize2, X } from 'lucide-react';
import { openPopup, closeMessagesPanel } from '../../store/chatPopupsSlice';

const formatRelativeTime = (date) => {
  if (!date) return '';
  const diffMs = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return `${Math.floor(days / 7)}w`;
};

const lastMessagePreview = (conversation) => {
  const msg = conversation?.lastMessage;
  if (!msg) return 'No messages yet';
  if (msg.mediaType === 'audio') return 'Voice message';
  if (msg.mediaUrl) return 'Sent an attachment';
  return msg.text || '';
};

// The "pick a person" list — clicking "Messages" opens this, and clicking a
// row here is what opens that specific conversation as a floating popup.
// Mirrors Instagram's own Messages flyout: the list panel and the popups it
// spawns stay open side by side.
const MessagesPanel = ({ currentUserId }) => {
  const dispatch = useDispatch();
  const conversations = useSelector((s) => s.chat?.conversations || []);
  const sorted = [...conversations].sort((a, b) => new Date(b.lastMessageAt || 0) - new Date(a.lastMessageAt || 0));

  return (
    <div className="hidden md:flex w-[320px] h-[420px] bg-white dark:bg-[#121212] rounded-t-2xl shadow-2xl border border-gray-200 dark:border-white/10 flex-col overflow-hidden animate-in slide-in-from-bottom-6 fade-in zoom-in-95 duration-300 ease-out">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-white/10">
        <h2 className="text-base font-bold text-gray-900 dark:text-white">Messages</h2>
        <div className="flex items-center gap-1">
          <Link to="/messages" onClick={() => dispatch(closeMessagesPanel())} className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500 dark:text-gray-300" title="Open full inbox">
            <Maximize2 size={15} />
          </Link>
          <button type="button" onClick={() => dispatch(closeMessagesPanel())} className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-white/5 text-gray-500 dark:text-gray-300" title="Close">
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {sorted.length === 0 ? (
          <p className="text-center text-sm text-gray-400 mt-10 px-4">No conversations yet.</p>
        ) : (
          sorted.map((conversation) => {
            const person = !conversation.isGroup
              ? (conversation.participants || []).find((p) => String(p?._id) !== String(currentUserId)) || conversation.participants?.[0]
              : null;
            const avatar = person ? (person.avatar_url || person.avatar || person.profile_picture) : conversation.groupAvatar;
            const label = person ? (person.username || person.full_name || 'User') : (conversation.groupName || 'Group');
            const unread = Number(conversation.unreadCount || 0);

            return (
              <button
                key={conversation._id}
                type="button"
                onClick={() => dispatch(openPopup(conversation))}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-white/5 text-left"
              >
                <div className="w-11 h-11 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden flex items-center justify-center text-sm font-bold text-gray-500 shrink-0">
                  {avatar ? <img src={avatar} alt={label} className="w-full h-full object-cover" /> : label[0]?.toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`text-sm truncate ${unread > 0 ? 'font-bold text-gray-900 dark:text-white' : 'font-medium text-gray-800 dark:text-gray-200'}`}>{label}</p>
                  <p className={`text-xs truncate ${unread > 0 ? 'text-gray-700 dark:text-gray-300 font-semibold' : 'text-gray-400'}`}>{lastMessagePreview(conversation)}</p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="text-[11px] text-gray-400">{formatRelativeTime(conversation.lastMessageAt)}</span>
                  {unread > 0 && <span className="w-2 h-2 rounded-full bg-[#fa3f5e]" />}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};

export default MessagesPanel;
