const tripModel = require("../models/trip.model");
const vehicleModel = require("../models/vehicle.model");
const driverModel = require("../models/driver.model");
const { validationResult } = require("express-validator");

// ==========================================
// GET ALL TRIPS
// ==========================================
module.exports.getAllTrips = async (req, res, next) => {
    try {
        const trips = await tripModel
            .find()
            .populate("vehicle", "name plateNumber maxCapacity status")
            .populate(
                "driver",
                "name licenseNumber licenseExpiryDate status safetyScore"
            )
            .sort({ createdAt: -1 });

        return res.status(200).json({
            count: trips.length,
            trips
        });
    } catch (error) {
        next(error);
    }
};
// ==========================================
// CREATE TRIP - DRAFT
// ==========================================
module.exports.createTrip = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const {
            vehicle,
            driver,
            cargoWeight,
            pickupLocation,
            deliveryLocation,
            distance,
            revenue
        } = req.body;

        // Check vehicle exists
        const vehicleData = await vehicleModel.findById(vehicle);

        if (!vehicleData) {
            return res.status(404).json({
                message: "Vehicle not found"
            });
        }

        // Check driver exists
        const driverData = await driverModel.findById(driver);

        if (!driverData) {
            return res.status(404).json({
                message: "Driver not found"
            });
        }

        // Check cargo capacity
        if (cargoWeight > vehicleData.maxCapacity) {
            return res.status(400).json({
                message: "Cargo weight exceeds vehicle maximum capacity"
            });
        }

        // Create trip as Draft
        const trip = await tripModel.create({
            vehicle,
            driver,
            cargoWeight,
            pickupLocation,
            deliveryLocation,
            distance,
            revenue,
            status: "Draft"
        });

        return res.status(201).json({
            message: "Trip draft created successfully",
            trip
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// DISPATCH TRIP
// ==========================================
module.exports.dispatchTrip = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const { id } = req.params;

        // Find the trip
        const trip = await tripModel.findById(id);

        if (!trip) {
            return res.status(404).json({
                message: "Trip not found"
            });
        }

        // Trip must be in Draft status
        if (trip.status !== "Draft") {
            return res.status(400).json({
                message: "Only draft trips can be dispatched"
            });
        }

        // Find vehicle
        const vehicle = await vehicleModel.findById(trip.vehicle);

        if (!vehicle) {
            return res.status(404).json({
                message: "Vehicle not found"
            });
        }

        // Vehicle must be Available
        if (vehicle.status !== "Available") {
            return res.status(400).json({
                message: "Vehicle is not available"
            });
        }

        // Find driver
        const driver = await driverModel.findById(trip.driver);

        if (!driver) {
            return res.status(404).json({
                message: "Driver not found"
            });
        }

        // Driver must be Off Duty
        if (driver.status !== "Off Duty") {
            return res.status(400).json({
                message: "Driver is not available"
            });
        }

        // Driver cannot be suspended
        if (driver.status === "Suspended") {
            return res.status(400).json({
                message: "Driver is suspended"
            });
        }

        // Check license expiry
        const currentDate = new Date();

        if (driver.licenseExpiryDate <= currentDate) {
            return res.status(400).json({
                message: "Driver license has expired"
            });
        }


        // Update vehicle status
        vehicle.status = "On Trip";

        // Update driver status
        driver.status = "On Trip";

        // Update trip status
        trip.status = "Dispatched";

        await vehicle.save();
        await driver.save();
        await trip.save();

        return res.status(200).json({
            message: "Trip dispatched successfully",
            trip
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// COMPLETE TRIP
// ==========================================
module.exports.completeTrip = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const { id } = req.params;

        // Find the trip
        const trip = await tripModel.findById(id);

        if (!trip) {
            return res.status(404).json({
                message: "Trip not found"
            });
        }

        // Trip must be Dispatched
        if (trip.status !== "Dispatched") {
            return res.status(400).json({
                message: "Only dispatched trips can be completed"
            });
        }

        // Find vehicle
        const vehicle = await vehicleModel.findById(trip.vehicle);

        if (!vehicle) {
            return res.status(404).json({
                message: "Vehicle not found"
            });
        }

        // Find driver
        const driver = await driverModel.findById(trip.driver);

        if (!driver) {
            return res.status(404).json({
                message: "Driver not found"
            });
        }

        // Update vehicle status
        vehicle.status = "Available";

        // Update driver status
        driver.status = "Off Duty";

        // Update trip status
        trip.status = "Completed";

        // Update driver trip counters
        driver.totalTrips += 1;
        driver.completedTrips += 1;

        await vehicle.save();
        await driver.save();
        await trip.save();

        return res.status(200).json({
            message: "Trip completed successfully",
            trip
        });

    } catch (error) {
        next(error);
    }
};

// ==========================================
// CANCEL TRIP
// ==========================================
module.exports.cancelTrip = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const { id } = req.params;

        const trip = await tripModel.findById(id);

        if (!trip) {
            return res.status(404).json({
                message: "Trip not found"
            });
        }

        // Only Draft trips can be cancelled
        if (trip.status !== "Draft") {
            return res.status(400).json({
                message: "Only draft trips can be cancelled"
            });
        }

        trip.status = "Cancelled";

        await trip.save();

        return res.status(200).json({
            message: "Trip cancelled successfully",
            trip
        });

    } catch (error) {
        next(error);
    }
};


