import { create } from 'zustand';

const useAuthStore = create((set) => ({
  token: localStorage.getItem("token") || "",
  userId: localStorage.getItem("user_id") || "",
  
  login: (token, userId) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user_id", userId);
    set({ token, userId });
  },
  
  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user_id");
    set({ token: "", userId: "" });
  }
}));

export default useAuthStore;
