const mongoose = require("mongoose");

const driverSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        licenseNumber: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },

        licenseExpiryDate: {
            type: Date,
            required: true
        },

        status: {
            type: String,
            enum: [
                "On Trip",
                "Off Duty",
                "Suspended"
            ],
            default: "Off Duty"
        },

        safetyScore: {
            type: Number,
            min: 0,
            max: 100,
            default: 100
        },

        totalTrips: {
            type: Number,
            min: 0,
            default: 0
        },

        completedTrips: {
            type: Number,
            min: 0,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

const driverModel = mongoose.model("driver", driverSchema);

module.exports = driverModel;