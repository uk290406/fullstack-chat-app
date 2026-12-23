import {create} from "zustand"
import toast from "react-hot-toast"
import { axiosInstance } from "../lib/axios.js"
import { io } from "socket.io-client"

const BASE_URL =  import.meta.env.MODE === "development" ?  "http://localhost:5001" : "/"


export const useAuthStore = create((set,get) => ({
    authUser: null,
    onlineUsers: [],
    isSigningUp: false,
    isLoggingIn: false,
    isUpdatingProfile:false,
    isCheckingAuth: true,
    socket: null,


    checkAuth:async() =>{
        try {
            const res = await axiosInstance.get("/auth/check")
            set({ authUser: res.data })
            get().connectSocket()
        } catch (error) {
            console.log("err in checkAuth: ", error)
            set({ authUser: null })
            
        }finally{
            set({isCheckingAuth: false})
        }
    },

    signup: async (data) =>{
        set({isSigningUp:true})
        try{
            const res = await axiosInstance.post("/auth/signup", data)
            set({authUser: res.data})
            toast.success("Account Created successfully")

            get().connectSocket()
            

        }catch(error){
            toast.error(error?.response?.data?.message ?? "Unable to reach the server. Make sure the backend is running on port 5001.")


        }finally{
            set({isSigningUp: false})
        }
        
    },

    login: async (data) => {
        set({isLoggingIn: true})
        try {
            const res = await axiosInstance.post("/auth/login", data)
            set({authUser: res.data})
            toast.success("Logged in successfully")

            get().connectSocket()
            
        } catch (error) {
            toast.error(error?.response?.data?.message ?? "Unable to reach the server. Make sure the backend is running on port 5001.")
        } finally {
            set({isLoggingIn: false})
        }
    },

    logout: async () => {
        try {
            await axiosInstance.post("/auth/logout")
            set({authUser:null})
            toast.success("Logged out successfully")
            get().disconnectSocket()
        } catch (error) {
            toast.error(error.response.data.message)
            
        }
    },

    updateProfile: async (data) => {
        set({ isUpdatingProfile: true })
        try {
            const res = await axiosInstance.post("/auth/update-profile", data)
            set({ authUser: res.data })
            toast.success("Profile updated successfully")
        } catch (error) {
            toast.error(error?.response?.data?.message ?? "Unable to update profile")
        } finally {
            set({ isUpdatingProfile: false })
        }
    },

    connectSocket:() =>{
        const { authUser, socket: existingSocket } = get()
        if (!authUser || existingSocket?.connected) return
        if (existingSocket) {
            existingSocket.connect()
            return
            
        }

        const socket = io(BASE_URL, { autoConnect: false, withCredentials: true })
        socket.on("connect", () => {
            console.info("[socket] connected:", socket.id)
        })
        socket.on("connect_error", (error) => {
            console.error("[socket] connection failed:", error.message)
        })
        socket.on("getOnlineUsers", (onlineUsers) => set({ onlineUsers }))
        socket.connect()
        set({ socket })

    },

    disconnectSocket:() =>{
        const { socket } = get()
        socket?.disconnect()
        set({ socket: null, onlineUsers: [] })
    }
}))