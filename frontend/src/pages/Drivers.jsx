import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const statusStyles = {
    "Off Duty": "bg-green-100 text-green-800",
    "On Trip": "bg-blue-100 text-blue-800",
    Suspended: "bg-red-100 text-red-800"
};

const emptyForm = {
    name: "",
    licenseNumber: "",
    licenseExpiryDate: "",
    safetyScore: 100
};

const getSafetyStatus = (safetyScore) => {
    if (safetyScore >= 80) {
        return {
            label: "Good",
            className: "bg-green-100 text-green-800"
        };
    }

    if (safetyScore >= 60) {
        return {
            label: "Warning",
            className: "bg-yellow-100 text-yellow-800"
        };
    }

    return {
        label: "Critical",
        className: "bg-red-100 text-red-800"
    };
};

const getCompletionRate = (driver) => {
    if (!driver.totalTrips) {
        return 0;
    }

    return Math.round(
        (driver.completedTrips / driver.totalTrips) * 100
    );
};

const isLicenseExpired = (licenseExpiryDate) => {
    return new Date(licenseExpiryDate) < new Date();
};

const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
};

function Drivers() {
    const { user } = useAuth();

    const canManageDrivers =
        user?.role === "manager" ||
        user?.role === "safety_officer";

    const [drivers, setDrivers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingDriverId, setEditingDriverId] = useState(null);

    const [form, setForm] = useState(emptyForm);
    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const fetchDrivers = async () => {
        try {
            setError("");

            const response = await api.get("/drivers");

            setDrivers(response.data.drivers || []);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Could not load drivers"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDrivers();
    }, []);

    const handleChange = (event) => {
        setForm({
            ...form,
            [event.target.name]: event.target.value
        });
    };

    const openCreateForm = () => {
        setEditingDriverId(null);
        setForm(emptyForm);
        setFormError("");
        setShowForm(true);
    };

    const openEditForm = (driver) => {
        setEditingDriverId(driver._id);

        setForm({
            name: driver.name,
            licenseNumber: driver.licenseNumber,
            licenseExpiryDate: driver.licenseExpiryDate
                ? driver.licenseExpiryDate.substring(0, 10)
                : "",
            safetyScore: driver.safetyScore
        });

        setFormError("");
        setShowForm(true);
    };

    const closeForm = () => { 
        setShowForm(false);
        setEditingDriverId(null);
        setForm(emptyForm);
        setFormError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setFormError("");
        setSubmitting(true);

        try {
            const driverData = {
                name: form.name,
                licenseNumber: form.licenseNumber,
                licenseExpiryDate: form.licenseExpiryDate,
                safetyScore: Number(form.safetyScore)
            };

            if (editingDriverId) {
                await api.put(
                    `/drivers/${editingDriverId}`,
                    driverData
                );
            } else {
                await api.post("/drivers", driverData);
            }

            closeForm();
            await fetchDrivers();
        } catch (error) {
            const data = error.response?.data;

            setFormError(
                data?.message ||
                data?.errors?.[0]?.msg ||
                "Could not save the driver"
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (driverId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this driver?"
        );

        if (!confirmed) {
            return;
        }

        try {
            await api.delete(`/drivers/${driverId}`);

            await fetchDrivers();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Could not delete the driver"
            );
        }
    };

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Driver Performance & Safety
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Monitor driver availability, licenses and safety
                    </p>
                </div>

                {canManageDrivers && (
                    <button
                        onClick={openCreateForm}
                        className="rounded-md bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
                    >
                        + New Driver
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
                    Loading drivers...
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
                                    Driver
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    License
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    License Expiry
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Status
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Safety
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Completion
                                </th>

                                {canManageDrivers && (
                                    <th className="px-4 py-3 font-medium">
                                        Actions
                                    </th>
                                )}
                            </tr>
                        </thead>

                        <tbody>
                            {drivers.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={
                                            canManageDrivers ? 8 : 7
                                        }
                                        className="px-4 py-8 text-center text-gray-500"
                                    >
                                        No drivers yet.
                                    </td>
                                </tr>
                            ) : (
                                drivers.map((driver, index) => {
                                    const licenseExpired =
                                        isLicenseExpired(
                                            driver.licenseExpiryDate
                                        );

                                    const safetyStatus =
                                        getSafetyStatus(
                                            driver.safetyScore
                                        );

                                    const completionRate =
                                        getCompletionRate(driver);

                                    return (
                                        <tr
                                            key={driver._id}
                                            className="border-b border-gray-100 last:border-0"
                                        >
                                            <td className="px-4 py-3">
                                                {index + 1}
                                            </td>

                                            <td className="px-4 py-3 font-medium">
                                                {driver.name}
                                            </td>

                                            <td className="px-4 py-3">
                                                {driver.licenseNumber}
                                            </td>

                                            <td className="px-4 py-3">
                                                <div>
                                                    <p
                                                        className={
                                                            licenseExpired
                                                                ? "font-medium text-red-600"
                                                                : "text-gray-700"
                                                        }
                                                    >
                                                        {formatDate(
                                                            driver.licenseExpiryDate
                                                        )}
                                                    </p>

                                                    {licenseExpired && (
                                                        <span className="text-xs text-red-600">
                                                            Expired
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            <td className="px-4 py-3">
                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                                        statusStyles[
                                                            driver.status
                                                        ] ||
                                                        "bg-gray-100 text-gray-700"
                                                    }`}
                                                >
                                                    {driver.status}
                                                </span>
                                            </td>

                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium">
                                                        {
                                                            driver.safetyScore
                                                        }
                                                    </span>

                                                    <span
                                                        className={`rounded-full px-2 py-1 text-xs font-medium ${safetyStatus.className}`}
                                                    >
                                                        {
                                                            safetyStatus.label
                                                        }
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-4 py-3">
                                                <div>
                                                    <span className="font-medium">
                                                        {
                                                            completionRate
                                                        }
                                                        %
                                                    </span>

                                                    <p className="text-xs text-gray-500">
                                                        {
                                                            driver.completedTrips
                                                        }{" "}
                                                        /{" "}
                                                        {
                                                            driver.totalTrips
                                                        }{" "}
                                                        trips
                                                    </p>
                                                </div>
                                            </td>

                                            {canManageDrivers && (
                                                <td className="px-4 py-3">
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() =>
                                                                openEditForm(
                                                                    driver
                                                                )
                                                            }
                                                            className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            onClick={() =>
                                                                handleDelete(
                                                                    driver._id
                                                                )
                                                            }
                                                            disabled={
                                                                driver.status ===
                                                                "On Trip"
                                                            }
                                                            className="rounded-md border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Create / Edit Modal */}
            {showForm && (
                <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/40 px-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
                        <h2 className="text-lg font-bold text-gray-800">
                            {editingDriverId
                                ? "Edit Driver"
                                : "New Driver"}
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
                                    Driver Name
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
                                    htmlFor="licenseNumber"
                                    className="mb-1 block text-sm font-medium text-gray-700"
                                >
                                    License Number
                                </label>

                                <input
                                    id="licenseNumber"
                                    name="licenseNumber"
                                    value={form.licenseNumber}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 uppercase outline-none focus:border-green-600"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="licenseExpiryDate"
                                    className="mb-1 block text-sm font-medium text-gray-700"
                                >
                                    License Expiry Date
                                </label>

                                <input
                                    id="licenseExpiryDate"
                                    name="licenseExpiryDate"
                                    type="date"
                                    value={form.licenseExpiryDate}
                                    onChange={handleChange}
                                    required
                                    className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="safetyScore"
                                    className="mb-1 block text-sm font-medium text-gray-700"
                                >
                                    Safety Score
                                </label>

                                <input
                                    id="safetyScore"
                                    name="safetyScore"
                                    type="number"
                                    min="0"
                                    max="100"
                                    value={form.safetyScore}
                                    onChange={handleChange}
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
                                        : editingDriverId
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

export default Drivers;