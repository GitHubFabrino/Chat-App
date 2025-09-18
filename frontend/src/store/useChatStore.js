
import { create } from "zustand";
import axiosInstance from "../lib/axios";
import { toast } from "react-hot-toast";

export const useChatStore = create((set , get) => ({
    allContacts : [] , 
    chats : [] , 
    messages : [] , 
    activeTab : "chats" , 
    selectedUser : null , 
    isUserLoading : false , 
    isMessagesLoading : false , 
    isSoundEnabled : JSON.parse(localStorage.getItem("isSoundEnabled")) === true , 
    
    toggleSound : () => {
        localStorage.setItem("isSoundEnabled" , !get().isSoundEnabled);
        set({ isSoundEnabled : !get().isSoundEnabled });

    },

    setActiveTab : (tab) =>  set({ activeTab : tab }) ,
    setSelectedUser : (selectedUser) => set({ selectedUser }) ,

    getAllContacts : async () => {
        set({ isUserLoading : true });
        try {
            const res = await axiosInstance.get("/messages/contacts");
            set({ allContacts : res.data });
        } catch (error) {
            console.log("error getting all contacts" , error);
            toast.error(error.response.data.message);
        }finally {
            set({ isUserLoading : false });
        }
    },

    getMyChatPartners : async () => {
        set({ isUserLoading : true });
        try {
            const res = await axiosInstance.get("/messages/chats");
            set({ chats : res.data });
        } catch (error) {
            console.log("error getting my partners" , error);
            toast.error(error.response.data.message);
        }finally {
            set({ isUserLoading : false });
        }
    },

    getChatMessages : async () => {
        set({ isMessagesLoading : true });
        try {
            const res = await axiosInstance.get(`/messages/${get().selectedUser._id}`);
            set({ messages : res.data });
        } catch (error) {
            console.log("error getting chat messages" , error);
            toast.error(error.response.data.message);
        }finally {
            set({ isMessagesLoading : false });
        }
    },

    getMessagesByUserId: async (userId) => {
        set({ isMessagesLoading : true });
        try {
            const res = await axiosInstance.get(`/messages/${userId}`);
            set({ messages : res.data });
        } catch (error) {
            console.log("error getting chat messages" , error);
            toast.error(error.response.data.message);
        }finally {
            set({ isMessagesLoading : false });
        }
    }
    

    
}));