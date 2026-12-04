const userModel = require("../models/user.model");
const { validationResult } = require("express-validator");
const BlacklistTokenModel = require("../models/blacklist.model");


// ==========================================
// REGISTER USER
// ==========================================
module.exports.registerUser = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const { name, email, password } = req.body;

        const isUserExists = await userModel.findOne({
            email: email.toLowerCase()
        });

        if (isUserExists) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        const hashedPassword = await userModel.hashPassword(password);

        const user = await userModel.create({
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
            role: "dispatcher",
            isActive: true
        });

        const token = user.generateAuthToken();

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000
        });

        return res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive
            }
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// LOGIN USER
// ==========================================
module.exports.loginUser = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const { email, password } = req.body;

        const user = await userModel
            .findOne({
                email: email.toLowerCase()
            })
            .select("+password");

        if (!user) {
            return res.status(401).json({
                message: "Invalid Email or Password"
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                message: "Your account has been deactivated"
            });
        }

        const isMatch = await user.comparePassword(password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid Email or Password"
            });
        }

        const token = user.generateAuthToken();

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive
            }
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// GET PROFILE
// ==========================================
module.exports.getProfile = async (req, res, next) => {
    try {
        const user = req.user;

        return res.status(200).json({
            user
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// LOGOUT USER
// ==========================================
module.exports.logoutUser = async (req, res, next) => {
    try {
        const token =
            req.cookies.token ||
            (req.headers.authorization &&
                req.headers.authorization.split(" ")[1]);

        if (token) {
            await BlacklistTokenModel.create({
                token
            });
        }

        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax"
        });

        return res.status(200).json({
            message: "Logged out successfully"
        });

    } catch (error) {
        next(error);
    }
};