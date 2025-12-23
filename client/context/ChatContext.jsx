import { createContext, useContext, useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import toast from "react-hot-toast";

export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
	const { socket, axios } = useContext(AuthContext);

	const [messages, setMessage] = useState([]);
	const [users, setUsers] = useState([]);
	const [selectedUser, setSelectedUser] = useState(null);
	const [unseenMessages, setUnseenMessages] = useState({});

	// Function get all users for sidebar
	const getUsers = async () => {
		try {
			const response = await axios.get("api/messages/users");
			if (response.status === 200) {
				setUsers(response.data.users);
				setUnseenMessages(response.data.unseenMessages);
			}
		} catch (error) {
			toast.error(error.message || "Error fetching users");
		}
	};

	// Function to get messages between logged-in user and selected user
	const getMessages = async (userId) => {
		try {
			const response = await axios.get(`api/messages/${userId}`);
			if (response.status === 200) {
				setMessage(response.data);
			}
		} catch (error) {
			toast.error(error.message || "Error fetching messages");
		}
	};

	// Function to send a message
	const sendMessage = async (messageContent) => {
		try {
			const response = await axios.post(
				`api/messages/send/${selectedUser._id}`,
				messageContent
			);
			if (response.status === 200 || response.status === 201) {
				setMessage((prevMessages) => [...prevMessages, response.data]);
			}
		} catch (error) {
			toast.error(error.message || "Error sending message");
		}
	};

	// Function to subscribe to message of selected user
	const subscribeToMessage = async () => {
		if (!socket) return;

		socket.on("newMessages", (newMessage) => {
			console.log(newMessage);
			console.log(selectedUser);

			if (selectedUser && newMessage.senderId === selectedUser._id) {
				messages.seem = true;
				setMessage((prevMessages) => [...prevMessages, newMessage]);
				try {
					axios.put(`api/messages/mark/${newMessage._id}`);
				} catch (error) {
					toast.error(
						error.message || "Error marking message as seen"
					);
				}
			} else {
				setUnseenMessages((prevUnseen) => ({
					...prevUnseen,
					[newMessage.senderId]:
						(prevUnseen[newMessage.senderId] || 0) + 1,
				}));
			}
		});
	};

	// Function to unsubscribe from message of selected user
	const unsubscribeFromMessage = () => {
		if (!socket) return;

		socket.off("newMessages");
	};

	useEffect(() => {
		subscribeToMessage();
		return () => unsubscribeFromMessage();
	}, [socket, selectedUser]);

	const value = {
		messages,
		users,
		selectedUser,
		getUsers,
		getMessages,
		sendMessage,
		setSelectedUser,
		unseenMessages,
		setUnseenMessages,
	};

	return (
		<ChatContext.Provider value={value}>{children}</ChatContext.Provider>
	);
};
