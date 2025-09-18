import { create } from "zustand";
import axiosInstance from "../lib/axios";
import { toast } from "react-hot-toast";

export const useAuthStore = create((set, get) => ({
    authUser :null , 
    isCheckingAuth : true , 
    isSigningUp : false , 
    isLoggingIn : false , 

    checkAuth : async () => {
        try {
            const res = await axiosInstance.get("/auth/check");
            set({ authUser : res.data });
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
    }


    
    
    
}))
