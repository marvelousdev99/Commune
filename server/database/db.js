import mongoose from "mongoose";

// Connect to mondoDB database
export const connect = async () => {
    try {
        const connectionString = `${process.env.MONGODB_URI}/chat-app`;
        mongoose.connection.on('connected', () => console.log("Connected to database."))

        await mongoose.connect(encodeURI(connectionString));
    } catch (error) {
        console.error(error);
    }
}