const jwt = require("jsonwebtoken");

const userModel = require("../models/user.model");
const BlacklistTokenModel = require("../models/blacklist.model");

module.exports.authenticateUser = async (req, res, next) => {
    try {
        // Get token from cookie
       const token =
    req.cookies.token ||
    (req.headers.authorization && req.headers.authorization.split(" ")[1]);

        if (!token) {
            return res.status(401).json({
                message: "Authentication required"
            });
        }

        // Check if token is blacklisted
        const isBlacklisted = await BlacklistTokenModel.findOne({
            token
        });

        if (isBlacklisted) {
            return res.status(401).json({
                message: "Token is invalid. Please login again"
            });
        }

        // Verify token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Find user
        const user = await userModel.findById(decoded._id);

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        // Attach user to request
        req.user = user;

        next();

    } catch (error) {
        console.error("Authentication Error:", error);

        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};


