import {Server} from "socket.io";
import http from "http";
import express from "express";
import {ENV} from "./env.js";
import {socketAuthMiddleware} from "../middleware/socket.auth.middleware.js";

const app = express();
const server = http.createServer(app);
const io = new Server(server,
    {
        cors: {
            origin: [ENV.CLIENT_URL],
            credentials: true,
        },
    }
);

// apply socket auth middleware
io.use(socketAuthMiddleware);

// we will use this function to check if user is online or not

export function getReceiverSocketId(userId){
    return userSocketMap[userId];
}



// this is for storing online users
const userSocketMap = {}; // {userId: socketId}
const userSocketTaping = {};

io.on("connection", (socket) => {
    console.log("a user connected" , socket.user.fullname);
    const userId = socket.userId;
    userSocketMap[userId] = socket.id;
    console.log(userSocketMap);

    // io.emit is used to emit an event to all connected clients
    io.emit("getOnlineUsers", Object.keys(userSocketMap));

    socket.on("disconnect", () => {
        console.log("user disconnected" , socket.user.fullname);
        delete userSocketMap[userId];
        io.emit("getOnlineUsers", Object.keys(userSocketMap));
    });


    socket.on("typing", (data) => {
        // Vérifier si le socket du destinataire est connecté
        const receiverSocketId = userSocketMap[data.receiverId];
        
        if (receiverSocketId) {
            // Envoyer directement au socket du destinataire
            io.to(receiverSocketId).emit("userIsTyping", {
                senderId: data.senderId,
                isTyping: true,
            });
        }
        console.log("user is typing", data, "to", data.receiverId);
    });
    socket.on("stopTyping", (data) => {
        // Vérifier si le socket du destinataire est connecté
        const receiverSocketId = userSocketMap[data.receiverId];
        
        if (receiverSocketId) {
            // Envoyer directement au socket du destinataire
            io.to(receiverSocketId).emit("userIsNotTyping", {
                senderId: data.senderId,
                isTyping: false,
            });
        }
        console.log("user is not  typing", data, "to", data.receiverId);
    });
});

export {io , app , server};
