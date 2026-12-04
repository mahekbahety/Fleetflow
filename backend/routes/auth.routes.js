const express = require("express");
const router = express.Router();
const { body } = require("express-validator");

const authMiddleware = require("../middlewares/auth.middleware");
const authController = require("../controllers/auth.controller");

// ==========================================
// REGISTER
// ==========================================
router.post(
    "/register",
    [
        body("name")
            .trim()
            .isLength({ min: 2 })
            .withMessage("Name must be at least 2 characters long"),

        body("email")
            .trim()
            .isEmail()
            .withMessage("Invalid Email"),

        body("password")
            .isLength({ min: 6 })
            .withMessage("Password must be at least 6 characters long")
    ],
    authController.registerUser
);


// ==========================================
// LOGIN
// ==========================================
router.post(
    "/login",
    [
        body("email")
            .trim()
            .isEmail()
            .withMessage("Invalid Email"),
body("password").notEmpty().withMessage("Password is required")
    ],
    authController.loginUser
);


   router.get("/profile", authMiddleware.authenticateUser, authController.getProfile);


// ==========================================
// LOGOUT
// ==========================================
router.post(
    "/logout",
    authMiddleware.authenticateUser,
    authController.logoutUser
);


module.exports = router;