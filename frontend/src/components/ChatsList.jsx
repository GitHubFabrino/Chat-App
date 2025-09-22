import React, { useEffect } from 'react'
import { useChatStore } from '../store/useChatStore'
import UsersLoadingSkeleton from './UsersLoadingSkeleton'
import NoChatsFound from './NoChatsFound'
import { useAuthStore } from '../store/useAuthStore'

function ChatsList() {

  const {
    activeTab,
    selectedUser,
    allContacts,
    chats,
    messages,
    getMyChatPartners,
    getAllContacts,
    setSelectedUser,
    isUserLoading,
    typingUsers,
    handleUserTyping,
    unHandleUserTyping,
    isMessagesLoading,
    isSoundEnabled } = useChatStore();

  const { onlineUsers, socket } = useAuthStore();

  useEffect(() => {
    if (!socket) return;
    handleUserTyping();
    unHandleUserTyping();
    return () => {
      socket.off('userIsTyping', handleUserTyping);
      socket.off('userIsNotTyping', unHandleUserTyping);
    };

  }, [socket, selectedUser, typingUsers]);
  useEffect(() => {
    getMyChatPartners();
  }, [getMyChatPartners]);

  if (isUserLoading) return <UsersLoadingSkeleton />
  if (chats.length === 0) return <NoChatsFound />




  return (
    <>
      {chats.map((chat) => (
        <div
          key={chat._id}
          className="bg-cyan-500/10 p-4 rounded-lg cursor-pointer hover:bg-cyan-500/20 transition-colors"
          onClick={() => setSelectedUser(chat)}
        >
          <div className="flex items-center gap-3">
            <div className={`avatar ${onlineUsers.includes(chat._id) ? "online" : "offline"}`}>
              <div className="size-12 rounded-full">
                <img src={chat.profilePicture || "/avatar.png"} alt={chat.fullname} />
              </div>
            </div>
            <div className="flex flex-col w-full">
              <h4 className="text-slate-200 font-medium truncate">{chat.fullname}</h4>
              {typingUsers.senderId === chat._id && typingUsers.isTyping && selectedUser?._id !== chat._id && (
                <div className="flex items-center gap-1 text-xs text-slate-400">
                  <span className="animate-pulse">Is typing</span>
                  <span className="animate-bounce inline-block">.</span>
                  <span className="animate-bounce inline-block [animation-delay:0.2s]">.</span>
                  <span className="animate-bounce inline-block [animation-delay:0.4s]">. </span>
                </div>
              )}
              {chat.lastMessage && (
                <div className="flex items-center gap-2 justify-between  w-full">
                  <p className="text-slate-400 text-sm truncate">
                    {chat.lastMessage.isFromCurrentUser ? "Vous: " : ""}
                    {chat.lastMessage.content}
                  </p>
                  <p className="text-slate-400 text-xs truncate">
                    {new Date(chat.lastMessage.date).toLocaleString('fr-FR', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              )}

            </div>
          </div>
        </div>
      ))}
    </>
  );
}

export default ChatsList