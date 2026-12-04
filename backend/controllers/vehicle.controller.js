const vehicleModel = require("../models/vehicle.model");
const { validationResult } = require("express-validator");

// ==========================================
// CREATE VEHICLE
// ==========================================
module.exports.createVehicle = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const {
            name,
            plateNumber,
            maxCapacity,
            odometer,
            acquisitionCost
        } = req.body;

        const existingVehicle = await vehicleModel.findOne({
            plateNumber: plateNumber.toUpperCase()
        });

        if (existingVehicle) {
            return res.status(400).json({
                message: "Vehicle with this plate number already exists"
            });
        }

        const vehicle = await vehicleModel.create({
            name,
            plateNumber: plateNumber.toUpperCase(),
            maxCapacity,
            odometer: odometer ?? 0,
            acquisitionCost
        });

        return res.status(201).json({
            message: "Vehicle created successfully",
            vehicle
        });

    } catch (error) {
        next(error);
    }
};

// ==========================================
// GET ALL VEHICLES
// ==========================================
module.exports.getAllVehicles = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const vehicles = await vehicleModel.find();

        return res.status(200).json({
            count: vehicles.length,
            vehicles
        });

    } catch (error) {
        next(error);
    }
};

// ==========================================
// GET VEHICLE BY ID
// ==========================================
module.exports.getVehicleById = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const { id } = req.params;

        const vehicle = await vehicleModel.findById(id);

        if (!vehicle) {
            return res.status(404).json({
                message: "Vehicle not found"
            });
        }

        return res.status(200).json({
            vehicle
        });

    } catch (error) {
        next(error);
    }
};

// ==========================================
// UPDATE VEHICLE
// ==========================================
module.exports.updateVehicle = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const { id } = req.params;

        const {
            name,
            plateNumber,
            maxCapacity,
            odometer,
            acquisitionCost,
            status
        } = req.body;

        const vehicle = await vehicleModel.findById(id);

        if (!vehicle) {
            return res.status(404).json({
                message: "Vehicle not found"
            });
        }

        if (plateNumber) {
            const existingVehicle = await vehicleModel.findOne({
                plateNumber: plateNumber.toUpperCase(),
                _id: { $ne: id }
            });

            if (existingVehicle) {
                return res.status(400).json({
                    message: "Another vehicle already uses this plate number"
                });
            }

            vehicle.plateNumber = plateNumber.toUpperCase();
        }

        if (name !== undefined) {
            vehicle.name = name;
        }

        if (maxCapacity !== undefined) {
            vehicle.maxCapacity = maxCapacity;
        }

        if (odometer !== undefined) {
            vehicle.odometer = odometer;
        }

        if (acquisitionCost !== undefined) {
            vehicle.acquisitionCost = acquisitionCost;
        }

        if (status !== undefined) {
            vehicle.status = status;
        }

        await vehicle.save();

        return res.status(200).json({
            message: "Vehicle updated successfully",
            vehicle
        });

    } catch (error) {
        next(error);
    }
};

// ==========================================
// DELETE VEHICLE
// ==========================================
module.exports.deleteVehicle = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const { id } = req.params;

        const vehicle = await vehicleModel.findById(id);

        if (!vehicle) {
            return res.status(404).json({
                message: "Vehicle not found"
            });
        }

        await vehicleModel.findByIdAndDelete(id);

        return res.status(200).json({
            message: "Vehicle deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};