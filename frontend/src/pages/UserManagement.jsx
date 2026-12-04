import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const roleLabels = {
    dispatcher: "Dispatcher",
    safety_officer: "Safety Officer",
    financial_analyst: "Financial Analyst",
    manager: "Manager"
};

function UserManagement() {
    const { isManager } = useAuth();

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("dispatcher");

    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/users");

            setUsers(response.data.users || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load users"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isManager()) {
            fetchUsers();
        }
    }, []);

    const handleCreateUser = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");
        setSubmitting(true);

        try {
            await api.post("/users", {
                name,
                email,
                password,
                role
            });

            setName("");
            setEmail("");
            setPassword("");
            setRole("dispatcher");

            setSuccess("User created successfully.");

            await fetchUsers();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.errors?.[0]?.msg ||
                "Unable to create user"
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleRoleChange = async (userId, newRole) => {
        try {
            setError("");
            setSuccess("");

            await api.patch(`/users/${userId}/role`, {
                role: newRole
            });

            setSuccess("User role updated successfully.");

            await fetchUsers();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update user role"
            );
        }
    };

    const handleStatusChange = async (userId, currentStatus) => {
        try {
            setError("");
            setSuccess("");

            await api.patch(`/users/${userId}/status`, {
                isActive: !currentStatus
            });

            setSuccess(
                currentStatus
                    ? "User deactivated successfully."
                    : "User activated successfully."
            );

            await fetchUsers();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update user status"
            );
        }
    };

    if (!isManager()) {
        return (
            <div className="rounded-lg bg-red-50 p-6 text-red-700">
                You are not authorized to access User Management.
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">
                    User Management
                </h1>

                <p className="mt-1 text-sm text-gray-500">
                    Create and manage FleetFlow user accounts.
                </p>
            </div>

            {error && (
                <div className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {success && (
                <div className="rounded-md bg-green-50 px-4 py-3 text-sm text-green-700">
                    {success}
                </div>
            )}

            <div className="rounded-xl bg-white p-6 shadow">
                <h2 className="text-lg font-semibold text-gray-800">
                    Create User
                </h2>

                <form
                    onSubmit={handleCreateUser}
                    className="mt-5 grid gap-4 md:grid-cols-2"
                >
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Full name
                        </label>

                        <input
                            type="text"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            required
                            className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Email
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                            className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Temporary password
                        </label>

                        <input
                            type="password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            minLength={6}
                            required
                            className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                            Role
                        </label>

                        <select
                            value={role}
                            onChange={(event) => setRole(event.target.value)}
                            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
                        >
                            <option value="dispatcher">
                                Dispatcher
                            </option>

                            <option value="safety_officer">
                                Safety Officer
                            </option>

                            <option value="financial_analyst">
                                Financial Analyst
                            </option>
                        </select>
                    </div>

                    <div className="md:col-span-2">
                        <button
                            type="submit"
                            disabled={submitting}
                            className="rounded-md bg-green-600 px-5 py-2 font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                        >
                            {submitting
                                ? "Creating..."
                                : "Create User"}
                        </button>
                    </div>
                </form>
            </div>

            <div className="rounded-xl bg-white shadow">
                <div className="border-b border-gray-200 px-6 py-4">
                    <h2 className="text-lg font-semibold text-gray-800">
                        Users
                    </h2>
                </div>

                {loading ? (
                    <div className="p-6 text-gray-500">
                        Loading users...
                    </div>
                ) : users.length === 0 ? (
                    <div className="p-6 text-gray-500">
                        No users found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left font-semibold text-gray-600">
                                        Name
                                    </th>

                                    <th className="px-6 py-3 text-left font-semibold text-gray-600">
                                        Email
                                    </th>

                                    <th className="px-6 py-3 text-left font-semibold text-gray-600">
                                        Role
                                    </th>

                                    <th className="px-6 py-3 text-left font-semibold text-gray-600">
                                        Status
                                    </th>

                                    <th className="px-6 py-3 text-left font-semibold text-gray-600">
                                        Actions
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-200">
                                {users.map((user) => (
                                    <tr key={user._id}>
                                        <td className="px-6 py-4 font-medium text-gray-800">
                                            {user.name}
                                        </td>

                                        <td className="px-6 py-4 text-gray-600">
                                            {user.email}
                                        </td>

                                        <td className="px-6 py-4">
                                            {user.role === "manager" ? (
                                                <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">
                                                    Manager
                                                </span>
                                            ) : (
                                                <select
                                                    value={user.role}
                                                    onChange={(event) =>
                                                        handleRoleChange(
                                                            user._id,
                                                            event.target.value
                                                        )
                                                    }
                                                    className="rounded-md border border-gray-300 bg-white px-2 py-1 text-sm"
                                                >
                                                    <option value="dispatcher">
                                                        Dispatcher
                                                    </option>

                                                    <option value="safety_officer">
                                                        Safety Officer
                                                    </option>

                                                    <option value="financial_analyst">
                                                        Financial Analyst
                                                    </option>
                                                </select>
                                            )}
                                        </td>

                                        <td className="px-6 py-4">
                                            {user.isActive ? (
                                                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                                                    Active
                                                </span>
                                            ) : (
                                                <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                                                    Inactive
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-6 py-4">
                                            {user.role === "manager" ? (
                                                <span className="text-xs text-gray-500">
                                                    Protected
                                                </span>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleStatusChange(
                                                            user._id,
                                                            user.isActive
                                                        )
                                                    }
                                                    className={
                                                        user.isActive
                                                            ? "rounded-md bg-red-100 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-200"
                                                            : "rounded-md bg-green-100 px-3 py-1 text-xs font-semibold text-green-700 hover:bg-green-200"
                                                    }
                                                >
                                                    {user.isActive
                                                        ? "Deactivate"
                                                        : "Activate"}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default UserManagement;