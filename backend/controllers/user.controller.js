const userModel = require("../models/user.model");
const { validationResult } = require("express-validator");


// ==========================================
// GET ALL USERS
// ==========================================
module.exports.getAllUsers = async (req, res, next) => {
    try {
        const users = await userModel
            .find()
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Users fetched successfully",
            users
        });
    } catch (error) {
        next(error);
    }
};


// ==========================================
// GET USER BY ID
// ==========================================
module.exports.getUserById = async (req, res, next) => {
    try {
        const user = await userModel
            .findById(req.params.id)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            message: "User fetched successfully",
            user
        });
    } catch (error) {
        next(error);
    }
};


// ==========================================
// CREATE USER
// ==========================================
module.exports.createUser = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const { name, email, password, role } = req.body;

        const existingUser = await userModel.findOne({
            email: email.toLowerCase()
        });

        if (existingUser) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        const allowedRoles = [
            "dispatcher",
            "safety_officer",
            "financial_analyst"
        ];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                message: "Invalid user role"
            });
        }

        const hashedPassword = await userModel.hashPassword(password);

        const user = await userModel.create({
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
            role,
            isActive: true
        });

        return res.status(201).json({
            message: "User created successfully",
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
// UPDATE USER ROLE
// ==========================================
module.exports.updateUserRole = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const { role } = req.body;

        const allowedRoles = [
            "dispatcher",
            "safety_officer",
            "financial_analyst"
        ];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                message: "Invalid user role"
            });
        }

        const user = await userModel.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (user.role === "manager") {
            return res.status(403).json({
                message: "Manager role cannot be changed"
            });
        }

        user.role = role;

        await user.save();

        return res.status(200).json({
            message: "User role updated successfully",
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
// UPDATE USER STATUS
// ==========================================
module.exports.updateUserStatus = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const { isActive } = req.body;

        const user = await userModel.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (user.role === "manager") {
            return res.status(403).json({
                message: "Manager account cannot be deactivated"
            });
        }

        user.isActive = isActive;

        await user.save();

        return res.status(200).json({
            message: isActive
                ? "User activated successfully"
                : "User deactivated successfully",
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