const mongoose = require("mongoose");

const maintenanceSchema = new mongoose.Schema(
    {
        vehicle: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "vehicle",
            required: true
        },

        serviceType: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            trim: true
        },

        serviceDate: {
            type: Date,
            required: true
        },

        cost: {
            type: Number,
            required: true,
            min: 0
        },

        status: {
            type: String,
            enum: [
                "In Progress",
                "Completed"
            ],
            default: "In Progress"
        }
    },
    {
        timestamps: true
    }
);

const maintenanceModel = mongoose.model(
    "maintenance",
    maintenanceSchema
);
module.exports = maintenanceModel;