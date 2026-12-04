const express = require("express");
const { body } = require("express-validator");

const authMiddleware = require("../middlewares/auth.middleware");
const authorizeRoles = require("../middlewares/role.middleware");
const userController = require("../controllers/user.controller");

const router = express.Router();


// ==========================================
// GET ALL USERS
// ==========================================
router.get(
    "/",
    authMiddleware.authenticateUser,
    authorizeRoles("manager"),
    userController.getAllUsers
);


// ==========================================
// GET USER BY ID
// ==========================================
router.get(
    "/:id",
    authMiddleware.authenticateUser,
    authorizeRoles("manager"),
    userController.getUserById
);


// ==========================================
// CREATE USER
// ==========================================
router.post(
    "/",
    authMiddleware.authenticateUser,
    authorizeRoles("manager"),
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
            .withMessage("Password must be at least 6 characters long"),

        body("role")
            .notEmpty()
            .withMessage("Role is required")
            .isIn([
                "dispatcher",
                "safety_officer",
                "financial_analyst"
            ])
            .withMessage("Invalid user role")
    ],
    userController.createUser
);


// ==========================================
// UPDATE USER ROLE
// ==========================================
router.patch(
    "/:id/role",
    authMiddleware.authenticateUser,
    authorizeRoles("manager"),
    [
        body("role")
            .notEmpty()
            .withMessage("Role is required")
            .isIn([
                "dispatcher",
                "safety_officer",
                "financial_analyst"
            ])
            .withMessage("Invalid user role")
    ],
    userController.updateUserRole
);


// ==========================================
// UPDATE USER STATUS
// ==========================================
router.patch(
    "/:id/status",
    authMiddleware.authenticateUser,
    authorizeRoles("manager"),
    [
        body("isActive")
            .isBoolean()
            .withMessage("isActive must be true or false")
    ],
    userController.updateUserStatus
);


module.exports = router;