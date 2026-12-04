import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const statusStyles = {
    "In Progress": "bg-yellow-100 text-yellow-800",
    Completed: "bg-green-100 text-green-800"
};

const emptyForm = {
    vehicle: "",
    serviceType: "",
    description: "",
    serviceDate: "",
    cost: ""
};

const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
};

function Maintenance() {
    const { user } = useAuth();

    const canManageMaintenance = user?.role === "manager";

    const [maintenanceRecords, setMaintenanceRecords] = useState([]);
    const [vehicles, setVehicles] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(emptyForm);

    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const fetchMaintenance = async () => {
        const response = await api.get("/maintenance");

        setMaintenanceRecords(
            response.data.maintenanceRecords || []
        );
    };

    const fetchVehicles = async () => {
        const response = await api.get("/vehicles");

        setVehicles(response.data.vehicles || []);
    };

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            await Promise.all([
                fetchMaintenance(),
                fetchVehicles()
            ]);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Could not load maintenance data"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const availableVehicles = vehicles.filter(
        (vehicle) => vehicle.status === "Available"
    );

    const handleChange = (event) => {
        setForm({
            ...form,
            [event.target.name]: event.target.value
        });
    };

    const openCreateForm = () => {
        setForm({
            ...emptyForm,
            serviceDate: new Date()
                .toISOString()
                .substring(0, 10)
        });

        setFormError("");
        setShowForm(true);
    };

    const closeCreateForm = () => {
        setShowForm(false);
        setForm(emptyForm);
        setFormError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setFormError("");

        try {
            setSubmitting(true);

            await api.post("/maintenance", {
                vehicle: form.vehicle,
                serviceType: form.serviceType,
                description: form.description,
                serviceDate: form.serviceDate,
                cost: Number(form.cost)
            });

            closeCreateForm();

            await loadData();
        } catch (error) {
            const data = error.response?.data;

            setFormError(
                data?.message ||
                data?.errors?.[0]?.msg ||
                "Could not create maintenance record"
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleComplete = async (maintenanceId) => {
        try {
            setError("");

            await api.post(
                `/maintenance/${maintenanceId}/complete`
            );

            await loadData();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Could not complete maintenance"
            );
        }
    };

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Maintenance & Service
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Track vehicle servicing and maintenance costs
                    </p>
                </div>

                {canManageMaintenance && (
                    <button
                        onClick={openCreateForm}
                        disabled={availableVehicles.length === 0}
                        className="rounded-md bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        + Add Service
                    </button>
                )}
            </div>

            {/* Summary */}
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-xl bg-white p-4 shadow">
                    <p className="text-sm text-gray-500">
                        Total Records
                    </p>

                    <p className="mt-1 text-2xl font-bold text-gray-800">
                        {maintenanceRecords.length}
                    </p>
                </div>

                <div className="rounded-xl bg-white p-4 shadow">
                    <p className="text-sm text-gray-500">
                        Vehicles In Shop
                    </p>

                    <p className="mt-1 text-2xl font-bold text-gray-800">
                        {
                            vehicles.filter(
                                (vehicle) =>
                                    vehicle.status === "In Shop"
                            ).length
                        }
                    </p>
                </div>

                <div className="rounded-xl bg-white p-4 shadow">
                    <p className="text-sm text-gray-500">
                        Total Maintenance Cost
                    </p>

                    <p className="mt-1 text-2xl font-bold text-gray-800">
                        ₹
                        {maintenanceRecords
                            .reduce(
                                (total, record) =>
                                    total + Number(record.cost || 0),
                                0
                            )
                            .toLocaleString()}
                    </p>
                </div>
            </div>

            {/* Error */}
            {error && (
                <p className="mt-6 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                    {error}
                </p>
            )}

            {/* Loading */}
            {loading && (
                <p className="mt-6 text-gray-500">
                    Loading maintenance records...
                </p>
            )}

            {/* Table */}
            {!loading && (
                <div className="mt-6 overflow-x-auto rounded-xl bg-white shadow">
                    <table className="w-full min-w-[900px] text-left text-sm">
                        <thead className="border-b border-gray-200 text-gray-600">
                            <tr>
                                <th className="px-4 py-3 font-medium">
                                    No
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Vehicle
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Service
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Description
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Service Date
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Cost
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Status
                                </th>

                                {canManageMaintenance && (
                                    <th className="px-4 py-3 font-medium">
                                        Actions
                                    </th>
                                )}
                            </tr>
                        </thead>

                        <tbody>
                            {maintenanceRecords.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={
                                            canManageMaintenance
                                                ? 8
                                                : 7
                                        }
                                        className="px-4 py-8 text-center text-gray-500"
                                    >
                                        No maintenance records found.
                                    </td>
                                </tr>
                            ) : (
                                maintenanceRecords.map(
                                    (record, index) => (
                                        <tr
                                            key={record._id}
                                            className="border-b border-gray-100 last:border-0"
                                        >
                                            <td className="px-4 py-3">
                                                {index + 1}
                                            </td>

                                            <td className="px-4 py-3">
                                                <p className="font-medium text-gray-800">
                                                    {
                                                        record.vehicle
                                                            ?.name
                                                    }
                                                </p>

                                                <p className="text-xs text-gray-500">
                                                    {
                                                        record.vehicle
                                                            ?.plateNumber
                                                    }
                                                </p>
                                            </td>

                                            <td className="px-4 py-3 font-medium text-gray-700">
                                                {
                                                    record.serviceType
                                                }
                                            </td>

                                            <td className="max-w-xs px-4 py-3 text-gray-600">
                                                {record.description ||
                                                    "—"}
                                            </td>

                                            <td className="px-4 py-3">
                                                {formatDate(
                                                    record.serviceDate
                                                )}
                                            </td>

                                            <td className="px-4 py-3">
                                                ₹
                                                {Number(
                                                    record.cost
                                                ).toLocaleString()}
                                            </td>

                                            <td className="px-4 py-3">
                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                                        statusStyles[
                                                            record.status
                                                        ]
                                                    }`}
                                                >
                                                    {record.status}
                                                </span>
                                            </td>

                                            {canManageMaintenance && (
                                                <td className="px-4 py-3">
                                                    {record.status ===
                                                        "In Progress" && (
                                                        <button
                                                            onClick={() =>
                                                                handleComplete(
                                                                    record._id
                                                                )
                                                            }
                                                            className="rounded-md bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700"
                                                        >
                                                            Complete
                                                        </button>
                                                    )}

                                                    {record.status ===
                                                        "Completed" && (
                                                        <span className="text-xs text-gray-400">
                                                            Completed
                                                        </span>
                                                    )}
                                                </td>
                                            )}
                                        </tr>
                                    )
                                )
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Create Maintenance Modal */}
            {showForm && (
                <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 px-4">
                    <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-gray-800">
                                    Add Maintenance Service
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    The selected vehicle will be moved
                                    to In Shop
                                </p>
                            </div>

                            <button
                                onClick={closeCreateForm}
                                className="text-xl text-gray-400 hover:text-gray-700"
                            >
                                ×
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="mt-5 space-y-4"
                        >
                            {formError && (
                                <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                                    {formError}
                                </p>
                            )}

                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Vehicle
                                </label>

                                <select
                                    name="vehicle"
                                    value={form.vehicle}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 outline-none focus:border-green-600"
                                >
                                    <option value="">
                                        Select vehicle
                                    </option>

                                    {availableVehicles.map(
                                        (vehicle) => (
                                            <option
                                                key={vehicle._id}
                                                value={vehicle._id}
                                            >
                                                {vehicle.name} -{" "}
                                                {
                                                    vehicle.plateNumber
                                                }
                                            </option>
                                        )
                                    )}
                                </select>
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Service Type
                                </label>

                                <input
                                    name="serviceType"
                                    value={form.serviceType}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g. Oil Change"
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    rows="3"
                                    placeholder="Describe the maintenance work..."
                                    className="w-full resize-none rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700">
                                        Service Date
                                    </label>

                                    <input
                                        name="serviceDate"
                                        type="date"
                                        value={
                                            form.serviceDate
                                        }
                                        onChange={handleChange}
                                        required
                                        className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700">
                                        Cost (₹)
                                    </label>

                                    <input
                                        name="cost"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={form.cost}
                                        onChange={handleChange}
                                        required
                                        className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-3">
                                <button
                                    type="button"
                                    onClick={closeCreateForm}
                                    className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="rounded-md bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {submitting
                                        ? "Saving..."
                                        : "Create Service"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Maintenance;