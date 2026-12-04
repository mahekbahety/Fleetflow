const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        plateNumber: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },

        maxCapacity: {
            type: Number,
            required: true,
            min: 0
        },

        odometer: {
            type: Number,
            required: true,
            min: 0,
            default: 0
        },

        acquisitionCost: {
            type: Number,
            required: true,
            min: 0
        },

        status: {
            type: String,
            enum: [
                "Available",
                "On Trip",
                "In Shop",
                "Out of Service"
            ],
            default: "Available"
        }
    },
    {
        timestamps: true
    }
);

const vehicleModel = mongoose.model("vehicle", vehicleSchema);

module.exports = vehicleModel;