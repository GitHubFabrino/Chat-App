import Message from "../models/Message.js";
import User from "../models/User.js";
import cloudinary from "../lib/cloudinary.js";
import {getReceiverSocketId} from "../lib/socket.js";
import {io} from "../lib/socket.js";

export const getAllContacts = async (req, res) => {
    try {
        const loggedInUserId = req.user._id;

        // 1. Récupérer tous les utilisateurs (sauf l'utilisateur courant)
        const allUsers = await User.find({ _id: { $ne: loggedInUserId } }).select("-password");

        // 2. Pour chaque utilisateur, trouver le dernier message échangé
        const contactsWithMessages = await Promise.all(
            allUsers.map(async (user) => {
                const lastMessage = await Message.findOne({
                    $or: [
                        {
                            senderId: loggedInUserId,
                            receiverId: user._id
                        },
                        {
                            senderId: user._id,
                            receiverId: loggedInUserId
                        }
                    ]
                })
                .sort({ createdAt: -1 }) // Tri par date décroissante
                .limit(1);

                // Formater le contenu du message
                let messageContent = null;
                if (lastMessage) {
                    const isSender = lastMessage.senderId.toString() === loggedInUserId.toString();
                    messageContent = {
                        _id: lastMessage._id,
                        content: lastMessage.text ||
                               (lastMessage.image ? (isSender ? "Vous avez envoyé une image" : "a envoyé une image") : null),
                        date: lastMessage.createdAt,
                        read: lastMessage.read,
                        isFromCurrentUser: isSender
                    };
                }

                return {
                    ...user._doc,
                    lastMessage: messageContent
                };
            })
        );

        res.status(200).json(contactsWithMessages);
    } catch (error) {
        console.error("Erreur dans getAllContacts:", error);
        res.status(500).json({ message: error.message });
    }
};


export const getMessageByUserId = async (req, res) => {
    try {
        const myId = req.user._id;
        const { id: userToChatID } = req.params;

        // 1. Récupérer les messages
        const messages = await Message.find({
            $or: [
                { senderId: myId, receiverId: userToChatID },
                { senderId: userToChatID, receiverId: myId }
            ]
        }).sort({ createdAt: 1 }); // Tri chronologique (optionnel)

        // 2. Marquer les messages comme lus (en une seule opération)
        const unreadMessages = messages.filter(
            message => message.receiverId.toString() === myId.toString() && !message.read
        );

        if (unreadMessages.length > 0) {
            const messageIds = unreadMessages.map(msg => msg._id);
            await Message.updateMany(
                { _id: { $in: messageIds } },
                { $set: { read: true } }
            );
        }

        res.status(200).json(messages);
    } catch (error) {
        console.error("Erreur dans getMessageByUserId:", error);
        res.status(500).json({ message: error.message });
    }
};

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

        // 1. Récupérer tous les messages impliquant l'utilisateur
        const messages = await Message.find({
            $or: [
                { senderId: loggedInUserId },
                { receiverId: loggedInUserId }
            ]
        });

        // 2. Extraire les IDs uniques des partenaires
        const chatPartnerIds = messages.map(message =>
            message.senderId.toString() === loggedInUserId.toString()
                ? message.receiverId
                : message.senderId
        );
        const uniqueChatPartnerIds = [...new Set(chatPartnerIds)];

        // 3. Récupérer le dernier message pour chaque partenaire (en parallèle)
        const partnersWithLastMessage = await Promise.all(
            uniqueChatPartnerIds.map(async (chatPartnerId) => {
                const lastMessage = await Message.findOne({
                    $or: [
                        { senderId: loggedInUserId, receiverId: chatPartnerId },
                        { senderId: chatPartnerId, receiverId: loggedInUserId }
                    ]
                }).sort({ createdAt: -1 }).limit(1);

                return {
                    chatPartnerId,
                    lastMessage: lastMessage || null  // Gestion du cas où aucun message n'existe
                };
            })
        );

        // 4. Récupérer les données des utilisateurs (en une seule requête)
        const chatPartners = await User.find({
            _id: { $in: uniqueChatPartnerIds }
        }).select("-password");

        // 5. Fusionner les données utilisateur + dernier message
        const result = chatPartners.map(partner => {
            const partnerData = partnersWithLastMessage.find(
                item => item.chatPartnerId.toString() === partner._id.toString()
            );
            const lastMessage = partnerData?.lastMessage;
        
            // Déterminer le contenu du message (texte ou image)
            let messageContent;
            if (!lastMessage) {
                messageContent = null;
            } else {
                const isSender = lastMessage.senderId.toString() === loggedInUserId.toString();
                if (lastMessage.image) {
                    messageContent = isSender ? "Vous avez envoyé une image" : "a envoyé une image";
                } else if (lastMessage.text) {
                    messageContent = isSender ? `Vous: ${lastMessage.text}` : lastMessage.text;
                } else {
                    messageContent = "[Message sans contenu]";
                }
            }
        
            return {
                ...partner._doc,
                lastMessage: lastMessage ? {
                    date: lastMessage.createdAt,
                    content: messageContent,
                    // Optionnel: ajouter d'autres métadonnées utiles
                    isFromCurrentUser: lastMessage.senderId.toString() === loggedInUserId.toString(),
                    isread : lastMessage?.read
                } : null
            };
        });
        
        console.log("result", result);

        res.status(200).json(result);
    } catch (error) {
        console.error("Erreur dans getChatPartners:", error);
        res.status(500).json({ message: error.message });
    }
};
