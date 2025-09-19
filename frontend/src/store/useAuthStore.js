import { create } from "zustand";
import axiosInstance from "../lib/axios";
import { toast } from "react-hot-toast";
import { io } from "socket.io-client";
import { useChatStore } from "./useChatStore";

const BASE_URL = import.meta.env.MODE === "development" ? "http://localhost:3000" : "/";

export const useAuthStore = create((set, get) => ({
    authUser :null , 
    isCheckingAuth : true , 
    isSigningUp : false , 
    isLoggingIn : false , 
    socket : null , 
    onlineUsers : [],

    checkAuth : async () => {
        try {
            const res = await axiosInstance.get("/auth/check");
            set({ authUser : res.data });

            get().connectSocket();
        } catch (error) {
            console.log("error checking auth" , error);
            set({ authUser : null });
        }finally {
            set({ isCheckingAuth : false });
        }
    },

    signup: async (formData) => {
        set({ isSigningUp : true });
        try {
            const res = await axiosInstance.post("/auth/signup" , formData);
            set({ authUser : res.data });

            toast.success("Account created successfully");

            get().connectSocket();

        } catch (error) {
            console.log("error signing up" , error);
            toast.error(error.response.data.message);
        }finally {
            set({ isSigningUp : false });
        }
    },

    login: async (formData) => {
        set({ isLoggingIn : true });
        try {
            const res = await axiosInstance.post("/auth/login" , formData);
            set({ authUser : res.data });

            toast.success("Logged in successfully");

            get().connectSocket();
        } catch (error) {
            console.log("error signing up" , error);
            toast.error(error.response.data.message);
        }finally {
            set({ isLoggingIn : false });
        }
    },

    logout: async () => {
        try {
            await axiosInstance.post("/auth/logout");
            set({ authUser : null });
            toast.success("Logged out successfully");
            get().disconnectSocket();
        } catch (error) {
            console.log("error logging out" , error);
            toast.error(error.response.data.message);
        }
    },

    updateProfile : async (formData) => {
        try {
            const res = await axiosInstance.put("/auth/update-profile" , formData);
            set({ authUser : res.data });
            toast.success("Profile updated successfully");
        } catch (error) {
            console.log("error updating profile" , error);
            toast.error(error.response.data.message);
        }
    },

    connectSocket : () => {
      const {authUser} = get();
      if(!authUser || get().socket?.connected) return;

      const socket = io(BASE_URL, {withCredentials : true});
      socket.connect();
      set({socket});

      socket.on("getOnlineUsers" , (userIds) => {
        set({onlineUsers : userIds});
      })

      socket.on("userIsTyping" , (data) => {
        console.log("user is typing auth" , data);
        const { typingUsers } = useChatStore.getState().typingUsers;
        set({ typingUsers : data });
        
      })

      socket.on("userIsNotTyping" , (data) => {
        console.log("user is not typing" , data);
        const { typingUsers } = useChatStore.getState().typingUsers;
        set({ typingUsers : data });
        
      })

    },
    disconnectSocket : () => {
      const {socket} = get();
      if(!socket?.connected) return;
      socket.disconnect();
      set({socket : null});
    }


    
    
    
}))
