import User from "../models/User.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../lib/utils.js";
import { sendWelcomeEmail } from "../emails/emailHandlers.js";
import { ENV } from "../lib/env.js";
import cloudinary from "../lib/cloudinary.js";

export const signup = async (req, res) => {
    
    const {fullname, email, password} = req.body;

    try {
        if(!fullname || !email || !password){
            return res.status(400).json({message: "All fields are required"});
        }
    
        if(password.length < 6){
            return res.status(400).json({message: "Password must be at least 6 characters long"});
        }
    
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if(!emailRegex.test(email)){
            return res.status(400).json({message: "Email is not valid"});
        }
    
        const user = await User.findOne({email});
        if(user){
            return res.status(400).json({message: "Email already exists"});
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = await User.create({
            fullname,
            email,
            password: hashedPassword,
        });

        if(newUser) {
            const savedUser = await newUser.save();
            generateToken(savedUser._id, res);

            // Envoyer l'email de bienvenue de manière asynchrone
            if (!ENV.CLIENT_URL) {
                console.warn("CLIENT_URL is not defined in environment variables");
            } else {
                // Ne pas attendre la fin de l'envoi de l'email pour répondre au client
                sendWelcomeEmail(savedUser.email, savedUser.fullname, ENV.CLIENT_URL)
                    .catch(error => console.error("Error sending welcome email:", error));
            }

            // Répondre une seule fois au client
            return res.status(201).json({
                _id: savedUser._id,
                fullname: savedUser.fullname,
                email: savedUser.email,
                profilePicture: savedUser.profilePicture,
            });
        }else{
            console.log("User creation failed");
             res.status(500).json({message: "User creation failed"});
        }




    } catch (error) {
        return res.status(500).json({message: error.message});
    }
}

export const login = async (req, res) => {
    const {email, password} = req.body;
    try {
        const user = await User.findOne({email});
        if(!user){
            return res.status(400).json({message: "User not found"});
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if(!isPasswordValid){
            return res.status(400).json({message: "Invalid password"});
        }
        generateToken(user._id, res);
        res.status(200).json({
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            profilePicture: user.profilePicture,
        });
    } catch (error) {
        return res.status(500).json({message: error.message});
    }
}


export const logout = async (req, res) => {
    res.cookie("jwt", "", {maxAge: 0});
    res.status(200).json({message: "Logout successful"});
}


export const updateProfile = async (req, res) => {
    try {
        const {profilePicture} = req.body;
        if(!profilePicture) return res.status(400).json({message: "Profile picture is required"});

        const userId = req.user._id;
        const uploadResponse = await cloudinary.uploader.upload(profilePicture);

        const updatedUser = await User.findByIdAndUpdate(userId, {profilePicture: uploadResponse.secure_url} , {new: true});

        if(!updatedUser){
            return res.status(400).json({message: "User not found"});
        }
        res.status(200).json(updatedUser);
    } catch (error) {
        return res.status(500).json({message: error.message});
    }

}