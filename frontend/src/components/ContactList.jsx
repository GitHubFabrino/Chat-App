import React , { useEffect } from 'react'
import { useChatStore } from '../store/useChatStore'
import UsersLoadingSkeleton from './UsersLoadingSkeleton'
import NoChatsFound from './NoChatsFound'
import { useAuthStore } from '../store/useAuthStore'
function ContactList() {


  const {
    activeTab ,
    selectedUser,
    allContacts , 
    chats , 
    messages , 
    getMyChatPartners,
    getAllContacts,
    setSelectedUser,
    isUserLoading , 
    isMessagesLoading , 
    isSoundEnabled } = useChatStore();
           const {onlineUsers} = useAuthStore();
    

useEffect(() => {
  getAllContacts();
}, [getAllContacts]);

if(isUserLoading) return <UsersLoadingSkeleton />
if(allContacts.length === 0) return <NoChatsFound />
  return (
    <>
     {allContacts.map((contact) => (
  <div
    key={contact._id}
    className="bg-cyan-500/10 p-4 rounded-lg cursor-pointer hover:bg-cyan-500/20 transition-colors"
    onClick={() => setSelectedUser(contact)}
  >
    <div className="flex items-center gap-3">
      <div className={`avatar ${onlineUsers.includes(contact._id) ? "online" : "offline"}`}>
        <div className="size-12 rounded-full">
          <img src={contact.profilePicture || "/avatar.png"} alt={contact.fullname} />
        </div>
      </div>
      <div className="flex-1 min-w-0"> {/* Ajout de flex-1 et min-w-0 pour le truncate */}
        <h4 className="text-slate-200 font-medium truncate">{contact.fullname}</h4>
        {/* Vérification de l'existence de lastMessage avant d'accéder à ses propriétés */}
        {contact.lastMessage ? (
          <div className="flex items-center gap-2 justify-between">
            <p className="text-slate-400 text-sm truncate">
              {contact.lastMessage.isFromCurrentUser ? "Vous: " : ""}
              {contact.lastMessage.content}
            </p>
            <p className="text-slate-400 text-xs truncate">
              {new Date(contact.lastMessage.date).toLocaleString('fr-FR', {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
        ) : (
          <p className="text-slate-400 text-sm italic">Aucun message</p>
        )}
      </div>
    </div>
  </div>
))}

    </>
  );
}

export default ContactList