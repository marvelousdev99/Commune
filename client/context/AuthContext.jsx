import { createContext, useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { io } from "socket.io-client";

export const serverUrl = import.meta.env.VITE_BACKEND_URL;
axios.defaults.baseURL = serverUrl;

export const AuthContext = createContext();
export const AuthProvider = ({ children }) => {
	const [token, setToken] = useState(localStorage.getItem("token") || null);
	const [authUser, setAuthUser] = useState(null);
	const [onlineUsers, setOnlineUsers] = useState([]);
	const [socket, setSocket] = useState(null);

	// Validate the token on initial load
	const validateToken = async () => {
		try {
			const response = await axios.put("api/users/check");
			if (response.status === 200) {
				setAuthUser(response.data.userData);
				connectSocket(response.data.userData);
			}
		} catch (error) {
			localStorage.removeItem("token");
			setToken(null);
			axios.defaults.headers.common["token"] = null;
			toast.error("Token validation failed:", error.message);
		}
	};

	// Login function to handle user authentication and socket connection
	const login = async (state, credentials) => {
		try {
			const response = await axios.post(
				`api/users/${state}`,
				credentials
			);
			if (response.status == 200 || response.status == 201) {
				setAuthUser(response.data.userData);
				connectSocket(response.data.userData);
				axios.defaults.headers.common["token"] = response.data.token;
				setToken(response.data.token);
				localStorage.setItem("token", response.data.token);
				toast.success(state + " successful!");
				return;
			}
			toast.error("Login failed:", response.data);
		} catch (error) {
			toast.error("Login failed:", error.message);
		}
	};

	// Logout function to clear user data and disconnect socket
	const logout = async () => {
		localStorage.removeItem("token");
		axios.defaults.headers.common["token"] = null;
		setAuthUser(null);
		setOnlineUsers([]);
		setToken(null);
		connectSocket(null);
		toast.success("Logout successful!");
		socket?.disconnect();
	};

	const updateProfile = async (body) => {
		try {
			const response = await axios.put("api/users/profile", body);
			if (response.status === 200) {
				setAuthUser(response.data.userData);
				toast.success("Profile updated successfully!");
				return;
			}
			toast.error("Profile update failed:", response.data);
		} catch (error) {
			toast.error("Profile update failed:", error.message);
		}
	};

	// Connect to the socket and update online users
	const connectSocket = (userData) => {
		if (!userData || socket?.connected) return;

		const newSocket = io(serverUrl, { query: { userId: userData._id } });
		newSocket.connect();
		setSocket(newSocket);

		newSocket.on("getOnlineUsers", (userIds) => {
			setOnlineUsers(userIds);
		});
	};

	useEffect(() => {
		if (token) {
			axios.defaults.headers.common["token"] = token;
			validateToken();
		}
	}, []);

	const value = {
		axios,
		authUser,
		onlineUsers,
		socket,
		login,
		logout,
		updateProfile,
	};

	return (
		<AuthContext.Provider value={value}>{children}</AuthContext.Provider>
	);
};
