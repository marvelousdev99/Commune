import User from "../model/user.model.js";
import Messages from "../model/message.model.js";
import cloudinary from "../utils/cloudinary.js";
import { io, userSocketMap } from "../server.js";

// Get all messages for the logged-in user
export const getUsersForSidebar = async (req, res) => {
    try {
        const users = await User.find({ _id: { $ne: req.user._id } }).select("-password");

        // Count unseen messages for each user
        const userIds = users.map(user => user._id);
        const unseenMessages = {};

        await Promise.all(userIds.map(async (userId) => {
            const messages = await Messages.find({
                receiverId: req.user._id,
                senderId: userId,
                seen: false
            });
            if (messages.length > 0) {
                unseenMessages[userId] = messages.length;
            }
        }));

        res.status(200).json({ users, unseenMessages });
    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).json({ message: "Internal server error." });
    }
}


// Get all messages between the logged-in user and a specific user
export const getMessages = async (req, res) => {
    try {
        const { id: userId } = req.params;
        if (!userId) {
            return res.status(400).json({ message: "User ID is required." });
        }

        // Fetch all messages between the logged-in user and the specified user
        const messages = await Messages.find({
            $or: [
                { senderId: req.user._id, receiverId: userId },
                { senderId: userId, receiverId: req.user._id }
            ]
        }).sort({ createdAt: 1 });

        // set all messages as seen for the logged-in user
        await Messages.updateMany(
            {
                senderId: userId,
                receiverId: req.user._id,
                seen: false
            },
            { $set: { seen: true } }
        );

        res.status(200).json(messages);
    } catch (error) {
        console.error("Error fetching messages:", error);
        res.status(500).json({ message: "Internal server error." });
    }
}


// Mark a specific message as seen
export const markMessageAsSeen = async (req, res) => {
    try {
        const { id: messageId } = req.params;
        if (!messageId) {
            return res.status(400).json({ message: "Message ID is required." });
        }

        // Update the message to mark it as seen
        const updatedMessage = await Messages.findByIdAndUpdate(
            messageId,
            { seen: true },
            { new: true }
        );

        if (!updatedMessage) {
            return res.status(404).json({ message: "Message not found." });
        }

        res.status(200).json(updatedMessage);
    } catch (error) {
        console.error("Error marking message as seen:", error);
        res.status(500).json({ message: "Internal server error." });
    }

}


// Send message to a specific user
export const sendMessage = async (req, res) => {
    try {
        const { text, image } = req.body;
        const receiverId = req.params.id;
        const senderId = req.user._id;

        if (!receiverId || !(text === undefined || image === undefined)) {
            return res.status(400).json({ message: "Receiver ID and content are required." });
        }

        let imageUrl = null;
        if (image) {
            const uploadResponse = await cloudinary.uploader.upload(image);
            imageUrl = uploadResponse.secure_url;
        }

        // Create a new message
        const newMessage = await Messages.create({
            text,
            image: imageUrl,
            senderId,
            receiverId,
            seen: false
        });

        // Emit the message to the receiver via Socket.IO
        const receiverSocketId = userSocketMap[receiverId];
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newMessages", newMessage);
        }

        res.status(201).json(newMessage);
    } catch (error) {
        console.error("Error sending message:", error);
        res.status(500).json({ message: "Internal server error." });
    }

}