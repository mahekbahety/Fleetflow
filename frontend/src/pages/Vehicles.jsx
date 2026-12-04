import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const statusStyles = {
    Available: "bg-green-100 text-green-800",
    "On Trip": "bg-blue-100 text-blue-800",
    "In Shop": "bg-yellow-100 text-yellow-800",
    "Out of Service": "bg-gray-200 text-gray-700"
};

const emptyForm = {
    name: "",
    plateNumber: "",
    maxCapacity: "",
    odometer: "",
    acquisitionCost: ""
};

function Vehicles() {
    const { isManager } = useAuth();

    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingVehicleId, setEditingVehicleId] = useState(null);

    const [form, setForm] = useState(emptyForm);
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const fetchVehicles = async () => {
        try {
            setError("");

            const response = await api.get("/vehicles");

            setVehicles(response.data.vehicles || []);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Could not load vehicles"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVehicles();
    }, []);

    const handleChange = (event) => {
        setForm({
            ...form,
            [event.target.name]: event.target.value
        });
    };

    const openCreateForm = () => {
        setEditingVehicleId(null);
        setForm(emptyForm);
        setFormError("");
        setShowForm(true);
    };

    const openEditForm = (vehicle) => {
        setEditingVehicleId(vehicle._id);

        setForm({
            name: vehicle.name,
            plateNumber: vehicle.plateNumber,
            maxCapacity: vehicle.maxCapacity,
            odometer: vehicle.odometer,
            acquisitionCost: vehicle.acquisitionCost
        });

        setFormError("");
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setEditingVehicleId(null);
        setForm(emptyForm);
        setFormError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setFormError("");
        setSubmitting(true);

        try {
            const vehicleData = {
                name: form.name,
                plateNumber: form.plateNumber,
                maxCapacity: Number(form.maxCapacity),
                odometer: Number(form.odometer) || 0,
                acquisitionCost: Number(form.acquisitionCost)
            };

            if (editingVehicleId) {
                await api.put(
                    `/vehicles/${editingVehicleId}`,
                    vehicleData
                );
            } else {
                await api.post("/vehicles", vehicleData);
            }

            closeForm();
            await fetchVehicles();
        } catch (error) {
            const data = error.response?.data;

            setFormError(
                data?.message ||
                data?.errors?.[0]?.msg ||
                "Could not save the vehicle"
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (vehicleId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this vehicle?"
        );

        if (!confirmed) {
            return;
        }

        try {
            await api.delete(`/vehicles/${vehicleId}`);

            await fetchVehicles();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Could not delete the vehicle"
            );
        }
    };

    const handleToggleServiceStatus = async (vehicle) => {
        const newStatus =
            vehicle.status === "Out of Service"
                ? "Available"
                : "Out of Service";

        try {
            await api.put(`/vehicles/${vehicle._id}`, {
                status: newStatus
            });

            await fetchVehicles();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Could not update vehicle status"
            );
        }
    };

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Vehicle Registry
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Manage your fleet vehicles
                    </p>
                </div>

                {isManager() && (
                    <button
                        onClick={openCreateForm}
                        className="rounded-md bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
                    >
                        + New Vehicle
                    </button>
                )}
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
                    Loading vehicles...
                </p>
            )}

            {/* Table */}
            {!loading && (
                <div className="mt-6 overflow-x-auto rounded-xl bg-white shadow">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-gray-200 text-gray-600">
                            <tr>
                                <th className="px-4 py-3 font-medium">
                                    No
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Plate
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Model
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Capacity
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Odometer
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Acquisition Cost
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Status
                                </th>

                                {isManager() && (
                                    <th className="px-4 py-3 font-medium">
                                        Actions
                                    </th>
                                )}
                            </tr>
                        </thead>

                        <tbody>
                            {vehicles.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={isManager() ? 8 : 7}
                                        className="px-4 py-8 text-center text-gray-500"
                                    >
                                        No vehicles yet.
                                    </td>
                                </tr>
                            ) : (
                                vehicles.map((vehicle, index) => (
                                    <tr
                                        key={vehicle._id}
                                        className="border-b border-gray-100 last:border-0"
                                    >
                                        <td className="px-4 py-3">
                                            {index + 1}
                                        </td>

                                        <td className="px-4 py-3 font-medium">
                                            {vehicle.plateNumber}
                                        </td>

                                        <td className="px-4 py-3">
                                            {vehicle.name}
                                        </td>

                                        <td className="px-4 py-3">
                                            {vehicle.maxCapacity} kg
                                        </td>

                                        <td className="px-4 py-3">
                                            {vehicle.odometer} km
                                        </td>

                                        <td className="px-4 py-3">
                                            ₹{vehicle.acquisitionCost}
                                        </td>

                                        <td className="px-4 py-3">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                                    statusStyles[
                                                        vehicle.status
                                                    ] ||
                                                    "bg-gray-100 text-gray-700"
                                                }`}
                                            >
                                                {vehicle.status}
                                            </span>
                                        </td>

                                        {isManager() && (
                                            <td className="px-4 py-3">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() =>
                                                            openEditForm(
                                                                vehicle
                                                            )
                                                        }
                                                        className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            handleToggleServiceStatus(
                                                                vehicle
                                                            )
                                                        }
                                                        disabled={
                                                            vehicle.status ===
                                                                "On Trip" ||
                                                            vehicle.status ===
                                                                "In Shop"
                                                        }
                                                        className="rounded-md border border-yellow-300 px-3 py-1.5 text-xs font-medium text-yellow-700 hover:bg-yellow-50 disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        {vehicle.status ===
                                                        "Out of Service"
                                                            ? "Set Available"
                                                            : "Out of Service"}
                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            handleDelete(
                                                                vehicle._id
                                                            )
                                                        }
                                                        disabled={
                                                            vehicle.status ===
                                                                "On Trip" ||
                                                            vehicle.status ===
                                                                "In Shop"
                                                        }
                                                        className="rounded-md border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Create/Edit Modal */}
            {showForm && (
                <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/40 px-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
                        <h2 className="text-lg font-bold text-gray-800">
                            {editingVehicleId
                                ? "Edit Vehicle"
                                : "New Vehicle"}
                        </h2>

                        <form
                            onSubmit={handleSubmit}
                            className="mt-4 space-y-4"
                        >
                            {formError && (
                                <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                                    {formError}
                                </p>
                            )}

                            <div>
                                <label
                                    htmlFor="name"
                                    className="mb-1 block text-sm font-medium text-gray-700"
                                >
                                    Name / Model
                                </label>

                                <input
                                    id="name"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="plateNumber"
                                    className="mb-1 block text-sm font-medium text-gray-700"
                                >
                                    Plate Number
                                </label>

                                <input
                                    id="plateNumber"
                                    name="plateNumber"
                                    value={form.plateNumber}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 uppercase outline-none focus:border-green-600"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="maxCapacity"
                                    className="mb-1 block text-sm font-medium text-gray-700"
                                >
                                    Maximum Capacity (kg)
                                </label>

                                <input
                                    id="maxCapacity"
                                    name="maxCapacity"
                                    type="number"
                                    min="0"
                                    value={form.maxCapacity}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="odometer"
                                    className="mb-1 block text-sm font-medium text-gray-700"
                                >
                                    Odometer (km)
                                </label>

                                <input
                                    id="odometer"
                                    name="odometer"
                                    type="number"
                                    min="0"
                                    value={form.odometer}
                                    onChange={handleChange}
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="acquisitionCost"
                                    className="mb-1 block text-sm font-medium text-gray-700"
                                >
                                    Acquisition Cost (₹)
                                </label>

                                <input
                                    id="acquisitionCost"
                                    name="acquisitionCost"
                                    type="number"
                                    min="0"
                                    value={form.acquisitionCost}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={closeForm}
                                    className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="rounded-md bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                                >
                                    {submitting
                                        ? "Saving..."
                                        : editingVehicleId
                                            ? "Update"
                                            : "Save"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Vehicles;