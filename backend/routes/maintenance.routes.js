const express = require("express");
const router = express.Router();
const { body ,param} = require("express-validator");

const authMiddleware = require("../middlewares/auth.middleware");
const authorizeRoles = require("../middlewares/role.middleware");
const maintenanceController = require("../controllers/maintenance.controller");

// ==========================================
// CREATE MAINTENANCE RECORD
// ==========================================
router.post(
    "/",
    authMiddleware.authenticateUser,
    authorizeRoles("manager"),
    [
        body("vehicle")
            .isMongoId()
            .withMessage("Valid vehicle ID is required"),

        body("serviceType")
            .trim()
            .notEmpty()
            .withMessage("Service type is required"),

        body("description")
            .optional()
            .trim(),

        body("serviceDate")
            .isISO8601()
            .withMessage("Valid service date is required"),

        body("cost")
            .isFloat({ min: 0 })
            .withMessage("Maintenance cost must be a positive number")
    ],
    maintenanceController.createMaintenance
);
// ==========================================
// COMPLETE MAINTENANCE
// ==========================================
router.post(
    "/:id/complete",
    authMiddleware.authenticateUser,
    authorizeRoles("manager"),
    [
        param("id")
            .isMongoId()
            .withMessage("Invalid maintenance ID")
    ],
    maintenanceController.completeMaintenance
);


// ==========================================
// GET ALL MAINTENANCE RECORDS
// ==========================================
router.get(
    "/",
    authMiddleware.authenticateUser,
    maintenanceController.getAllMaintenance
);

module.exports = router;