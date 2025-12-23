import User from "../model/user.model.js";
import cloudinary from "../utils/cloudinary.js";
import { generateToken } from "../utils/jwt.js";
import bcrypt from "bcryptjs";

export const signup = async (req, res) => {
    try {
        const { email, fullName, password, bio } = req.body;
        if (!email || !fullName || !password) {
            return res.status(400).json({ message: "All fields are required." });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists." });
        }


        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create new user
        const newUser = await User.create({
            email,
            fullName,
            password: hashedPassword,
            profilePic: "",
            bio: bio || "",
        });

        const token = generateToken(newUser._id);

        res.status(201).json({
            token,
            userData: newUser,
            message: "User created successfully."
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error." });
    }
}

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "All fields are required." });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid email or password." });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(400).json({ message: "Invalid email or password." });
        }

        const token = generateToken(user._id);

        res.status(201).json({
            token,
            userData: user,
            message: "User logged-in successfully."
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error." });
    }
}


export const checkAuth = async (req, res, next) => {
    res.status(200).json({ userData: req.user });
}


export const uploadProfilePic = async (req, res, next) => {
    try {
        const { profilePic, bio, fullName } = req.body;
        const userId = req.user._id;


        let updatedUser;
        if (!profilePic) {
            updatedUser = await User.findByIdAndUpdate(
                userId,
                { bio, fullName },
                { new: true }
            );
        } else {
            const upload = await cloudinary.uploader.upload(profilePic);
            updatedUser = await User.findByIdAndUpdate(
                userId,
                { profilePic: upload.secure_url, bio, fullName },
                { new: true }
            );
        }

        res.status(200).json({
            user: updatedUser,
            message: "Profile updated successfully."
        });
    } catch (error) {
        console.error("Error updating user:", error);
        res.status(500).json({ message: "Internal server error." });
    }
}