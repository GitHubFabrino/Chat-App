import Message from "../models/Message.js";
import User from "../models/User.js";
import cloudinary from "../lib/cloudinary.js";
import {getReceiverSocketId} from "../lib/socket.js";
import {io} from "../lib/socket.js";
export const getAllContacts = async (req, res) => {
    try {
        const loggedInUserId = req.user._id;
        const filtredUsers = await User.find({ _id: { $ne: loggedInUserId } });
        res.status(200).json(filtredUsers);
    } catch (error) {
        console.log(error);
        res.status(500).json({message: error.message});
    }
}


export const getMessageByUserId = async (req, res) => {
    try {
        const myId = req.user._id;
        const {id:userToChatID} = req.params;

        const messages = await Message.find({
            $or: [
                { senderId: myId, receiverId: userToChatID },
                { senderId: userToChatID, receiverId: myId }
            ]
        });
        

        res.status(200).json(messages);
    } catch (error) {
        console.log(error);
        res.status(500).json({message: error.message});
    }
}

export const sendMessage = async (req, res)=>{
    try {
        const {id:receiverId} = req.params;
        const {text, image} = req.body;
        const senderId = req.user._id;

        if(!image && !text){
            return res.status(400).json({message: "Please provide a text or an image"});
        }
        if (senderId.equals(receiverId)) {
            return res.status(400).json({message: "You cannot send a message to yourself"});
        }
        if(!receiverId){
            return res.status(400).json({message: "Please provide a receiverId"});
        }
        const receiverExists = await User.findById(receiverId);
        if (!receiverExists) {
            return res.status(404).json({message: "Receiver not found"});
        }

        

        let imageUrl
        if(image){
            // upload base64 image to cloudinary
            const uploadResponse = await cloudinary.uploader.upload(image);
            imageUrl = uploadResponse.secure_url;
        }
        
        const newMessage =new Message({
            senderId,
            receiverId,
            text,
            image: imageUrl
        });
        
        await newMessage.save();

        // todo: send message in real time if user is online socket io
        const receiverSocketId = getReceiverSocketId(receiverId);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newMessage", newMessage);
            io.emit("test", "test back receiver" , receiverSocketId);
        }
        io.emit("test", "test back");


        res.status(201).json(newMessage);
    } catch (error) {
        console.log(error);
        res.status(500).json({message: error.message});
    }
}

export const getChatPartners = async (req, res) => {
    try {
        const loggedInUserId = req.user._id;

        //find all the message where user is sender or receiver
        const messages = await Message.find({
            $or: [
                { senderId: loggedInUserId },
                { receiverId: loggedInUserId }
            ]
        });

        // egt all ids of users who sent or received messages
        const chatPartnerIds = messages.map(message => message.senderId.toString() === loggedInUserId.toString() ? message.receiverId : message.senderId);

        // remove duplicates
        const uniqueChatPartnerIds = [...new Set(chatPartnerIds)];

        // find all users with uniqueChatPartnerIds
        const chatPartners = await User.find({ _id: { $in: uniqueChatPartnerIds } }).select("-password");

        res.status(200).json(chatPartners);
    } catch (error) {
        console.log(error);
        res.status(500).json({message: error.message});
    }
}