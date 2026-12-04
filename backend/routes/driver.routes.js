const express = require("express");
const router = express.Router();
const { body, param } = require("express-validator");

const authMiddleware = require("../middlewares/auth.middleware");
const authorizeRoles = require("../middlewares/role.middleware");
const driverController = require("../controllers/driver.controller");

// ==========================================
// CREATE DRIVER
// Manager / Safety Officer
// ==========================================
router.post(
    "/",
    authMiddleware.authenticateUser,
    authorizeRoles("manager", "safety_officer"),
    [
        body("name")
            .trim()
            .notEmpty()
            .withMessage("Driver name is required"),

        body("licenseNumber")
            .trim()
            .notEmpty()
            .withMessage("License number is required"),

        body("licenseExpiryDate")
            .isISO8601()
            .withMessage("Valid license expiry date is required"),

        body("status")
            .optional()
            .isIn([
                "On Trip",
                "Off Duty",
                "Suspended"
            ])
            .withMessage("Invalid driver status"),

        body("safetyScore")
            .optional()
            .isFloat({ min: 0, max: 100 })
            .withMessage("Safety score must be between 0 and 100")
    ],
    driverController.createDriver
);


// ==========================================
// GET ALL DRIVERS
// Authenticated users
// ==========================================
router.get(
    "/",
    authMiddleware.authenticateUser,
    driverController.getAllDrivers
);


// ==========================================
// GET DRIVER BY ID
// Authenticated users
// ==========================================
router.get(
    "/:id",
    authMiddleware.authenticateUser,
    [
        param("id")
            .isMongoId()
            .withMessage("Invalid driver ID")
    ],
    driverController.getDriverById
);


// ==========================================
// UPDATE DRIVER
// Manager / Safety Officer
// ==========================================
router.put(
    "/:id",
    authMiddleware.authenticateUser,
    authorizeRoles("manager", "safety_officer"),
    [
        param("id")
            .isMongoId()
            .withMessage("Invalid driver ID"),

        body("name")
            .optional()
            .trim()
            .notEmpty()
            .withMessage("Driver name cannot be empty"),

        body("licenseNumber")
            .optional()
            .trim()
            .notEmpty()
            .withMessage("License number cannot be empty"),

        body("licenseExpiryDate")
            .optional()
            .isISO8601()
            .withMessage("Valid license expiry date is required"),

        body("status")
            .optional()
            .isIn([
                "On Trip",
                "Off Duty",
                "Suspended"
            ])
            .withMessage("Invalid driver status"),

        body("safetyScore")
            .optional()
            .isFloat({ min: 0, max: 100 })
            .withMessage("Safety score must be between 0 and 100")
    ],
    driverController.updateDriver
);


// ==========================================
// DELETE DRIVER
// Manager only
// ==========================================
router.delete(
    "/:id",
    authMiddleware.authenticateUser,
    authorizeRoles("manager"),
    [
        param("id")
            .isMongoId()
            .withMessage("Invalid driver ID")
    ],
    driverController.deleteDriver
);


// GET DRIVER SAFETY PROFILES
router.get(
    "/safety-profiles",
    authMiddleware.authenticateUser,
    authorizeRoles("manager", "safety_officer"),
    driverController.getDriverSafetyProfiles
);
// GET DRIVER PERFORMANCE
router.get(
    "/:id/performance",
    authMiddleware.authenticateUser,
    [
        param("id")
            .isMongoId()
            .withMessage("Invalid driver ID")
    ],
    driverController.getDriverPerformance
);
module.exports = router;

