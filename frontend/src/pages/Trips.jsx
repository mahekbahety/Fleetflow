import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const statusStyles = {
    Draft: "bg-yellow-100 text-yellow-800",
    Dispatched: "bg-blue-100 text-blue-800",
    Completed: "bg-green-100 text-green-800",
    Cancelled: "bg-red-100 text-red-800"
};

const emptyForm = {
    vehicle: "",
    driver: "",
    cargoWeight: "",
    pickupLocation: "",
    deliveryLocation: "",
    distance: "",
    revenue: ""
};

const isLicenseExpired = (licenseExpiryDate) => {
    return new Date(licenseExpiryDate) <= new Date();
};

function Trips() {
    const { user } = useAuth();

    const isDispatcher = user?.role === "dispatcher";

    const [trips, setTrips] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [drivers, setDrivers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState(emptyForm);

    const [formError, setFormError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const fetchTrips = async () => {
        const response = await api.get("/trips");

        setTrips(response.data.trips || []);
    };

    const fetchVehicles = async () => {
        const response = await api.get("/vehicles");

        setVehicles(response.data.vehicles || []);
    };

    const fetchDrivers = async () => {
        const response = await api.get("/drivers");

        setDrivers(response.data.drivers || []);
    };

    const loadData = async () => {
        try {
            setLoading(true);
            setError("");

            await Promise.all([
                fetchTrips(),
                fetchVehicles(),
                fetchDrivers()
            ]);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Could not load trip dispatcher data"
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

    const availableDrivers = drivers.filter(
        (driver) =>
            driver.status === "Off Duty" &&
            !isLicenseExpired(driver.licenseExpiryDate)
    );

    const selectedVehicle = vehicles.find(
        (vehicle) => vehicle._id === form.vehicle
    );

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previousForm) => ({
            ...previousForm,
            [name]: value
        }));

        if (name === "vehicle") {
            const selectedVehicleData = vehicles.find(
                (vehicle) => vehicle._id === value
            );

            if (
                selectedVehicleData &&
                Number(form.cargoWeight) >
                    selectedVehicleData.maxCapacity
            ) {
                setFormError(
                    `Cargo weight exceeds ${selectedVehicleData.maxCapacity} kg capacity`
                );
            } else {
                setFormError("");
            }
        }

        if (name === "cargoWeight") {
            const cargoWeight = Number(value);

            if (
                selectedVehicle &&
                cargoWeight > selectedVehicle.maxCapacity
            ) {
                setFormError(
                    `Cargo weight exceeds ${selectedVehicle.maxCapacity} kg capacity`
                );
            } else {
                setFormError("");
            }
        }
    };

    const openCreateForm = () => {
        setForm(emptyForm);
        setFormError("");
        setShowForm(true);
    };

    const closeCreateForm = () => {
        setShowForm(false);
        setForm(emptyForm);
        setFormError("");
    };

    const handleCreateTrip = async (event) => {
        event.preventDefault();

        setFormError("");

        if (!form.vehicle) {
            setFormError("Please select a vehicle");
            return;
        }

        if (!form.driver) {
            setFormError("Please select a driver");
            return;
        }

        if (
            selectedVehicle &&
            Number(form.cargoWeight) >
                selectedVehicle.maxCapacity
        ) {
            setFormError(
                `Cargo weight cannot exceed ${selectedVehicle.maxCapacity} kg`
            );
            return;
        }

        try {
            setSubmitting(true);

            await api.post("/trips", {
                vehicle: form.vehicle,
                driver: form.driver,
                cargoWeight: Number(form.cargoWeight),
                pickupLocation: form.pickupLocation,
                deliveryLocation: form.deliveryLocation,
                distance: Number(form.distance),
                revenue: Number(form.revenue)
            });

            closeCreateForm();

            await loadData();
        } catch (error) {
            const data = error.response?.data;

            setFormError(
                data?.message ||
                data?.errors?.[0]?.msg ||
                "Could not create trip"
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleDispatch = async (tripId) => {
        try {
            setError("");

            await api.post(`/trips/${tripId}/dispatch`);

            await loadData();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Could not dispatch trip"
            );
        }
    };

    const handleComplete = async (tripId) => {
        try {
            setError("");

            await api.post(`/trips/${tripId}/complete`);

            await loadData();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Could not complete trip"
            );
        }
    };

    const handleCancel = async (tripId) => {
        const confirmed = window.confirm(
            "Are you sure you want to cancel this draft trip?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setError("");

            await api.post(`/trips/${tripId}/cancel`);

            await loadData();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Could not cancel trip"
            );
        }
    };

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Trip Dispatcher
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Create, dispatch and manage fleet trips
                    </p>
                </div>

                {isDispatcher && (
                    <button
                        onClick={openCreateForm}
                        disabled={
                            availableVehicles.length === 0 ||
                            availableDrivers.length === 0
                        }
                        className="rounded-md bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        + Create Trip
                    </button>
                )}
            </div>

            {/* Availability summary */}
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-xl bg-white p-4 shadow">
                    <p className="text-sm text-gray-500">
                        Available Vehicles
                    </p>

                    <p className="mt-1 text-2xl font-bold text-gray-800">
                        {availableVehicles.length}
                    </p>
                </div>

                <div className="rounded-xl bg-white p-4 shadow">
                    <p className="text-sm text-gray-500">
                        Available Drivers
                    </p>

                    <p className="mt-1 text-2xl font-bold text-gray-800">
                        {availableDrivers.length}
                    </p>
                </div>

                <div className="rounded-xl bg-white p-4 shadow">
                    <p className="text-sm text-gray-500">
                        Active Trips
                    </p>

                    <p className="mt-1 text-2xl font-bold text-gray-800">
                        {
                            trips.filter(
                                (trip) =>
                                    trip.status === "Dispatched"
                            ).length
                        }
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
                    Loading trips...
                </p>
            )}

            {/* Trip table */}
            {!loading && (
                <div className="mt-6 overflow-x-auto rounded-xl bg-white shadow">
                    <table className="w-full min-w-[1100px] text-left text-sm">
                        <thead className="border-b border-gray-200 text-gray-600">
                            <tr>
                                <th className="px-4 py-3 font-medium">
                                    No
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Vehicle
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Driver
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Route
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Cargo
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Distance
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Revenue
                                </th>

                                <th className="px-4 py-3 font-medium">
                                    Status
                                </th>

                                {isDispatcher && (
                                    <th className="px-4 py-3 font-medium">
                                        Actions
                                    </th>
                                )}
                            </tr>
                        </thead>

                        <tbody>
                            {trips.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={
                                            isDispatcher ? 9 : 8
                                        }
                                        className="px-4 py-8 text-center text-gray-500"
                                    >
                                        No trips found.
                                    </td>
                                </tr>
                            ) : (
                                trips.map((trip, index) => (
                                    <tr
                                        key={trip._id}
                                        className="border-b border-gray-100 last:border-0"
                                    >
                                        <td className="px-4 py-3">
                                            {index + 1}
                                        </td>

                                        <td className="px-4 py-3">
                                            <p className="font-medium text-gray-800">
                                                {
                                                    trip.vehicle?.name
                                                }
                                            </p>

                                            <p className="text-xs text-gray-500">
                                                {
                                                    trip.vehicle
                                                        ?.plateNumber
                                                }
                                            </p>
                                        </td>

                                        <td className="px-4 py-3">
                                            <p className="font-medium text-gray-800">
                                                {
                                                    trip.driver?.name
                                                }
                                            </p>

                                            <p className="text-xs text-gray-500">
                                                {
                                                    trip.driver
                                                        ?.licenseNumber
                                                }
                                            </p>
                                        </td>

                                        <td className="px-4 py-3">
                                            <p className="font-medium text-gray-700">
                                                {
                                                    trip.pickupLocation
                                                }
                                            </p>

                                            <p className="text-xs text-gray-500">
                                                ↓{" "}
                                                {
                                                    trip.deliveryLocation
                                                }
                                            </p>
                                        </td>

                                        <td className="px-4 py-3">
                                            {trip.cargoWeight} kg
                                        </td>

                                        <td className="px-4 py-3">
                                            {trip.distance} km
                                        </td>

                                        <td className="px-4 py-3">
                                            ₹
                                            {Number(
                                                trip.revenue
                                            ).toLocaleString()}
                                        </td>

                                        <td className="px-4 py-3">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                                    statusStyles[
                                                        trip.status
                                                    ]
                                                }`}
                                            >
                                                {trip.status}
                                            </span>
                                        </td>

                                        {isDispatcher && (
                                            <td className="px-4 py-3">
                                                <div className="flex gap-2">
                                                    {trip.status ===
                                                        "Draft" && (
                                                        <>
                                                            <button
                                                                onClick={() =>
                                                                    handleDispatch(
                                                                        trip._id
                                                                    )
                                                                }
                                                                className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
                                                            >
                                                                Dispatch
                                                            </button>

                                                            <button
                                                                onClick={() =>
                                                                    handleCancel(
                                                                        trip._id
                                                                    )
                                                                }
                                                                className="rounded-md border border-red-300 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                                                            >
                                                                Cancel
                                                            </button>
                                                        </>
                                                    )}

                                                    {trip.status ===
                                                        "Dispatched" && (
                                                        <button
                                                            onClick={() =>
                                                                handleComplete(
                                                                    trip._id
                                                                )
                                                            }
                                                            className="rounded-md bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700"
                                                        >
                                                            Complete
                                                        </button>
                                                    )}

                                                    {trip.status ===
                                                        "Completed" && (
                                                        <span className="text-xs text-gray-400">
                                                            Completed
                                                        </span>
                                                    )}

                                                    {trip.status ===
                                                        "Cancelled" && (
                                                        <span className="text-xs text-gray-400">
                                                            Cancelled
                                                        </span>
                                                    )}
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

            {/* Create Trip Modal */}
            {showForm && (
                <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/40 px-4">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-gray-800">
                                    Create Trip
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Create a new trip draft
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
                            onSubmit={handleCreateTrip}
                            className="mt-5 space-y-4"
                        >
                            {formError && (
                                <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                                    {formError}
                                </p>
                            )}

                            {/* Vehicle + Driver */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
                                                    key={
                                                        vehicle._id
                                                    }
                                                    value={
                                                        vehicle._id
                                                    }
                                                >
                                                    {vehicle.name} -{" "}
                                                    {
                                                        vehicle.plateNumber
                                                    }{" "}
                                                    (
                                                    {
                                                        vehicle.maxCapacity
                                                    }{" "}
                                                    kg)
                                                </option>
                                            )
                                        )}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700">
                                        Driver
                                    </label>

                                    <select
                                        name="driver"
                                        value={form.driver}
                                        onChange={handleChange}
                                        required
                                        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 outline-none focus:border-green-600"
                                    >
                                        <option value="">
                                            Select driver
                                        </option>

                                        {availableDrivers.map(
                                            (driver) => (
                                                <option
                                                    key={
                                                        driver._id
                                                    }
                                                    value={
                                                        driver._id
                                                    }
                                                >
                                                    {driver.name} -{" "}
                                                    {
                                                        driver.licenseNumber
                                                    }
                                                </option>
                                            )
                                        )}
                                    </select>
                                </div>
                            </div>

                            {/* Cargo + Distance + Revenue */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700">
                                        Cargo Weight (kg)
                                    </label>

                                    <input
                                        name="cargoWeight"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={
                                            form.cargoWeight
                                        }
                                        onChange={handleChange}
                                        required
                                        className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                                    />

                                    {selectedVehicle && (
                                        <p className="mt-1 text-xs text-gray-500">
                                            Max:{" "}
                                            {
                                                selectedVehicle.maxCapacity
                                            }{" "}
                                            kg
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700">
                                        Distance (km)
                                    </label>

                                    <input
                                        name="distance"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={form.distance}
                                        onChange={handleChange}
                                        required
                                        className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700">
                                        Revenue (₹)
                                    </label>

                                    <input
                                        name="revenue"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={form.revenue}
                                        onChange={handleChange}
                                        required
                                        className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                                    />
                                </div>
                            </div>

                            {/* Locations */}
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700">
                                        Pickup Location
                                    </label>

                                    <input
                                        name="pickupLocation"
                                        value={
                                            form.pickupLocation
                                        }
                                        onChange={handleChange}
                                        required
                                        placeholder="e.g. Ahmedabad Warehouse"
                                        className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700">
                                        Delivery Location
                                    </label>

                                    <input
                                        name="deliveryLocation"
                                        value={
                                            form.deliveryLocation
                                        }
                                        onChange={handleChange}
                                        required
                                        placeholder="e.g. Surat Distribution Center"
                                        className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-green-600"
                                    />
                                </div>
                            </div>

                            {/* Buttons */}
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
                                        ? "Creating..."
                                        : "Create Draft"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Trips;