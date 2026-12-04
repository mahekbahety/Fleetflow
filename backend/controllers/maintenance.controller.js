const maintenanceModel = require("../models/maintenance.model");
const vehicleModel = require("../models/vehicle.model");
const { validationResult } = require("express-validator");

// ==========================================
// GET ALL MAINTENANCE RECORDS
// ==========================================
module.exports.getAllMaintenance = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const maintenanceRecords = await maintenanceModel
            .find()
            .populate("vehicle", "name plateNumber");

        return res.status(200).json({
            count: maintenanceRecords.length,
            maintenanceRecords
        });

    } catch (error) {
        next(error);
    }
};

// ==========================================
// CREATE MAINTENANCE RECORD
// ==========================================
module.exports.createMaintenance = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const {
            vehicle,
            serviceType,
            description,
            serviceDate,
            cost
        } = req.body;

        // Find vehicle
        const vehicleData = await vehicleModel.findById(vehicle);

        if (!vehicleData) {
            return res.status(404).json({
                message: "Vehicle not found"
            });
        }

        // Vehicle must be Available
        if (vehicleData.status !== "Available") {
            return res.status(400).json({
                message: "Vehicle is not available for maintenance"
            });
        }

        // Create maintenance record
        const maintenance = await maintenanceModel.create({
            vehicle,
            serviceType,
            description,
            serviceDate,
            cost,
            status: "In Progress"
        });

        // Move vehicle to In Shop
        vehicleData.status = "In Shop";

        await vehicleData.save();

        return res.status(201).json({
            message: "Maintenance record created successfully",
            maintenance
        });

    } catch (error) {
        next(error);
    }
};

// ==========================================
// COMPLETE MAINTENANCE
// ==========================================
module.exports.completeMaintenance = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const { id } = req.params;

        // Find maintenance record
        const maintenance = await maintenanceModel.findById(id);

        if (!maintenance) {
            return res.status(404).json({
                message: "Maintenance record not found"
            });
        }

        // Maintenance must be In Progress
        if (maintenance.status !== "In Progress") {
            return res.status(400).json({
                message: "Only ongoing maintenance can be completed"
            });
        }

        // Find vehicle
        const vehicle = await vehicleModel.findById(
            maintenance.vehicle
        );

        if (!vehicle) {
            return res.status(404).json({
                message: "Vehicle not found"
            });
        }

        // Complete maintenance
        maintenance.status = "Completed";

        // Return vehicle to Available
        vehicle.status = "Available";

        await maintenance.save();
        await vehicle.save();

        return res.status(200).json({
            message: "Maintenance completed successfully",
            maintenance
        });

    } catch (error) {
        next(error);
    }
};

