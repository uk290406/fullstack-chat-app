import bcrypt from "bcryptjs"
import User from "../models/user.model.js"
import { generateToken } from "../lib/utils.js"
import cloudinary from "../lib/cloudinary.js"

export const signup = async (req, res) => {
     const {fullname,email,password} =req.body
     try {
        if(!fullname || !email || !password){
            return res.status(400).json({message:"All field are required"})
        }
        if(password.length<6){
            return res.status(400).json({message:"Password must be at least 6 characters"})
        }
        const user = await User.findOne({email})
        if(user) return res.status(400).json({message: "email already exists"})

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password,salt)
        const newUser = new User({
            fullname,
            email,
            password: hashedPassword,
        })
        await newUser.save()

        generateToken(newUser._id, res)
        return res.status(201).json({
            _id: newUser._id,
            fullname: newUser.fullname,
            email: newUser.email,
            profilepic: newUser.profilepic,
            createdAt: newUser.createdAt,
        })
    } catch (error) {
        console.error("Error in signup controller:", error.message)
        return res.status(500).json({ message: "Internal server error" })
    }
}
export const login = async (req, res) => {
    const {email, password} = req.body
    try {
        const user = await User.findOne({email})

        if(!user) {
            return res.status(400).json({message:"Invalid credentials"})
        }
        const isPasswordCorrect= await bcrypt.compare(password, user.password)
        if(!isPasswordCorrect){
            return res.status(400).json({message:"Invalid credentials"})

        }
        generateToken(user._id, res)

        res.status(200).json({
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            profilepic: user.profilepic,
            createdAt: user.createdAt,


        })
        
    } catch (error) {
        console.log("Error in login controller", error.message)
        res.status(500).json({message: "Internal server error"})
        
    }
}
export const logout = (req, res) => {
     try {
        res.cookie("jwt", "", {maxAge:0})
        res.status(200).json({message: "Logged out successfully"})
        
     } catch ( error) {
        console.log("Error in login controller", error.message)
        res.status(500).json({message: "Internal server error"})

        
     }
}
export const profilePic = async (req,res) => {
    try {
        const {profilePic} = req.body
        const userId = req.user._id
        if(!profilePic){
            return res.status(400).json({message: "Profile picture is required"})

        }
        const uploadResponse = await cloudinary.uploader.upload(profilePic)
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { profilepic: uploadResponse.secure_url },
            { new: true, runValidators: true },
        )

        res.status(200).json({
            _id: updatedUser._id,
            fullname: updatedUser.fullname,
            email: updatedUser.email,
            profilepic: updatedUser.profilepic,
            createdAt: updatedUser.createdAt,
        })
    } catch (error) {
        console.error("Error in update profile:", {
            message: error?.message,
            statusCode: error?.http_code,
            providerMessage: error?.error?.message,
        })
        res.status(500).json({message: "Internal server error"})

        
    }
}

export const checkAuth = (req, res) => {
    try {
        res.status(200).json(req.user);

    } catch (error) {
        console.log("Error in checkAuth controller", error.message)
        res.status(500).json({message: "Internal server error"})

    }
}