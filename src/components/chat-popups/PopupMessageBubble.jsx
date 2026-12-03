import React, { useState } from 'react';
import VoiceMessageBubble from '../VoiceMessageBubble';

const REACTION_EMOJIS = ['❤️', '😂', '😮', '😢', '😡', '👍'];

const isVideoUrl = (url) => /\.(mp4|mov|webm|m3u8)(\?.*)?$/i.test(String(url || ''));

const getOwnReaction = (message, userId) =>
  (message?.reactions || []).find((r) => String(r.userId || r.user?._id || r.user) === String(userId));

const PopupMessageBubble = ({ message, isMine, currentUserId, onReact, onRemoveReaction }) => {
  const [showPicker, setShowPicker] = useState(false);
  const reactions = message?.reactions || [];
  const ownReaction = getOwnReaction(message, currentUserId);
  const reactionLabel = reactions.length
    ? (reactions.length > 1 ? `${ownReaction?.emoji || reactions[0]?.emoji || ''} ${reactions.length}` : (ownReaction?.emoji || reactions[0]?.emoji))
    : null;

  const bubbleClass = isMine
    ? 'bg-[#fa3f5e] text-white'
    : 'bg-gray-100 dark:bg-[#262626] text-gray-900 dark:text-white';

  return (
    <div className={`mb-2.5 flex group ${isMine ? 'justify-end' : 'justify-start'}`}>
      <div className={`relative max-w-[78%] min-w-0 flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
        {showPicker && (
          <div
            className={`absolute ${isMine ? 'right-0' : 'left-0'} -top-9 z-20 flex gap-1 rounded-full bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-white/10 px-2 py-1 shadow-lg`}
            onMouseLeave={() => setShowPicker(false)}
          >
            {REACTION_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                className="text-sm hover:scale-125 transition-transform"
                onClick={() => { onReact(message, emoji); setShowPicker(false); }}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        <div
          className="relative"
          onDoubleClick={() => setShowPicker((v) => !v)}
        >
          {message.mediaUrl ? (
            message.mediaType === 'audio' ? (
              <VoiceMessageBubble message={message} isMine={isMine} />
            ) : (
              <div className="rounded-2xl overflow-hidden max-w-[220px]">
                {message.mediaType === 'video' || isVideoUrl(message.mediaUrl) ? (
                  <video src={message.mediaUrl} controls className="block w-full max-h-56 object-cover" />
                ) : (
                  <img src={message.mediaUrl} alt="attachment" className="block w-full max-h-56 object-cover" />
                )}
              </div>
            )
          ) : null}

          {message.text ? (
            // overflow-wrap:break-word (Tailwind's break-words) deliberately does NOT
            // shrink a box's min-content size per spec — so a single long unspaced
            // string (no spaces to break at) still forced this flex-nested bubble to
            // overflow the popup. An explicit px max-width clamps it for real.
            <div className={`max-w-[230px] rounded-2xl px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap break-words ${bubbleClass} ${message.mediaUrl ? 'mt-1.5' : ''}`}>
              {message.text}
            </div>
          ) : null}

          {reactionLabel ? (
            <button
              type="button"
              onClick={() => ownReaction ? onRemoveReaction(message) : setShowPicker(true)}
              className={`absolute -bottom-2.5 ${isMine ? 'right-1' : 'left-1'} text-[11px] bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-white/10 rounded-full px-1.5 py-0.5 leading-none shadow-sm`}
            >
              {reactionLabel}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowPicker((v) => !v)}
              className="absolute -bottom-2.5 right-1 text-[11px] opacity-0 group-hover:opacity-100 transition-opacity bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-white/10 rounded-full px-1.5 py-0.5 leading-none shadow-sm"
            >
              +
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PopupMessageBubble;
