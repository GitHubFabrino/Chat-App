import { create } from "zustand";
import axiosInstance from "../lib/axios";
import { toast } from "react-hot-toast";
import { useAuthStore } from "./useAuthStore";
import { useRef } from "react";

export const useChatStore = create((set, get) => ({
  allContacts: [],
  chats: [],
  messages: [],
  activeTab: "chats",
  selectedUser: null,
  isUserLoading: false,
  isMessagesLoading: false,
  isSoundEnabled: JSON.parse(localStorage.getItem("isSoundEnabled")) === true,
  count : 0,
  typingUsers : [],

  toggleSound: () => {
    localStorage.setItem("isSoundEnabled", !get().isSoundEnabled);
    set({ isSoundEnabled: !get().isSoundEnabled });
  },

  setActiveTab: (tab) => set({ activeTab: tab }),
  setSelectedUser: (selectedUser) => set({ selectedUser }),

  getAllContacts: async () => {
    set({ isUserLoading: true });
    try {
      const res = await axiosInstance.get("/messages/contacts");
      console.log("all contacts", res.data);
      const sortedContacts = res?.data?.sort((a, b) => new Date(b.lastMessage?.date) - new Date(a.lastMessage?.date));
      set({ allContacts: sortedContacts });
    } catch (error) {
      console.log("error getting all contacts", error);
      toast.error(error.response.data.message);
    } finally {
      set({ isUserLoading: false });
    }
  },

  getMyChatPartners: async () => {
    set({ isUserLoading: true });
    try {
      const res = await axiosInstance.get("/messages/chats");
      console.log("my partners", res.data);
      const sortedChats = res?.data?.sort((a, b) => new Date(b.lastMessage?.date) - new Date(a.lastMessage?.date));
      set({ chats: sortedChats });
    } catch (error) {
      console.log("error getting my partners", error);
      toast.error(error.response.data.message);
    } finally {
      set({ isUserLoading: false });
    }
  },

  getChatMessages: async () => {
    set({ isMessagesLoading: true });
    try {
      const res = await axiosInstance.get(
        `/messages/${get().selectedUser._id}`
      );
      set({ messages: res.data });
    } catch (error) {
      console.log("error getting chat messages", error);
      toast.error(error.response.data.message);
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  getMessagesByUserId: async (userId) => {
    set({ isMessagesLoading: true });
    try {
      const res = await axiosInstance.get(`/messages/${userId}`);
      set({ messages: res.data });
    } catch (error) {
      console.log("error getting chat messages", error);
      toast.error(error.response.data.message);
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  sendMessage: async (message) => {
    const { messages, selectedUser } = get();
    const { authUser } = useAuthStore.getState();
    const tempId = `temp-${Date.now()}`;

    const optimisticMessage = {
      _id: tempId,
      text: message.text,
      image: message.image,
      senderId: authUser._id,
      receiverId: selectedUser._id,
      createdAt: new Date().toISOString(),
      isOptimistic: true,
    };

    set({ messages: [...messages, optimisticMessage] });

    try {
      const res = await axiosInstance.post(
        `/messages/send/${selectedUser._id}`,
        message
      );
      set({ messages: [...messages, res.data] });
     
    } catch (error) {
      set({ messages: messages.filter((msg) => msg._id !== tempId) });
      console.log("error sending message", error);
      toast.error(error.response.data.message || "Failed to send message");
    }
  },

  subscribeToNewMessages: () => {
    const { selectedUser, isSoundEnabled } = get();
    if (!selectedUser) return;

    const socket = useAuthStore.getState().socket;
    console.log("subscribing to new messages", socket);
    socket.on("newMessage", (newMessage) => {
    const isMessageSentFromSelectedUser = newMessage.senderId === selectedUser._id;
    if (!isMessageSentFromSelectedUser) return;

      const currentMessages = get().messages;
      set({ messages: [...currentMessages, newMessage] });
      if (isSoundEnabled) {
        const notificationSound = new Audio("/sounds/notification.mp3");
        notificationSound.currentTime = 0;
        notificationSound.play().catch((error) => {
          console.log("error playing sound", error);
        });
      }
    });
  },
  unsubscribeToNewMessages: () => {
    const socket = useAuthStore.getState().socket;
    socket.off("newMessage");
  },

  testlearn : () => {
    console.log("testlearn");
    const socket = useAuthStore.getState().socket;
    socket.on("test", (data) => {
      console.log("test", data);
    });

  },
  typing : () => {
    const socket = useAuthStore.getState().socket;
    const {selectedUser} = get();
    socket.emit("typing", {
      receiverId: selectedUser._id,
      senderId: useAuthStore.getState().authUser._id,
    });
  },
  handleUserTyping : () => {
    const socket = useAuthStore.getState().socket;
    socket.on("userIsTyping", (data) => {
      console.log("user is typing", data);
      set({ typingUsers: data });
    });
  },
  stopTyping : () => {
    const socket = useAuthStore.getState().socket;
    const {selectedUser} = get();
    console.log("stop typing", selectedUser);
    socket.emit("stopTyping", {
      receiverId: selectedUser._id,
      senderId: useAuthStore.getState().authUser._id,
    });
  },
  unHandleUserTyping : () => {
    const socket = useAuthStore.getState().socket;
    socket.on("userIsNotTyping", (data) => {
      console.log("user is not typing", data);
      set({ typingUsers: data });
    });
  },
}));
