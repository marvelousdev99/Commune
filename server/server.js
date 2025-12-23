import express from 'express';
import 'dotenv/config';
import cors from 'cors';
import http from 'http';
import { connect } from './database/db.js';
import userRouter from './routes/user.routes.js';
import messageRouter from './routes/message.routes.js';
import { Server } from 'socket.io';

// Create express and HTTP server
const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
export const io = new Server(server, {
    cors: { origin: '*' },
});
export const userSocketMap = {};


io.on("connection", (socket) => {
    const userId = socket.handshake.query.userId;
    console.log(`User connected: ${userId}`);

    if (userId) {
        userSocketMap[userId] = socket.id;
    }

    // Emit online users to all clients
    io.emit("getOnlineUsers", Object.keys(userSocketMap));


    io.on("disconnect", () => {
        console.log(`User disconnected: ${userId}`);
        delete userSocketMap[userId];

        // Emit updated online users to all clients
        io.emit("getOnlineUsers", Object.keys(userSocketMap));
    });
});

// Middleware
app.use(express.json({ limit: "4mb" }));
app.use(cors());

app.use("/api/status", (req, res) => res.send("Server is healthy..."));
app.use("/api/users", userRouter);
app.use("/api/messages", messageRouter);

await connect();

const port = process.env.PORT || 5000;
server.listen(port, () => console.log(`Server is running on ${port}`))

