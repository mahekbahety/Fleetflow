const driverModel = require("../models/driver.model");
const { validationResult } = require("express-validator");

// ==========================================
// CREATE DRIVER
// ==========================================
module.exports.createDriver = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const {
            name,
            licenseNumber,
            licenseExpiryDate,
            status,
            safetyScore
        } = req.body;

        const existingDriver = await driverModel.findOne({
            licenseNumber: licenseNumber.toUpperCase()
        });

        if (existingDriver) {
            return res.status(400).json({
                message: "Driver with this license number already exists"
            });
        }

        const driver = await driverModel.create({
            name,
            licenseNumber: licenseNumber.toUpperCase(),
            licenseExpiryDate,
            status: status || "Off Duty",
            safetyScore: safetyScore ?? 100
        });

        return res.status(201).json({
            message: "Driver created successfully",
            driver
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// GET ALL DRIVERS
// ==========================================
module.exports.getAllDrivers = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const drivers = await driverModel.find();

        return res.status(200).json({
            count: drivers.length,
            drivers
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// GET DRIVER BY ID
// ==========================================
module.exports.getDriverById = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const { id } = req.params;

        const driver = await driverModel.findById(id);

        if (!driver) {
            return res.status(404).json({
                message: "Driver not found"
            });
        }

        return res.status(200).json({
            driver
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// UPDATE DRIVER
// ==========================================
module.exports.updateDriver = async (req, res, next) => {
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
            licenseNumber,
            licenseExpiryDate,
            status,
            safetyScore
        } = req.body;

        const driver = await driverModel.findById(id);

        if (!driver) {
            return res.status(404).json({
                message: "Driver not found"
            });
        }

        // Check license number uniqueness
        if (licenseNumber) {
            const existingDriver = await driverModel.findOne({
                licenseNumber: licenseNumber.toUpperCase(),
                _id: { $ne: id }
            });

            if (existingDriver) {
                return res.status(400).json({
                    message: "Another driver already uses this license number"
                });
            }

            driver.licenseNumber = licenseNumber.toUpperCase();
        }

        if (name !== undefined) {
            driver.name = name;
        }

        if (licenseExpiryDate !== undefined) {
            driver.licenseExpiryDate = licenseExpiryDate;
        }

        if (status !== undefined) {
            driver.status = status;
        }

        if (safetyScore !== undefined) {
            driver.safetyScore = safetyScore;
        }

        await driver.save();

        return res.status(200).json({
            message: "Driver updated successfully",
            driver
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// DELETE DRIVER
// ==========================================
module.exports.deleteDriver = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const { id } = req.params;

        const driver = await driverModel.findById(id);

        if (!driver) {
            return res.status(404).json({
                message: "Driver not found"
            });
        }

        await driverModel.findByIdAndDelete(id);

        return res.status(200).json({
            message: "Driver deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};

// ==========================================
// GET DRIVER PERFORMANCE
// ==========================================
module.exports.getDriverPerformance = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const { id } = req.params;

        const driver = await driverModel.findById(id);

        if (!driver) {
            return res.status(404).json({
                message: "Driver not found"
            });
        }

        const currentDate = new Date();

const isLicenseExpired =
    driver.licenseExpiryDate <= currentDate;

        let completionRate = 0;

        if (driver.totalTrips > 0) {
            completionRate =
                (driver.completedTrips / driver.totalTrips) * 100;
        }

        return res.status(200).json({
            driver: {
                id: driver._id,
                name: driver.name,
                licenseNumber: driver.licenseNumber,
                licenseExpiryDate: driver.licenseExpiryDate,
                isLicenseExpired: isLicenseExpired,
                status: driver.status,
                safetyScore: driver.safetyScore,
                totalTrips: driver.totalTrips,
                completedTrips: driver.completedTrips,
                completionRate: Number(completionRate.toFixed(2))
            }
        });

    } catch (error) {
        next(error);
    }
};

// ==========================================
// GET DRIVER SAFETY PROFILES
// ==========================================
module.exports.getDriverSafetyProfiles = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const drivers = await driverModel.find().select(
            "name licenseNumber licenseExpiryDate status safetyScore totalTrips completedTrips"
        );

        const currentDate = new Date();

        const driverProfiles = drivers.map((driver) => {
            const completionRate =
                driver.totalTrips > 0
                    ? (driver.completedTrips / driver.totalTrips) * 100
                    : 0;

            return {
                id: driver._id,
                name: driver.name,
                licenseNumber: driver.licenseNumber,
                licenseExpiryDate: driver.licenseExpiryDate,
                isLicenseExpired:
                    driver.licenseExpiryDate <= currentDate,
                status: driver.status,
                safetyScore: driver.safetyScore,
                totalTrips: driver.totalTrips,
                completedTrips: driver.completedTrips,
                completionRate: Number(completionRate.toFixed(2))
            };
        });

        return res.status(200).json({
            count: driverProfiles.length,
            drivers: driverProfiles
        });

    } catch (error) {
        next(error);
    }
};