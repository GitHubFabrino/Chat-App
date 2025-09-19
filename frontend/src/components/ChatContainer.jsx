import React , { useEffect , useRef } from 'react'
import { useChatStore } from '../store/useChatStore'
import ChatHeader from './ChatHeader'
import MessageInput from './MessageInput'
import MessagesLoadingSkeleton from './MessagesLoadingSkeleton'
import NoChatHistoryPlaceholder from './NoChatHistoryPlaceholder'
import { useAuthStore } from '../store/useAuthStore'
function ChatContainer() {
    const {
      activeTab ,
      selectedUser,
      allContacts , 
      chats , 
      messages , 
      getMyChatPartners,
      getAllContacts,
      getMessagesByUserId,
      setSelectedUser,
      isUserLoading , 
      isMessagesLoading , 
      isSoundEnabled , 
      subscribeToNewMessages,
      unsubscribeToNewMessages,
      typingUsers,
      handleUserTyping,
      unHandleUserTyping,
      testlearn } = useChatStore();
      const {authUser , socket} = useAuthStore();

      const messageEndRef = useRef(null);

      useEffect(() => {
        if(selectedUser) {
          getMessagesByUserId(selectedUser._id);
          subscribeToNewMessages();
          testlearn();
          return () => {
            unsubscribeToNewMessages();
          };
        }
      }, [selectedUser , getMessagesByUserId , subscribeToNewMessages , unsubscribeToNewMessages]);

      useEffect(() => {
        if(messageEndRef.current) {
          messageEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
      }, [messages, typingUsers]);

        useEffect(() => {
              if (!socket) return;
              handleUserTyping();
              unHandleUserTyping();
              return () => {
                socket.off('userIsTyping', handleUserTyping);
                socket.off('userIsNotTyping', unHandleUserTyping);
              };
              
            }, [socket, selectedUser, typingUsers]);
 


      return (
        <>
          <ChatHeader />
          <div className="flex-1 px-6 overflow-y-auto py-8">
            {messages.length > 0 && !isMessagesLoading ? (
              <div className="max-w-3xl mx-auto space-y-6">
                {messages.map((msg) => (
                  <div
                    key={msg._id}
                    className={`chat ${msg.senderId === authUser._id ? "chat-end" : "chat-start"}`}
                  >
                    <div
                      className={`chat-bubble relative ${
                        msg.senderId === authUser._id
                          ? "bg-cyan-600 text-white"
                          : "bg-slate-800 text-slate-200"
                      }`}
                    >
                      {msg.image && (
                        <img src={msg.image} alt="Shared" className="rounded-lg h-48 object-cover" />
                      )}
                      {msg.text && <p className="mt-2">{msg.text}</p>}
                      <p className="text-xs mt-1 opacity-75 flex items-center gap-1">
                        {new Date(msg.createdAt).toLocaleTimeString(undefined, {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                ))}
                {typingUsers.senderId === selectedUser._id && typingUsers.isTyping && (
                    <div className="chat-start">
                      <div className="chat-bubble relative bg-slate-800 text-slate-200">
                        <div className="flex gap-1 mt-2">
                          <span className="animate-bounce inline-block text-2xl">.</span>
                          <span className="animate-bounce inline-block text-2xl [animation-delay:0.2s]">.</span>
                          <span className="animate-bounce inline-block text-2xl [animation-delay:0.4s]">.</span>
                        </div>
                      </div>
                    </div>
                  )}

                {/* 👇 scroll target */}
                <div ref={messageEndRef} />
              </div>
            ) : isMessagesLoading ? (
              <MessagesLoadingSkeleton />
            ) : (
              <NoChatHistoryPlaceholder name={selectedUser.fullName} />
            )}
          </div>
    
          <MessageInput />
        </>
      );
    }

export default ChatContainer