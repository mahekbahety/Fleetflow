const expenseModel = require("../models/expense.model");
const tripModel = require("../models/trip.model");
const driverModel = require("../models/driver.model");
const { validationResult } = require("express-validator");

// ==========================================
// CREATE EXPENSE
// ==========================================
module.exports.createExpense = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const {
            trip,
            driver,
            liters,
            fuelCost,
            amount
        } = req.body;

        // Find trip
        const tripData = await tripModel.findById(trip);

        if (!tripData) {
            return res.status(404).json({
                message: "Trip not found"
            });
        }

        // Trip must be completed
        if (tripData.status !== "Completed") {
            return res.status(400).json({
                message: "Expense can only be added for a completed trip"
            });
        }

        // Find driver
        const driverData = await driverModel.findById(driver);

        if (!driverData) {
            return res.status(404).json({
                message: "Driver not found"
            });
        }

        // Driver must belong to the trip
        if (tripData.driver.toString() !== driverData._id.toString()) {
            return res.status(400).json({
                message: "Driver does not belong to this trip"
            });
        }

        // Calculate total expense
        const totalExpense = fuelCost + amount;

        // Create expense
        const expense = await expenseModel.create({
            trip,
            driver,
            liters,
            fuelCost,
            amount,
            totalExpense
        });

        return res.status(201).json({
            message: "Expense created successfully",
            expense
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// GET ALL EXPENSES
// ==========================================
module.exports.getAllExpenses = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const expenses = await expenseModel
            .find()
            .populate("trip", "distance revenue status")
            .populate("driver", "name licenseNumber");

        return res.status(200).json({
            count: expenses.length,
            expenses
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// GET EXPENSE BY ID
// ==========================================
module.exports.getExpenseById = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const { id } = req.params;

        const expense = await expenseModel
            .findById(id)
            .populate("trip", "distance revenue status")
            .populate("driver", "name licenseNumber");

        if (!expense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        return res.status(200).json({
            expense
        });

    } catch (error) {
        next(error);
    }
};
