const mongoose = require("mongoose");

const tripSchema = new mongoose.Schema(
    {
        vehicle: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "vehicle",
            required: true
        },

        driver: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "driver",
            required: true
        },

        cargoWeight: {
            type: Number,
            required: true,
            min: 0
        },

        pickupLocation: {
            type: String,
            required: true,
            trim: true
        },

        deliveryLocation: {
            type: String,
            required: true,
            trim: true
        },

        distance: {
            type: Number,
            required: true,
            min: 0
        },

        revenue: {
            type: Number,
            required: true,
            min: 0
        },

        status: {
            type: String,
            enum: [
                "Draft",
                "Dispatched",
                "Completed",
                "Cancelled"
            ],
            default: "Draft"
        }
    },
    {
        timestamps: true
    }
);

const tripModel = mongoose.model("trip", tripSchema);

module.exports = tripModel;