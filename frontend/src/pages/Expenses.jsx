import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Expenses() {
    const { user, hasRole } = useAuth();

    const [expenses, setExpenses] = useState([]);
    const [trips, setTrips] = useState([]);
    const [drivers, setDrivers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [showForm, setShowForm] = useState(false);

    const [formData, setFormData] = useState({
        trip: "",
        driver: "",
        liters: "",
        fuelCost: "",
        amount: ""
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const canCreateExpense = user?.role === "financial_analyst";
    const canViewExpenses = hasRole(["manager", "financial_analyst"]);

    // ==========================================
    // LOAD DATA
    // ==========================================
    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            const [expenseResponse, tripResponse, driverResponse] =
                await Promise.all([
                    api.get("/expenses"),
                    api.get("/trips"),
                    api.get("/drivers")
                ]);

            setExpenses(expenseResponse.data.expenses || []);
            setTrips(tripResponse.data.trips || []);
            setDrivers(driverResponse.data.drivers || []);
        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                "Failed to load expense data"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    // ==========================================
    // HANDLE INPUT
    // ==========================================
    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));

        if (name === "trip") {
            const selectedTrip = trips.find(
                (trip) => trip._id === value
            );

            setFormData((previousData) => ({
                ...previousData,
                trip: value,
                driver: selectedTrip?.driver?._id || ""
            }));
        }
    };

    // ==========================================
    // CALCULATED TOTAL
    // ==========================================
    const fuelCost = Number(formData.fuelCost) || 0;
    const amount = Number(formData.amount) || 0;
    const totalExpense = fuelCost + amount;

    // ==========================================
    // CREATE EXPENSE
    // ==========================================
    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setSubmitting(true);
            setError("");
            setSuccess("");

            await api.post("/expenses", {
                trip: formData.trip,
                driver: formData.driver,
                liters: Number(formData.liters),
                fuelCost: Number(formData.fuelCost),
                amount: Number(formData.amount)
            });

            setSuccess("Expense created successfully.");

            setFormData({
                trip: "",
                driver: "",
                liters: "",
                fuelCost: "",
                amount: ""
            });

            setShowForm(false);

            await loadData();
        } catch (err) {
            console.error(err);

            const validationErrors = err.response?.data?.errors;

            if (validationErrors?.length) {
                setError(validationErrors[0].msg);
            } else {
                setError(
                    err.response?.data?.message ||
                    "Failed to create expense"
                );
            }
        } finally {
            setSubmitting(false);
        }
    };

    // ==========================================
    // FORMAT CURRENCY
    // ==========================================
    const formatCurrency = (value) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(value || 0);
    };

    // ==========================================
    // SUMMARY VALUES
    // ==========================================
    const totalExpenses = expenses.reduce(
        (total, expense) =>
            total + Number(expense.totalExpense || 0),
        0
    );

    const totalFuelCost = expenses.reduce(
        (total, expense) =>
            total + Number(expense.fuelCost || 0),
        0
    );

    const totalOtherExpenses = expenses.reduce(
        (total, expense) =>
            total + Number(expense.amount || 0),
        0
    );

    const totalFuelLiters = expenses.reduce(
        (total, expense) =>
            total + Number(expense.liters || 0),
        0
    );

    // ==========================================
    // AVAILABLE COMPLETED TRIPS
    // ==========================================
    const completedTrips = trips.filter(
        (trip) => trip.status === "Completed"
    );

    if (!canViewExpenses) {
        return (
            <div className="rounded-lg bg-white p-8 text-center shadow-sm">
                <h2 className="text-xl font-semibold text-gray-800">
                    Access Denied
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                    You are not authorized to view expenses.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">

            {/* ==========================================
                HEADER
            ========================================== */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Trips & Expenses
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Track fuel usage and operational expenses for completed trips.
                    </p>
                </div>

                {canCreateExpense && (
                    <button
                        onClick={() => {
                            setShowForm(true);
                            setError("");
                            setSuccess("");
                        }}
                        className="rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800"
                    >
                        + Add Expense
                    </button>
                )}
            </div>

            {/* ==========================================
                ALERTS
            ========================================== */}
            {error && (
                <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {success && (
                <div className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                    {success}
                </div>
            )}

            {/* ==========================================
                SUMMARY CARDS
            ========================================== */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                <div className="rounded-lg bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Total Expenses
                    </p>

                    <p className="mt-2 text-2xl font-bold text-gray-800">
                        {formatCurrency(totalExpenses)}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                        Fuel + other expenses
                    </p>
                </div>

                <div className="rounded-lg bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Fuel Cost
                    </p>

                    <p className="mt-2 text-2xl font-bold text-gray-800">
                        {formatCurrency(totalFuelCost)}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                        {totalFuelLiters.toFixed(2)} liters recorded
                    </p>
                </div>

                <div className="rounded-lg bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Other Expenses
                    </p>

                    <p className="mt-2 text-2xl font-bold text-gray-800">
                        {formatCurrency(totalOtherExpenses)}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                        Non-fuel operational costs
                    </p>
                </div>

                <div className="rounded-lg bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Expense Records
                    </p>

                    <p className="mt-2 text-2xl font-bold text-gray-800">
                        {expenses.length}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                        Recorded completed trips
                    </p>
                </div>

            </div>

            {/* ==========================================
                EXPENSE TABLE
            ========================================== */}
            <div className="overflow-hidden rounded-lg bg-white shadow-sm">

                <div className="border-b border-gray-200 px-5 py-4">
                    <h2 className="font-semibold text-gray-800">
                        Expense History
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                        Fuel and operational expenses linked to completed trips.
                    </p>
                </div>

                {loading ? (
                    <div className="px-5 py-10 text-center text-sm text-gray-500">
                        Loading expenses...
                    </div>
                ) : expenses.length === 0 ? (
                    <div className="px-5 py-10 text-center">
                        <p className="text-sm font-medium text-gray-700">
                            No expense records found
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                            Expenses can be added for completed trips.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-left text-sm">

                            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                                <tr>
                                    <th className="px-5 py-3">
                                        Trip
                                    </th>

                                    <th className="px-5 py-3">
                                        Driver
                                    </th>

                                    <th className="px-5 py-3">
                                        Distance
                                    </th>

                                    <th className="px-5 py-3">
                                        Fuel
                                    </th>

                                    <th className="px-5 py-3">
                                        Fuel Cost
                                    </th>

                                    <th className="px-5 py-3">
                                        Other
                                    </th>

                                    <th className="px-5 py-3">
                                        Total
                                    </th>

                                    <th className="px-5 py-3">
                                        Date
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">

                                {expenses.map((expense) => (
                                    <tr
                                        key={expense._id}
                                        className="hover:bg-gray-50"
                                    >
                                        <td className="px-5 py-4">
                                            <div>
                                                <p className="font-medium text-gray-800">
                                                    Trip #{expense.trip?._id?.slice(-6)}
                                                </p>

                                                <p className="text-xs text-gray-500">
                                                    Revenue:{" "}
                                                    {formatCurrency(
                                                        expense.trip?.revenue
                                                    )}
                                                </p>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div>
                                                <p className="font-medium text-gray-800">
                                                    {expense.driver?.name || "Unknown"}
                                                </p>

                                                <p className="text-xs text-gray-500">
                                                    {expense.driver?.licenseNumber || "-"}
                                                </p>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 text-gray-700">
                                            {expense.trip?.distance ?? 0} km
                                        </td>

                                        <td className="px-5 py-4 text-gray-700">
                                            {Number(expense.liters || 0).toFixed(2)} L
                                        </td>

                                        <td className="px-5 py-4 text-gray-700">
                                            {formatCurrency(expense.fuelCost)}
                                        </td>

                                        <td className="px-5 py-4 text-gray-700">
                                            {formatCurrency(expense.amount)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className="font-semibold text-gray-800">
                                                {formatCurrency(
                                                    expense.totalExpense
                                                )}
                                            </span>
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                                            {new Date(
                                                expense.createdAt
                                            ).toLocaleDateString("en-IN")}
                                        </td>
                                    </tr>
                                ))}

                            </tbody>

                        </table>
                    </div>
                )}
            </div>

            {/* ==========================================
                ADD EXPENSE MODAL
            ========================================== */}
            {showForm && canCreateExpense && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">

                    <div className="w-full max-w-lg rounded-lg bg-white shadow-xl">

                        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-800">
                                    Add Expense
                                </h2>

                                <p className="mt-1 text-xs text-gray-500">
                                    Add fuel and operational costs to a completed trip.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="text-xl text-gray-400 hover:text-gray-600"
                            >
                                ×
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-4 p-6"
                        >

                            {/* Trip */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Completed Trip
                                </label>

                                <select
                                    name="trip"
                                    value={formData.trip}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                                >
                                    <option value="">
                                        Select completed trip
                                    </option>

                                    {completedTrips.map((trip) => (
                                        <option
                                            key={trip._id}
                                            value={trip._id}
                                        >
                                            Trip #{trip._id.slice(-6)} —{" "}
                                            {trip.distance} km —{" "}
                                            ₹{trip.revenue}
                                        </option>
                                    ))}
                                </select>

                                {completedTrips.length === 0 && (
                                    <p className="mt-1 text-xs text-orange-600">
                                        No completed trips are available.
                                    </p>
                                )}
                            </div>

                            {/* Driver */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Driver
                                </label>

                                <select
                                    name="driver"
                                    value={formData.driver}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                                >
                                    <option value="">
                                        Select driver
                                    </option>

                                    {drivers.map((driver) => (
                                        <option
                                            key={driver._id}
                                            value={driver._id}
                                        >
                                            {driver.name} — {driver.licenseNumber}
                                        </option>
                                    ))}
                                </select>

                                <p className="mt-1 text-xs text-gray-400">
                                    Selecting a trip automatically selects its driver.
                                </p>
                            </div>

                            {/* Liters */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Fuel Used (Liters)
                                </label>

                                <input
                                    type="number"
                                    name="liters"
                                    value={formData.liters}
                                    onChange={handleChange}
                                    min="0"
                                    step="0.01"
                                    required
                                    placeholder="e.g. 85.5"
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                                />
                            </div>

                            {/* Fuel Cost */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Fuel Cost
                                </label>

                                <input
                                    type="number"
                                    name="fuelCost"
                                    value={formData.fuelCost}
                                    onChange={handleChange}
                                    min="0"
                                    step="0.01"
                                    required
                                    placeholder="e.g. 8500"
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                                />
                            </div>

                            {/* Other Amount */}
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Other Expense Amount
                                </label>

                                <input
                                    type="number"
                                    name="amount"
                                    value={formData.amount}
                                    onChange={handleChange}
                                    min="0"
                                    step="0.01"
                                    required
                                    placeholder="e.g. 1500"
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600"
                                />
                            </div>

                            {/* Total */}
                            <div className="rounded-md bg-gray-50 p-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium text-gray-600">
                                        Total Expense
                                    </span>

                                    <span className="text-lg font-bold text-gray-800">
                                        {formatCurrency(totalExpense)}
                                    </span>
                                </div>

                                <p className="mt-1 text-xs text-gray-400">
                                    Fuel cost + other expense amount
                                </p>
                            </div>

                            {/* Actions */}
                            <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">

                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={submitting || completedTrips.length === 0}
                                    className="rounded-md bg-green-700 px-4 py-2 text-sm font-medium text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {submitting
                                        ? "Saving..."
                                        : "Save Expense"}
                                </button>

                            </div>

                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Expenses;