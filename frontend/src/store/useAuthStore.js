import { create } from "zustand";

export const useAuthStore = create((set, get) => ({
    authUser: { name: "Fab", email: "fab@gmail.com", photoURL: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80" },
    isLoggedIn: false,

    login: () => {
        set({ isLoggedIn: true });
        console.log("login function" + isLoggedIn);
    },
    
    // login: (user) => set({ authUser: user, isLoggedIn: true }),
    // logout: () => set({ authUser: { name: "", email: "", photoURL: "" }, isLoggedIn: false }),
    
    
    
}))
