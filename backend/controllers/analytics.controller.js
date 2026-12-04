const vehicleModel = require("../models/vehicle.model");
const tripModel = require("../models/trip.model");
const expenseModel = require("../models/expense.model");
const maintenanceModel = require("../models/maintenance.model");
const { validationResult } = require("express-validator");

// ==========================================
// GET FLEET ANALYTICS
// ==========================================
module.exports.getFleetAnalytics = async (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const { fromDate, toDate } = req.query;

        const tripFilter = {
            status: "Completed"
        };

        const expenseFilter = {};

        const maintenanceFilter = {};

        if (fromDate || toDate) {
            const startDate = fromDate
                ? new Date(fromDate)
                : new Date("1970-01-01");

            const endDate = toDate
                ? new Date(toDate)
                : new Date();

            endDate.setHours(23, 59, 59, 999);

            tripFilter.createdAt = {
                $gte: startDate,
                $lte: endDate
            };

            expenseFilter.createdAt = {
                $gte: startDate,
                $lte: endDate
            };

            maintenanceFilter.serviceDate = {
                $gte: startDate,
                $lte: endDate
            };
        }

        const vehicles = await vehicleModel.find();

        const completedTrips = await tripModel.find(
            tripFilter
        );

        const expenses = await expenseModel
            .find(expenseFilter)
            .populate("trip", "vehicle distance revenue");

        const maintenanceRecords = await maintenanceModel
            .find(maintenanceFilter)
            .populate("vehicle", "name plateNumber");

        let totalRevenue = 0;
        let totalFuelCost = 0;
        let totalMaintenanceCost = 0;
        let totalOperationalCost = 0;
        let totalDistance = 0;
        let totalLiters = 0;

        for (const trip of completedTrips) {
            totalRevenue += trip.revenue || 0;
            totalDistance += trip.distance || 0;
        }

        for (const expense of expenses) {
            totalFuelCost += expense.fuelCost || 0;
            totalLiters += expense.liters || 0;
        }

        for (const maintenance of maintenanceRecords) {
            totalMaintenanceCost += maintenance.cost || 0;
        }

        totalOperationalCost =
            totalFuelCost + totalMaintenanceCost;

        const fuelEfficiency =
            totalLiters > 0
                ? totalDistance / totalLiters
                : 0;

        const costPerKm =
            totalDistance > 0
                ? totalOperationalCost / totalDistance
                : 0;

        const vehicleAnalytics = vehicles.map((vehicle) => {
            const vehicleTrips = completedTrips.filter(
                (trip) =>
                    trip.vehicle.toString() ===
                    vehicle._id.toString()
            );

            const vehicleExpenses = expenses.filter(
                (expense) =>
                    expense.trip &&
                    expense.trip.vehicle &&
                    expense.trip.vehicle.toString() ===
                        vehicle._id.toString()
            );

            const vehicleMaintenance = maintenanceRecords.filter(
                (maintenance) =>
                    maintenance.vehicle &&
                    maintenance.vehicle._id.toString() ===
                        vehicle._id.toString()
            );

            let revenue = 0;
            let distance = 0;
            let liters = 0;
            let fuelCost = 0;
            let maintenanceCost = 0;

            for (const trip of vehicleTrips) {
                revenue += trip.revenue || 0;
                distance += trip.distance || 0;
            }

            for (const expense of vehicleExpenses) {
                liters += expense.liters || 0;
                fuelCost += expense.fuelCost || 0;
            }

            for (const maintenance of vehicleMaintenance) {
                maintenanceCost += maintenance.cost || 0;
            }

            const operationalCost =
                fuelCost + maintenanceCost;

            const profit =
                revenue - operationalCost;

            const fuelEfficiency =
                liters > 0
                    ? distance / liters
                    : 0;

            const vehicleCostPerKm =
                distance > 0
                    ? operationalCost / distance
                    : 0;

            const roi =
                vehicle.acquisitionCost > 0
                    ? (profit / vehicle.acquisitionCost) * 100
                    : 0;

            return {
                vehicleId: vehicle._id,
                name: vehicle.name,
                plateNumber: vehicle.plateNumber,
                status: vehicle.status,
                acquisitionCost: vehicle.acquisitionCost,
                revenue: Number(revenue.toFixed(2)),
                distance: Number(distance.toFixed(2)),
                liters: Number(liters.toFixed(2)),
                fuelCost: Number(fuelCost.toFixed(2)),
                maintenanceCost: Number(
                    maintenanceCost.toFixed(2)
                ),
                operationalCost: Number(
                    operationalCost.toFixed(2)
                ),
                profit: Number(profit.toFixed(2)),
                fuelEfficiency: Number(
                    fuelEfficiency.toFixed(2)
                ),
                costPerKm: Number(
                    vehicleCostPerKm.toFixed(2)
                ),
                roi: Number(roi.toFixed(2))
            };
        });

        return res.status(200).json({
            summary: {
                totalVehicles: vehicles.length,
                totalCompletedTrips: completedTrips.length,
                totalRevenue: Number(totalRevenue.toFixed(2)),
                totalFuelCost: Number(totalFuelCost.toFixed(2)),
                totalMaintenanceCost: Number(
                    totalMaintenanceCost.toFixed(2)
                ),
                totalOperationalCost: Number(
                    totalOperationalCost.toFixed(2)
                ),
                totalDistance: Number(
                    totalDistance.toFixed(2)
                ),
                totalLiters: Number(
                    totalLiters.toFixed(2)
                ),
                fuelEfficiency: Number(
                    fuelEfficiency.toFixed(2)
                ),
                costPerKm: Number(
                    costPerKm.toFixed(2)
                )
            },

            vehicles: vehicleAnalytics
        });

    } catch (error) {
        next(error);
    }
};