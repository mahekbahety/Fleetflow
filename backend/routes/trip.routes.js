const express = require("express");
const router = express.Router();
const { body ,param} = require("express-validator");

const authMiddleware = require("../middlewares/auth.middleware");
const authorizeRoles = require("../middlewares/role.middleware");
const tripController = require("../controllers/trip.controller");


// ==========================================
// GET ALL TRIPS
// ==========================================
router.get(
    "/",
    authMiddleware.authenticateUser,
    authorizeRoles("dispatcher"),
    tripController.getAllTrips
);

// ==========================================
// CREATE TRIP - DRAFT
// ==========================================
router.post(
    "/",
    authMiddleware.authenticateUser,
    authorizeRoles("dispatcher"),
    [
        body("vehicle")
            .isMongoId()
            .withMessage("Valid vehicle ID is required"),

        body("driver")
            .isMongoId()
            .withMessage("Valid driver ID is required"),

        body("cargoWeight")
            .isFloat({ min: 0 })
            .withMessage("Cargo weight must be a positive number"),

        body("pickupLocation")
            .trim()
            .notEmpty()
            .withMessage("Pickup location is required"),

        body("deliveryLocation")
            .trim()
            .notEmpty()
            .withMessage("Delivery location is required"),

        body("distance")
            .isFloat({ min: 0 })
            .withMessage("Distance must be a positive number"),

        body("revenue")
            .isFloat({ min: 0 })
            .withMessage("Revenue must be a positive number")
    ],
    tripController.createTrip
);

// ==========================================
// DISPATCH TRIP
// ==========================================
router.post(
    "/:id/dispatch",
    authMiddleware.authenticateUser,
    authorizeRoles("dispatcher"),
    [
        param("id")
            .isMongoId()
            .withMessage("Invalid trip ID")
    ],
    tripController.dispatchTrip
);

// ==========================================
// COMPLETE TRIP
// ==========================================
router.post(
    "/:id/complete",
    authMiddleware.authenticateUser,
    authorizeRoles("dispatcher"),
    [
        param("id")
            .isMongoId()
            .withMessage("Invalid trip ID")
    ],
    tripController.completeTrip
);


// ==========================================
// CANCEL TRIP
// ==========================================
router.post(
    "/:id/cancel",
    authMiddleware.authenticateUser,
    authorizeRoles("dispatcher"),
    [
        param("id")
            .isMongoId()
            .withMessage("Invalid trip ID")
    ],
    tripController.cancelTrip
);

module.exports = router;