const express = require("express");
const router = express.Router();
const { body, param } = require("express-validator");

const authMiddleware = require("../middlewares/auth.middleware");
const authorizeRoles = require("../middlewares/role.middleware");
const vehicleController = require("../controllers/vehicle.controller");

// ==========================================
// CREATE VEHICLE
// ==========================================
router.post(
    "/",
    authMiddleware.authenticateUser,
    authorizeRoles("manager"),
    [
        body("name")
            .trim()
            .notEmpty()
            .withMessage("Vehicle name is required"),

        body("plateNumber")
            .trim()
            .notEmpty()
            .withMessage("Plate number is required"),

        body("maxCapacity")
            .isFloat({ min: 0 })
            .withMessage("Maximum capacity must be a positive number"),

        body("odometer")
            .optional()
            .isFloat({ min: 0 })
            .withMessage("Odometer must be a positive number"),

        body("acquisitionCost")
            .isFloat({ min: 0 })
            .withMessage("Acquisition cost must be a positive number")
    ],
    vehicleController.createVehicle
);

// ==========================================
// GET ALL VEHICLES
// ==========================================
router.get(
    "/",
    authMiddleware.authenticateUser,
    vehicleController.getAllVehicles
);

// ==========================================
// GET VEHICLE BY ID
// ==========================================
router.get(
    "/:id",
    authMiddleware.authenticateUser,
    [
        param("id")
            .isMongoId()
            .withMessage("Invalid vehicle ID")
    ],
    vehicleController.getVehicleById
);

// ==========================================
// UPDATE VEHICLE
// ==========================================
router.put(
    "/:id",
    authMiddleware.authenticateUser,
    authorizeRoles("manager"),
    [
        param("id")
            .isMongoId()
            .withMessage("Invalid vehicle ID"),

        body("name")
            .optional()
            .trim()
            .notEmpty()
            .withMessage("Vehicle name cannot be empty"),

        body("plateNumber")
            .optional()
            .trim()
            .notEmpty()
            .withMessage("Plate number cannot be empty"),

        body("maxCapacity")
            .optional()
            .isFloat({ min: 0 })
            .withMessage("Maximum capacity must be a positive number"),

        body("odometer")
            .optional()
            .isFloat({ min: 0 })
            .withMessage("Odometer must be a positive number"),

        body("acquisitionCost")
            .optional()
            .isFloat({ min: 0 })
            .withMessage("Acquisition cost must be a positive number"),

        body("status")
            .optional()
            .isIn([
                "Available",
                "On Trip",
                "In Shop",
                "Out of Service"
            ])
            .withMessage("Invalid vehicle status")
    ],
    vehicleController.updateVehicle
);

// ==========================================
// DELETE VEHICLE
// ==========================================
router.delete(
    "/:id",
    authMiddleware.authenticateUser,
    authorizeRoles("manager"),
    [
        param("id")
            .isMongoId()
            .withMessage("Invalid vehicle ID")
    ],
    vehicleController.deleteVehicle
);

module.exports = router;