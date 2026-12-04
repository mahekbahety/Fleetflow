import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Analytics() {
    const { user, hasRole } = useAuth();

    const [summary, setSummary] = useState({
        totalVehicles: 0,
        totalCompletedTrips: 0,
        totalRevenue: 0,
        totalFuelCost: 0,
        totalMaintenanceCost: 0,
        totalOperationalCost: 0,
        totalDistance: 0,
        totalLiters: 0,
        fuelEfficiency: 0,
        costPerKm: 0
    });

    const [vehicles, setVehicles] = useState([]);

    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const canViewAnalytics = hasRole([
        "manager",
        "financial_analyst"
    ]);

    // ==========================================
    // FORMAT CURRENCY
    // ==========================================
    const formatCurrency = (value) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(Number(value) || 0);
    };

    // ==========================================
    // LOAD ANALYTICS
    // ==========================================
    const loadAnalytics = async () => {
        try {
            setLoading(true);
            setError("");

            const params = {};

            if (fromDate) {
                params.fromDate = fromDate;
            }

            if (toDate) {
                params.toDate = toDate;
            }

            const response = await api.get("/analytics/fleet", {
                params
            });

            setSummary(
                response.data.summary || {
                    totalVehicles: 0,
                    totalCompletedTrips: 0,
                    totalRevenue: 0,
                    totalFuelCost: 0,
                    totalMaintenanceCost: 0,
                    totalOperationalCost: 0,
                    totalDistance: 0,
                    totalLiters: 0,
                    fuelEfficiency: 0,
                    costPerKm: 0
                }
            );

            setVehicles(response.data.vehicles || []);
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                "Failed to load fleet analytics"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAnalytics();
    }, []);

    // ==========================================
    // APPLY DATE FILTER
    // ==========================================
    const handleFilter = (event) => {
        event.preventDefault();

        if (
            fromDate &&
            toDate &&
            new Date(fromDate) > new Date(toDate)
        ) {
            setError("From date cannot be later than To date.");
            return;
        }

        loadAnalytics();
    };

    // ==========================================
    // CLEAR FILTER
    // ==========================================
    const handleClearFilter = () => {
        setFromDate("");
        setToDate("");

        setTimeout(() => {
            loadAnalytics();
        }, 0);
    };

    // ==========================================
    // EXPORT CSV
    // ==========================================
    const exportCsv = () => {
        if (vehicles.length === 0) {
            return;
        }

        const headers = [
            "Vehicle",
            "Plate Number",
            "Status",
            "Acquisition Cost",
            "Revenue",
            "Distance (km)",
            "Liters",
            "Fuel Cost",
            "Maintenance Cost",
            "Operational Cost",
            "Profit",
            "Fuel Efficiency (km/L)",
            "Cost Per Km",
            "ROI (%)"
        ];

        const rows = vehicles.map((vehicle) => [
            vehicle.name,
            vehicle.plateNumber,
            vehicle.status,
            vehicle.acquisitionCost,
            vehicle.revenue,
            vehicle.distance,
            vehicle.liters,
            vehicle.fuelCost,
            vehicle.maintenanceCost,
            vehicle.operationalCost,
            vehicle.profit,
            vehicle.fuelEfficiency,
            vehicle.costPerKm,
            vehicle.roi
        ]);

        const csvContent = [
            headers,
            ...rows
        ]
            .map((row) =>
                row
                    .map((value) => {
                        const stringValue = String(value ?? "");

                        return `"${stringValue.replace(
                            /"/g,
                            '""'
                        )}"`;
                    })
                    .join(",")
            )
            .join("\n");

        const blob = new Blob(
            [csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "fleetflow-analytics.csv";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };

    // ==========================================
    // PRINT / PDF
    // ==========================================
    const exportPdf = () => {
        window.print();
    };

    // ==========================================
    // ROI STATUS
    // ==========================================
    const getRoiStyle = (roi) => {
        if (roi > 0) {
            return "bg-green-100 text-green-700";
        }

        if (roi < 0) {
            return "bg-red-100 text-red-700";
        }

        return "bg-gray-100 text-gray-700";
    };

    // ==========================================
    // STATUS STYLE
    // ==========================================
    const getVehicleStatusStyle = (status) => {
        switch (status) {
            case "Available":
                return "bg-green-100 text-green-700";

            case "On Trip":
                return "bg-blue-100 text-blue-700";

            case "In Shop":
                return "bg-orange-100 text-orange-700";

            case "Out of Service":
                return "bg-red-100 text-red-700";

            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    if (!canViewAnalytics) {
        return (
            <div className="rounded-lg bg-white p-8 text-center shadow-sm">
                <h2 className="text-xl font-semibold text-gray-800">
                    Access Denied
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                    You are not authorized to view fleet analytics.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">

            {/* ==========================================
                HEADER
            ========================================== */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center print:hidden">

                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Analytics & Financial Reports
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Monitor fleet profitability, operating costs and efficiency.
                    </p>
                </div>

                <div className="flex gap-2">

                    <button
                        onClick={exportCsv}
                        disabled={vehicles.length === 0}
                        className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Export CSV
                    </button>

                    <button
                        onClick={exportPdf}
                        className="rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800"
                    >
                        Export PDF
                    </button>

                </div>
            </div>

            {/* ==========================================
                DATE FILTER
            ========================================== */}
            <form
                onSubmit={handleFilter}
                className="rounded-lg bg-white p-5 shadow-sm print:hidden"
            >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end">

                    <div className="flex-1">
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            From Date
                        </label>

                        <input
                            type="date"
                            value={fromDate}
                            onChange={(event) =>
                                setFromDate(event.target.value)
                            }
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                        />
                    </div>

                    <div className="flex-1">
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            To Date
                        </label>

                        <input
                            type="date"
                            value={toDate}
                            onChange={(event) =>
                                setToDate(event.target.value)
                            }
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                        />
                    </div>

                    <button
                        type="submit"
                        className="rounded-md bg-green-700 px-5 py-2 text-sm font-medium text-white hover:bg-green-800"
                    >
                        Apply Filter
                    </button>

                    <button
                        type="button"
                        onClick={handleClearFilter}
                        className="rounded-md border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                        Clear
                    </button>

                </div>
            </form>

            {/* ==========================================
                ERROR
            ========================================== */}
            {error && (
                <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* ==========================================
                PRINT TITLE
            ========================================== */}
            <div className="hidden print:block">
                <h1 className="text-2xl font-bold">
                    FleetFlow Analytics Report
                </h1>

                {(fromDate || toDate) && (
                    <p className="mt-1 text-sm text-gray-600">
                        Period: {fromDate || "Beginning"} →{" "}
                        {toDate || "Current"}
                    </p>
                )}
            </div>

            {/* ==========================================
                SUMMARY
            ========================================== */}
            {loading ? (
                <div className="rounded-lg bg-white px-5 py-12 text-center text-sm text-gray-500">
                    Loading analytics...
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">

                        <div className="rounded-lg bg-white p-5 shadow-sm">
                            <p className="text-sm text-gray-500">
                                Total Vehicles
                            </p>

                            <p className="mt-2 text-2xl font-bold text-gray-800">
                                {summary.totalVehicles}
                            </p>
                        </div>

                        <div className="rounded-lg bg-white p-5 shadow-sm">
                            <p className="text-sm text-gray-500">
                                Completed Trips
                            </p>

                            <p className="mt-2 text-2xl font-bold text-gray-800">
                                {summary.totalCompletedTrips}
                            </p>
                        </div>

                        <div className="rounded-lg bg-white p-5 shadow-sm">
                            <p className="text-sm text-gray-500">
                                Revenue
                            </p>

                            <p className="mt-2 text-2xl font-bold text-green-700">
                                {formatCurrency(summary.totalRevenue)}
                            </p>
                        </div>

                        <div className="rounded-lg bg-white p-5 shadow-sm">
                            <p className="text-sm text-gray-500">
                                Operational Cost
                            </p>

                            <p className="mt-2 text-2xl font-bold text-red-600">
                                {formatCurrency(
                                    summary.totalOperationalCost
                                )}
                            </p>
                        </div>

                        <div className="rounded-lg bg-white p-5 shadow-sm">
                            <p className="text-sm text-gray-500">
                                Cost / Km
                            </p>

                            <p className="mt-2 text-2xl font-bold text-gray-800">
                                {formatCurrency(summary.costPerKm)}
                            </p>
                        </div>

                    </div>

                    {/* ==========================================
                        FINANCIAL BREAKDOWN
                    ========================================== */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                        <div className="rounded-lg bg-white p-5 shadow-sm">
                            <p className="text-sm font-medium text-gray-500">
                                Fuel Cost
                            </p>

                            <p className="mt-2 text-xl font-bold text-gray-800">
                                {formatCurrency(
                                    summary.totalFuelCost
                                )}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                                {Number(summary.totalLiters || 0).toFixed(2)} liters
                            </p>
                        </div>

                        <div className="rounded-lg bg-white p-5 shadow-sm">
                            <p className="text-sm font-medium text-gray-500">
                                Maintenance Cost
                            </p>

                            <p className="mt-2 text-xl font-bold text-gray-800">
                                {formatCurrency(
                                    summary.totalMaintenanceCost
                                )}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                                Vehicle service expenditure
                            </p>
                        </div>

                        <div className="rounded-lg bg-white p-5 shadow-sm">
                            <p className="text-sm font-medium text-gray-500">
                                Fuel Efficiency
                            </p>

                            <p className="mt-2 text-xl font-bold text-gray-800">
                                {Number(
                                    summary.fuelEfficiency || 0
                                ).toFixed(2)}{" "}
                                km/L
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                                {Number(summary.totalDistance || 0).toFixed(2)} km traveled
                            </p>
                        </div>

                    </div>

                    {/* ==========================================
                        VEHICLE ANALYTICS
                    ========================================== */}
                    <div className="overflow-hidden rounded-lg bg-white shadow-sm">

                        <div className="flex flex-col justify-between gap-3 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center">

                            <div>
                                <h2 className="font-semibold text-gray-800">
                                    Vehicle Performance
                                </h2>

                                <p className="mt-1 text-xs text-gray-500">
                                    Financial and operational performance by vehicle.
                                </p>
                            </div>

                            <p className="text-xs text-gray-500">
                                {vehicles.length} vehicles
                            </p>

                        </div>

                        {vehicles.length === 0 ? (
                            <div className="px-5 py-10 text-center text-sm text-gray-500">
                                No vehicle analytics available.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">

                                <table className="min-w-[1500px] w-full text-left text-sm">

                                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                        <tr>

                                            <th className="px-4 py-3">
                                                Vehicle
                                            </th>

                                            <th className="px-4 py-3">
                                                Status
                                            </th>

                                            <th className="px-4 py-3">
                                                Revenue
                                            </th>

                                            <th className="px-4 py-3">
                                                Distance
                                            </th>

                                            <th className="px-4 py-3">
                                                Fuel
                                            </th>

                                            <th className="px-4 py-3">
                                                Fuel Cost
                                            </th>

                                            <th className="px-4 py-3">
                                                Maintenance
                                            </th>

                                            <th className="px-4 py-3">
                                                Operational Cost
                                            </th>

                                            <th className="px-4 py-3">
                                                Profit
                                            </th>

                                            <th className="px-4 py-3">
                                                km/L
                                            </th>

                                            <th className="px-4 py-3">
                                                Cost/km
                                            </th>

                                            <th className="px-4 py-3">
                                                ROI
                                            </th>

                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">

                                        {vehicles.map((vehicle) => (
                                            <tr
                                                key={vehicle.vehicleId}
                                                className="hover:bg-gray-50"
                                            >

                                                <td className="px-4 py-4">
                                                    <div>
                                                        <p className="font-medium text-gray-800">
                                                            {vehicle.name}
                                                        </p>

                                                        <p className="text-xs text-gray-500">
                                                            {vehicle.plateNumber}
                                                        </p>
                                                    </div>
                                                </td>

                                                <td className="px-4 py-4">
                                                    <span
                                                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${getVehicleStatusStyle(
                                                            vehicle.status
                                                        )}`}
                                                    >
                                                        {vehicle.status}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-4 font-medium text-gray-800">
                                                    {formatCurrency(
                                                        vehicle.revenue
                                                    )}
                                                </td>

                                                <td className="px-4 py-4 text-gray-700">
                                                    {Number(
                                                        vehicle.distance || 0
                                                    ).toFixed(2)}{" "}
                                                    km
                                                </td>

                                                <td className="px-4 py-4 text-gray-700">
                                                    {Number(
                                                        vehicle.liters || 0
                                                    ).toFixed(2)}{" "}
                                                    L
                                                </td>

                                                <td className="px-4 py-4 text-gray-700">
                                                    {formatCurrency(
                                                        vehicle.fuelCost
                                                    )}
                                                </td>

                                                <td className="px-4 py-4 text-gray-700">
                                                    {formatCurrency(
                                                        vehicle.maintenanceCost
                                                    )}
                                                </td>

                                                <td className="px-4 py-4 font-medium text-gray-800">
                                                    {formatCurrency(
                                                        vehicle.operationalCost
                                                    )}
                                                </td>

                                                <td className="px-4 py-4">
                                                    <span
                                                        className={
                                                            vehicle.profit >= 0
                                                                ? "font-semibold text-green-700"
                                                                : "font-semibold text-red-600"
                                                        }
                                                    >
                                                        {formatCurrency(
                                                            vehicle.profit
                                                        )}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-4 text-gray-700">
                                                    {Number(
                                                        vehicle.fuelEfficiency || 0
                                                    ).toFixed(2)}
                                                </td>

                                                <td className="px-4 py-4 text-gray-700">
                                                    {formatCurrency(
                                                        vehicle.costPerKm
                                                    )}
                                                </td>

                                                <td className="px-4 py-4">
                                                    <span
                                                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getRoiStyle(
                                                            vehicle.roi
                                                        )}`}
                                                    >
                                                        {Number(
                                                            vehicle.roi || 0
                                                        ).toFixed(2)}
                                                        %
                                                    </span>
                                                </td>

                                            </tr>
                                        ))}

                                    </tbody>

                                </table>

                            </div>
                        )}
                    </div>

                    {/* ==========================================
                        REPORT FOOTER
                    ========================================== */}
                    <div className="hidden border-t border-gray-200 pt-4 text-xs text-gray-500 print:block">
                        Generated by FleetFlow Analytics
                    </div>
                </>
            )}
        </div>
    );
}

export default Analytics;