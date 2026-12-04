const express = require("express");
const router = express.Router();
const { body, param } = require("express-validator");

const authMiddleware = require("../middlewares/auth.middleware");
const authorizeRoles = require("../middlewares/role.middleware");
const expenseController = require("../controllers/expense.controller");

// ==========================================
// CREATE EXPENSE
// ==========================================
router.post(
    "/",
    authMiddleware.authenticateUser,
    authorizeRoles("financial_analyst"),
    [
        body("trip")
            .isMongoId()
            .withMessage("Valid trip ID is required"),

        body("driver")
            .isMongoId()
            .withMessage("Valid driver ID is required"),

        body("liters")
            .isFloat({ min: 0 })
            .withMessage("Liters must be a positive number"),

        body("fuelCost")
            .isFloat({ min: 0 })
            .withMessage("Fuel cost must be a positive number"),

        body("amount")
            .isFloat({ min: 0 })
            .withMessage("Amount must be a positive number")
    ],
    expenseController.createExpense
);

// ==========================================
// GET ALL EXPENSES
// ==========================================
router.get(
    "/",
    authMiddleware.authenticateUser,
    expenseController.getAllExpenses
);

// ==========================================
// GET EXPENSE BY ID
// ==========================================
router.get(
    "/:id",
    authMiddleware.authenticateUser,
    [
        param("id")
            .isMongoId()
            .withMessage("Invalid expense ID")
    ],
    expenseController.getExpenseById
);

module.exports = router;