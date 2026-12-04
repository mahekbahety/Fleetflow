const express = require("express");
const router = express.Router();
const { query } = require("express-validator");

const authMiddleware = require("../middlewares/auth.middleware");
const authorizeRoles = require("../middlewares/role.middleware");
const analyticsController = require("../controllers/analytics.controller");

router.get(
    "/fleet",
    authMiddleware.authenticateUser,
    authorizeRoles("manager", "financial_analyst"),
    [
        query("fromDate")
            .optional()
            .isISO8601()
            .withMessage("Invalid from date"),

        query("toDate")
            .optional()
            .isISO8601()
            .withMessage("Invalid to date")
    ],
    analyticsController.getFleetAnalytics
);

module.exports = router;