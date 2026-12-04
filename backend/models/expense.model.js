const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
    {
        trip: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "trip",
            required: true
        },

        driver: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "driver",
            required: true
        },

        liters: {
            type: Number,
            required: true,
            min: 0
        },

        fuelCost: {
            type: Number,
            required: true,
            min: 0
        },

        amount: {
            type: Number,
            required: true,
            min: 0
        },

        totalExpense: {
            type: Number,
            required: true,
            min: 0
        }
    },
    {
        timestamps: true
    }
);

const expenseModel = mongoose.model("expense", expenseSchema);

module.exports = expenseModel;