import { useEffect, useMemo, useState } from "react";
import api from "../services/api";

function Dashboard() {
    const [vehicles, setVehicles] = useState([]);
    const [drivers, setDrivers] = useState([]);
    const [trips, setTrips] = useState([]);
    const [maintenance, setMaintenance] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [statusFilter, setStatusFilter] = useState("All");
    const [tripFilter, setTripFilter] = useState("All");

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError("");

            const results = await Promise.allSettled([
                api.get("/vehicles"),
                api.get("/drivers"),
                api.get("/trips"),
                api.get("/maintenance")
            ]);

            const [vehicleResult, driverResult, tripResult, maintenanceResult] = results;

            if (vehicleResult.status === "fulfilled") {
                setVehicles(vehicleResult.value.data.vehicles || []);
            }

            if (driverResult.status === "fulfilled") {
                setDrivers(driverResult.value.data.drivers || []);
            }

            if (tripResult.status === "fulfilled") {
                setTrips(tripResult.value.data.trips || []);
            }

            if (maintenanceResult.status === "fulfilled") {
                setMaintenance(maintenanceResult.value.data.maintenance || []);
            }

            const failedRequests = results.filter(
                (result) => result.status === "rejected"
            );

            if (failedRequests.length === results.length) {
                setError("Unable to load dashboard data.");
            }
        } catch (requestError) {
            console.error("Dashboard Error:", requestError);
            setError("Unable to load dashboard data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const dashboardStats = useMemo(() => {
        const activeFleet = vehicles.filter(
            (vehicle) =>
                vehicle.status === "Available" ||
                vehicle.status === "On Trip"
        ).length;

        const onTripVehicles = vehicles.filter(
            (vehicle) => vehicle.status === "On Trip"
        ).length;

        const availableVehicles = vehicles.filter(
            (vehicle) => vehicle.status === "Available"
        ).length;

        const maintenanceVehicles = vehicles.filter(
            (vehicle) => vehicle.status === "In Shop"
        ).length;

        const outOfServiceVehicles = vehicles.filter(
            (vehicle) => vehicle.status === "Out of Service"
        ).length;

        const utilization =
            activeFleet > 0
                ? Math.round((onTripVehicles / activeFleet) * 100)
                : 0;

        const pendingCargo = trips.filter(
            (trip) => trip.status === "Draft"
        ).length;

        const dispatchedTrips = trips.filter(
            (trip) => trip.status === "Dispatched"
        ).length;

        const completedTrips = trips.filter(
            (trip) => trip.status === "Completed"
        ).length;

        const maintenanceAlerts = maintenance.filter(
            (record) => record.status === "In Progress"
        ).length;

        const availableDrivers = drivers.filter(
            (driver) => driver.status === "Off Duty"
        ).length;

        const driversOnTrip = drivers.filter(
            (driver) => driver.status === "On Trip"
        ).length;

        const suspendedDrivers = drivers.filter(
            (driver) => driver.status === "Suspended"
        ).length;

        return {
            activeFleet,
            onTripVehicles,
            availableVehicles,
            maintenanceVehicles,
            outOfServiceVehicles,
            utilization,
            pendingCargo,
            dispatchedTrips,
            completedTrips,
            maintenanceAlerts,
            availableDrivers,
            driversOnTrip,
            suspendedDrivers
        };
    }, [vehicles, drivers, trips, maintenance]);

    const filteredVehicles = useMemo(() => {
        if (statusFilter === "All") {
            return vehicles;
        }

        return vehicles.filter(
            (vehicle) => vehicle.status === statusFilter
        );
    }, [vehicles, statusFilter]);

    const filteredTrips = useMemo(() => {
        if (tripFilter === "All") {
            return trips;
        }

        return trips.filter(
            (trip) => trip.status === tripFilter
        );
    }, [trips, tripFilter]);

    const getStatusClass = (status) => {
        switch (status) {
            case "Available":
                return "bg-green-100 text-green-700";

            case "On Trip":
                return "bg-blue-100 text-blue-700";

            case "In Shop":
                return "bg-yellow-100 text-yellow-700";

            case "Out of Service":
                return "bg-red-100 text-red-700";

            case "Draft":
                return "bg-gray-100 text-gray-700";

            case "Dispatched":
                return "bg-blue-100 text-blue-700";

            case "Completed":
                return "bg-green-100 text-green-700";

            case "Cancelled":
                return "bg-red-100 text-red-700";

            case "In Progress":
                return "bg-yellow-100 text-yellow-700";

            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    const formatDate = (date) => {
        if (!date) {
            return "-";
        }

        return new Date(date).toLocaleDateString();
    };

    if (loading) {
        return (
            <div className="flex min-h-[400px] items-center justify-center">
                <div className="text-sm text-gray-500">
                    Loading dashboard...
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">
                    Command Center
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Fleet overview, operational status and current activity
                </p>
            </div>

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Main Statistics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-500">
                            Active Fleet
                        </p>

                        <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700">
                            Fleet
                        </span>
                    </div>

                    <p className="mt-3 text-3xl font-bold text-gray-900">
                        {dashboardStats.activeFleet}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                        {dashboardStats.availableVehicles} available ·{" "}
                        {dashboardStats.onTripVehicles} on trip
                    </p>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-500">
                            Fleet Utilization
                        </p>

                        <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-700">
                            Live
                        </span>
                    </div>

                    <p className="mt-3 text-3xl font-bold text-gray-900">
                        {dashboardStats.utilization}%
                    </p>

                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-100">
                        <div
                            className="h-full rounded-full bg-blue-500"
                            style={{
                                width: `${dashboardStats.utilization}%`
                            }}
                        />
                    </div>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-500">
                            Maintenance Alerts
                        </p>

                        <span className="rounded-full bg-yellow-100 px-2 py-1 text-xs font-semibold text-yellow-700">
                            Attention
                        </span>
                    </div>

                    <p className="mt-3 text-3xl font-bold text-gray-900">
                        {dashboardStats.maintenanceAlerts}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                        {dashboardStats.maintenanceVehicles} vehicles currently
                        in shop
                    </p>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-500">
                            Pending Cargo
                        </p>

                        <span className="rounded-full bg-orange-100 px-2 py-1 text-xs font-semibold text-orange-700">
                            Pending
                        </span>
                    </div>

                    <p className="mt-3 text-3xl font-bold text-gray-900">
                        {dashboardStats.pendingCargo}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                        Draft trips waiting for dispatch
                    </p>
                </div>
            </div>

            {/* Operational Overview */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Fleet Status
                    </h2>

                    <div className="mt-5 space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">
                                Available
                            </span>
                            <span className="font-semibold text-green-600">
                                {dashboardStats.availableVehicles}
                            </span>
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">
                                On Trip
                            </span>
                            <span className="font-semibold text-blue-600">
                                {dashboardStats.onTripVehicles}
                            </span>
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">
                                In Shop
                            </span>
                            <span className="font-semibold text-yellow-600">
                                {dashboardStats.maintenanceVehicles}
                            </span>
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">
                                Out of Service
                            </span>
                            <span className="font-semibold text-red-600">
                                {dashboardStats.outOfServiceVehicles}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Trip Overview
                    </h2>

                    <div className="mt-5 space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">
                                Pending
                            </span>
                            <span className="font-semibold text-gray-800">
                                {dashboardStats.pendingCargo}
                            </span>
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">
                                Dispatched
                            </span>
                            <span className="font-semibold text-blue-600">
                                {dashboardStats.dispatchedTrips}
                            </span>
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">
                                Completed
                            </span>
                            <span className="font-semibold text-green-600">
                                {dashboardStats.completedTrips}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Driver Availability
                    </h2>

                    <div className="mt-5 space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">
                                Off Duty
                            </span>
                            <span className="font-semibold text-green-600">
                                {dashboardStats.availableDrivers}
                            </span>
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">
                                On Trip
                            </span>
                            <span className="font-semibold text-blue-600">
                                {dashboardStats.driversOnTrip}
                            </span>
                        </div>

                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">
                                Suspended
                            </span>
                            <span className="font-semibold text-red-600">
                                {dashboardStats.suspendedDrivers}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Vehicle Registry Snapshot */}
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="flex flex-col gap-3 border-b border-gray-200 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            Fleet Snapshot
                        </h2>

                        <p className="text-sm text-gray-500">
                            Current vehicle availability
                        </p>
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(event) =>
                            setStatusFilter(event.target.value)
                        }
                        className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600"
                    >
                        <option value="All">All Statuses</option>
                        <option value="Available">Available</option>
                        <option value="On Trip">On Trip</option>
                        <option value="In Shop">In Shop</option>
                        <option value="Out of Service">
                            Out of Service
                        </option>
                    </select>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Vehicle
                                </th>

                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Plate
                                </th>

                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Capacity
                                </th>

                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Odometer
                                </th>

                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Status
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-200 bg-white">
                            {filteredVehicles.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="5"
                                        className="px-5 py-8 text-center text-sm text-gray-500"
                                    >
                                        No vehicles found.
                                    </td>
                                </tr>
                            ) : (
                                filteredVehicles.slice(0, 8).map((vehicle) => (
                                    <tr key={vehicle._id}>
                                        <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-gray-900">
                                            {vehicle.name}
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                                            {vehicle.plateNumber}
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                                            {vehicle.maxCapacity}
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                                            {vehicle.odometer}
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusClass(
                                                    vehicle.status
                                                )}`}
                                            >
                                                {vehicle.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Trip Activity */}
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="flex flex-col gap-3 border-b border-gray-200 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            Trip Activity
                        </h2>

                        <p className="text-sm text-gray-500">
                            Current and recent fleet operations
                        </p>
                    </div>

                    <select
                        value={tripFilter}
                        onChange={(event) =>
                            setTripFilter(event.target.value)
                        }
                        className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600"
                    >
                        <option value="All">All Trips</option>
                        <option value="Draft">Draft</option>
                        <option value="Dispatched">Dispatched</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                    </select>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Vehicle
                                </th>

                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Driver
                                </th>

                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Route
                                </th>

                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Cargo
                                </th>

                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Status
                                </th>

                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Date
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-200 bg-white">
                            {filteredTrips.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="6"
                                        className="px-5 py-8 text-center text-sm text-gray-500"
                                    >
                                        No trips found.
                                    </td>
                                </tr>
                            ) : (
                                filteredTrips.slice(0, 8).map((trip) => (
                                    <tr key={trip._id}>
                                        <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-700">
                                            {trip.vehicle?.name || "-"}
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-700">
                                            {trip.driver?.name || "-"}
                                        </td>

                                        <td className="max-w-xs px-5 py-4 text-sm text-gray-700">
                                            <div>
                                                {trip.pickupLocation || "-"}
                                            </div>
                                            <div className="text-xs text-gray-400">
                                                →{" "}
                                                {trip.deliveryLocation || "-"}
                                            </div>
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-700">
                                            {trip.cargoWeight}
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusClass(
                                                    trip.status
                                                )}`}
                                            >
                                                {trip.status}
                                            </span>
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-500">
                                            {formatDate(trip.createdAt)}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Maintenance Alerts */}
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-200 p-5">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Maintenance Alerts
                    </h2>

                    <p className="text-sm text-gray-500">
                        Vehicles currently undergoing maintenance
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Vehicle
                                </th>

                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Service
                                </th>

                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Service Date
                                </th>

                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Cost
                                </th>

                                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    Status
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-200 bg-white">
                            {maintenance.filter(
                                (record) => record.status === "In Progress"
                            ).length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="5"
                                        className="px-5 py-8 text-center text-sm text-gray-500"
                                    >
                                        No active maintenance alerts.
                                    </td>
                                </tr>
                            ) : (
                                maintenance
                                    .filter(
                                        (record) =>
                                            record.status === "In Progress"
                                    )
                                    .slice(0, 8)
                                    .map((record) => (
                                        <tr key={record._id}>
                                            <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-gray-900">
                                                {record.vehicle?.name || "-"}
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-700">
                                                {record.serviceType}
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-500">
                                                {formatDate(
                                                    record.serviceDate
                                                )}
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-700">
                                                ₹
                                                {Number(
                                                    record.cost || 0
                                                ).toLocaleString()}
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4">
                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusClass(
                                                        record.status
                                                    )}`}
                                                >
                                                    {record.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Refresh */}
            <div className="flex justify-end">
                <button
                    onClick={fetchDashboardData}
                    className="rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800"
                >
                    Refresh Dashboard
                </button>
            </div>
        </div>
    );
}

export default Dashboard;