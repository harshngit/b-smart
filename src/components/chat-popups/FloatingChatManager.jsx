import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { initChatSocket, removeChatSocketCallbacks } from '../../socket/chatSocket';
import { appendPopupMessage, setPopupTyping, updatePopupMessage } from '../../store/chatPopupsSlice';
import ChatPopupWindow from './ChatPopupWindow';
import MessagesPanel from './MessagesPanel';

// Mounted once, globally (see App.jsx, alongside CallOverlay/GroupCallOverlay)
// so popups survive page navigation. Registers its OWN set of chat-socket
// callbacks — chatSocket.js supports multiple independent subscribers per
// event, so this coexists with whatever ChatPage registers when it's open.
const FloatingChatManager = ({ currentUserId, token }) => {
  const dispatch = useDispatch();
  const popups = useSelector((s) => s.chatPopups.popups);
  const isPanelOpen = useSelector((s) => s.chatPopups.isPanelOpen);

  useEffect(() => {
    if (!token) return undefined;

    const onNewMessage = ({ conversationId, message }) => {
      if (!conversationId || !message) return;
      dispatch(appendPopupMessage({ conversationId, message }));
    };
    const onUserTyping = ({ conversationId, userId }) => {
      if (userId === currentUserId) return;
      dispatch(setPopupTyping({ conversationId, userId, isTyping: true }));
    };
    const onUserStopTyping = ({ conversationId, userId }) => {
      dispatch(setPopupTyping({ conversationId, userId, isTyping: false }));
    };
    const onMessageReactionUpdate = ({ conversationId, messageId, reactions }) => {
      dispatch(updatePopupMessage({ conversationId, messageId, changes: { reactions } }));
    };
    const onMessageRemoved = ({ conversationId, messageId }) => {
      dispatch(updatePopupMessage({ conversationId, messageId, changes: { isDeleted: true } }));
    };

    const callbacks = { onNewMessage, onUserTyping, onUserStopTyping, onMessageReactionUpdate, onMessageRemoved };
    initChatSocket(token, callbacks, currentUserId);
    return () => removeChatSocketCallbacks(callbacks);
  }, [token, currentUserId, dispatch]);

  if (!popups.length && !isPanelOpen) return null;

  // Popups stack to the LEFT of the Messages panel, newest closest to it —
  // a row-reverse flex so the panel (last in markup) stays rightmost
  // regardless of how many popups are open. The Messages pill itself fades
  // out (see Layout.jsx) whenever the panel is open, so this sits at the
  // exact same bottom-6 line the pill occupies — equal bottom gap either way.
  return (
    <div className="hidden md:flex fixed bottom-6 right-8 z-40 flex-row-reverse items-end gap-3">
      {isPanelOpen && <MessagesPanel currentUserId={currentUserId} />}
      {popups.map((popup) => (
        <ChatPopupWindow key={popup.conversationId} popup={popup} />
      ))}
    </div>
  );
};

export default FloatingChatManager;
