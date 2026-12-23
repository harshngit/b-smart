import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import EmojiPicker from 'emoji-picker-react';
import { Phone, Video, Minus, X, Maximize2, Smile, Image as ImageIcon, Send } from 'lucide-react';
import * as chatService from '../../services/chatService';
import { emitSendMessage, emitTyping, emitStopTyping, emitMessageReactionUpdate, joinRoom, leaveRoom } from '../../socket/chatSocket';
import { markConversationRead } from '../../store/chatSlice';
import { closePopup, toggleMinimizePopup, setPopupMessages, appendPopupMessage, updatePopupMessage, setPopupLoading } from '../../store/chatPopupsSlice';
import { callOverlayRef } from '../../utils/callRefs';
import PopupMessageBubble from './PopupMessageBubble';
import VoiceRecorder from '../VoiceRecorder';

const otherParticipant = (conversation, currentUserId) => {
  if (conversation?.isGroup) return null;
  return (conversation?.participants || []).find((p) => String(p?._id) !== String(currentUserId)) || conversation?.participants?.[0];
};

const ChatPopupWindow = ({ popup }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const [input, setInput] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [sending, setSending] = useState(false);

  const currentUserId = useSelector((s) => s.auth?.userObject?._id || s.auth?.userObject?.id);
  const { conversationId, conversation, messages, isLoadingMessages, typingUserIds, minimized } = popup;
  const peer = conversation?.isGroup ? null : otherParticipant(conversation, currentUserId);
  const title = conversation?.isGroup ? (conversation.groupName || 'Group') : (peer?.username || peer?.full_name || 'User');
  const avatarUrl = conversation?.isGroup ? conversation?.groupAvatar : (peer?.avatar_url || peer?.avatar);
  const isTyping = typingUserIds?.length > 0;

  useEffect(() => {
    joinRoom(conversationId);
    dispatch(markConversationRead(conversationId));
    dispatch(setPopupLoading({ conversationId, isLoading: true }));
    chatService.getMessages(conversationId, 1, 20)
      .then((data) => {
        const list = Array.isArray(data?.messages) ? data.messages : (Array.isArray(data) ? data : []);
        // getMessages returns newest-first (same API ChatPage.jsx uses) — it
        // has to be reversed to oldest-first before display, otherwise the
        // most recent message (e.g. a just-sent "Hi") renders at the TOP of
        // the list instead of the bottom on every reopen/refetch.
        dispatch(setPopupMessages({ conversationId, messages: [...list].reverse(), page: 1, hasMore: list.length >= 20 }));
      })
      .catch(() => {})
      .finally(() => dispatch(setPopupLoading({ conversationId, isLoading: false })));

    return () => leaveRoom(conversationId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  // Opening the popup reads the conversation: tell the server about every
  // unseen incoming message (loaded now or arriving while it is open).
  const seenRequestedRef = useRef(new Set());
  useEffect(() => {
    if (minimized || !currentUserId || !messages?.length) return;
    const me = String(currentUserId);
    const pending = messages.filter((message) => (
      message?._id
      && !message.isDeleted
      && String(message?.sender?._id || message?.sender) !== me
      && !(message.seenBy || []).some((id) => String(id?._id || id) === me)
      && !seenRequestedRef.current.has(message._id)
    ));
    if (!pending.length) return;
    pending.forEach((message) => seenRequestedRef.current.add(message._id));
    dispatch(markConversationRead(conversationId));
    chatService.markMessagesSeen(pending).then((results) => {
      results.forEach((reply, id) => { if (reply === null) seenRequestedRef.current.delete(id); });
    });
  }, [messages, minimized, currentUserId, conversationId, dispatch]);

  useEffect(() => {
    if (!minimized) bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length, minimized]);

  const handleSend = async (text) => {
    const trimmed = (text ?? input).trim();
    if (!trimmed || sending) return;
    setSending(true);
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    try {
      const sent = await chatService.sendMessage(conversationId, { text: trimmed });
      const message = sent?.message || sent;
      dispatch(appendPopupMessage({ conversationId, message }));
      emitSendMessage({ conversationId, message });
      emitStopTyping(conversationId, currentUserId);
    } catch {
      setInput(trimmed);
    } finally {
      setSending(false);
    }
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    emitTyping(conversationId, currentUserId);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => emitStopTyping(conversationId, currentUserId), 2000);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 90)}px`;
  };

  const handleAttachImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      // uploadChatMedia only stores the file and hands back { media: [...] }
      // — it is NOT itself a chat message (no sender, no _id). The actual
      // message has to be created via sendMessage, same as ChatPage does,
      // otherwise the "message" we'd append has no sender and renders on the
      // wrong side of the thread.
      const uploaded = await chatService.uploadChatMedia(conversationId, file);
      const item = Array.isArray(uploaded?.media) ? uploaded.media[0] : (uploaded?.mediaUrl ? uploaded : null);
      if (!item?.mediaUrl) return;
      const sent = await chatService.sendMessage(conversationId, { mediaUrl: item.mediaUrl, mediaType: item.mediaType });
      const message = sent?.message || sent;
      dispatch(appendPopupMessage({ conversationId, message }));
      emitSendMessage({ conversationId, message });
    } catch { /* non-fatal, mirrors main ChatPage's silent-fail-and-retry UX */ }
  };

  const handleSendVoice = async (audioBlob, duration) => {
    try {
      const uploaded = await chatService.uploadVoiceMessage(conversationId, audioBlob, duration);
      const message = uploaded?.message || uploaded;
      dispatch(appendPopupMessage({ conversationId, message }));
      emitSendMessage({ conversationId, message });
    } catch { /* non-fatal */ }
    setIsRecording(false);
  };

  const handleReact = async (message, emoji) => {
    try {
      await chatService.addMessageReaction(message._id, emoji);
      const reactions = [...(message.reactions || []).filter((r) => String(r.userId || r.user?._id || r.user) !== String(currentUserId)), { userId: currentUserId, emoji }];
      dispatch(updatePopupMessage({ conversationId, messageId: message._id, changes: { reactions } }));
      emitMessageReactionUpdate(conversationId, message._id, 'add', emoji, reactions, currentUserId);
    } catch { /* non-fatal */ }
  };

  const handleRemoveReaction = async (message) => {
    try {
      await chatService.removeMessageReaction(message._id);
      const reactions = (message.reactions || []).filter((r) => String(r.userId || r.user?._id || r.user) !== String(currentUserId));
      dispatch(updatePopupMessage({ conversationId, messageId: message._id, changes: { reactions } }));
      emitMessageReactionUpdate(conversationId, message._id, 'remove', null, reactions, currentUserId);
    } catch { /* non-fatal */ }
  };

  const handleExpand = () => {
    dispatch(closePopup(conversationId));
    navigate(`/messages/${conversationId}`);
  };

  const startCall = (callType) => {
    if (!peer?._id) return;
    callOverlayRef.current?.startCall(peer._id, { id: peer._id, name: title, avatar: avatarUrl }, callType);
  };

  return (
    <div
      className="w-[320px] bg-white dark:bg-[#121212] rounded-t-2xl shadow-2xl border border-gray-200 dark:border-white/10 flex flex-col overflow-hidden animate-in slide-in-from-bottom-6 fade-in zoom-in-95 duration-300 ease-out transition-[height] motion-safe:duration-200"
      style={{ height: minimized ? 'auto' : 420 }}
    >
      {/* Header */}
      <button
        type="button"
        onClick={() => dispatch(toggleMinimizePopup(conversationId))}
        className="flex items-center gap-2 px-3 py-2.5 bg-gray-50 dark:bg-[#1a1a1a] border-b border-gray-100 dark:border-white/10 text-left"
      >
        <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden flex items-center justify-center text-[11px] font-bold text-gray-500 shrink-0">
          {avatarUrl ? <img src={avatarUrl} alt={title} className="w-full h-full object-cover" /> : title[0]?.toUpperCase()}
        </div>
        <span className="flex-1 min-w-0 truncate text-sm font-semibold text-gray-900 dark:text-white">{title}</span>
        <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
          {!conversation?.isGroup && (
            <>
              <button type="button" onClick={() => startCall('voice')} className="p-1.5 rounded-full hover:bg-gray-200 dark:hover:bg-white/10 text-gray-600 dark:text-gray-300" title="Voice call">
                <Phone size={15} />
              </button>
              <button type="button" onClick={() => startCall('video')} className="p-1.5 rounded-full hover:bg-gray-200 dark:hover:bg-white/10 text-gray-600 dark:text-gray-300" title="Video call">
                <Video size={15} />
              </button>
            </>
          )}
          <button type="button" onClick={handleExpand} className="p-1.5 rounded-full hover:bg-gray-200 dark:hover:bg-white/10 text-gray-600 dark:text-gray-300" title="Open full chat">
            <Maximize2 size={14} />
          </button>
          <button type="button" onClick={() => dispatch(toggleMinimizePopup(conversationId))} className="p-1.5 rounded-full hover:bg-gray-200 dark:hover:bg-white/10 text-gray-600 dark:text-gray-300" title="Minimize">
            <Minus size={15} />
          </button>
          <button type="button" onClick={() => dispatch(closePopup(conversationId))} className="p-1.5 rounded-full hover:bg-gray-200 dark:hover:bg-white/10 text-gray-600 dark:text-gray-300" title="Close">
            <X size={15} />
          </button>
        </div>
      </button>

      {!minimized && (
        <>
          <div className="flex-1 overflow-y-auto px-3 py-3">
            {isLoadingMessages && messages.length === 0 ? (
              <p className="text-center text-xs text-gray-400 mt-8">Loading…</p>
            ) : (
              messages.map((message) => (
                <PopupMessageBubble
                  key={message._id}
                  message={message}
                  isMine={String(message?.sender?._id || message?.sender) === String(currentUserId)}
                  currentUserId={currentUserId}
                  onReact={handleReact}
                  onRemoveReaction={handleRemoveReaction}
                />
              ))
            )}
            {isTyping && <p className="text-xs text-gray-400 italic">typing…</p>}
            <div ref={bottomRef} />
          </div>

          <div className="border-t border-gray-100 dark:border-white/10 p-2 relative">
            {showEmoji && (
              <div className="absolute bottom-full left-0 mb-1 z-30">
                <EmojiPicker onEmojiClick={(e) => setInput((v) => v + e.emoji)} width={280} height={320} />
              </div>
            )}
            {/* Same pill-composer styling as the full ChatPage (rounded-[28px],
                border + focus-within glow) — just scaled down for the popup width.
                VoiceRecorder stays mounted at all times here (exactly like
                ChatPage does) instead of being swapped in only after a click —
                its own idle button IS the mic trigger and starts recording on
                the very first click; onStateChange keeps isRecording in sync
                so the rest of the row hides/shows around it. */}
            <div className={`flex items-end rounded-[24px] bg-gray-50 dark:bg-[#1a1a1a] border border-gray-200 dark:border-white/5 py-1.5 shadow-sm focus-within:shadow-md focus-within:border-gray-300 dark:focus-within:border-white/20 transition-all ${isRecording ? 'px-2.5' : 'gap-1 px-2'}`}>
              {!isRecording && (
                <>
                  <button type="button" onClick={() => setShowEmoji((v) => !v)} className="p-1.5 rounded-full text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 transition-colors shrink-0">
                    <Smile size={18} />
                  </button>
                  <textarea
                    ref={textareaRef}
                    value={input}
                    rows={1}
                    onChange={handleInputChange}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                    placeholder="Message…"
                    className="flex-1 min-w-0 resize-none bg-transparent text-sm leading-snug outline-none placeholder:text-gray-400 dark:placeholder:text-gray-500 text-gray-900 dark:text-white px-1 py-1 max-h-[90px] overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                  />
                  <input type="file" accept="image/*,video/*" ref={fileInputRef} className="hidden" onChange={handleAttachImage} />
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="p-1.5 rounded-full text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 transition-colors shrink-0">
                    <ImageIcon size={18} />
                  </button>
                </>
              )}
              <div className={isRecording ? 'flex-1' : 'flex-shrink-0'}>
                <VoiceRecorder onSend={handleSendVoice} onCancel={() => setIsRecording(false)} onStateChange={setIsRecording} compact />
              </div>
              {!isRecording && input.trim() ? (
                <button type="button" onClick={() => handleSend()} disabled={sending} className="p-1.5 rounded-full text-[#fa3f5e] transition hover:bg-[#fa3f5e]/10 shrink-0 disabled:opacity-50">
                  <Send size={18} />
                </button>
              ) : null}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ChatPopupWindow;
