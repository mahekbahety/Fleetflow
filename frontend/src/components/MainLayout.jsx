import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function MainLayout() {
    const { user, logout, isManager } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    const isActive = (path) => {
        return location.pathname === path;
    };

    const linkClasses = (path) => {
        return `block rounded-md px-4 py-2 text-sm font-medium transition ${
            isActive(path)
                ? "bg-green-600 text-white"
                : "text-gray-700 hover:bg-gray-100"
        }`;
    };

    const isManagerOrDispatcher =
        user?.role === "manager" ||
        user?.role === "dispatcher";

    const isManagerOrSafetyOfficer =
        user?.role === "manager" ||
        user?.role === "safety_officer";

    const isManagerOrFinancialAnalyst =
        user?.role === "manager" ||
        user?.role === "financial_analyst";

    return (
        <div className="flex min-h-screen bg-gray-100">

            {/* Sidebar */}
            <aside className="fixed left-0 top-0 flex h-screen w-64 flex-col bg-white shadow-md">

                {/* Logo */}
                <div className="flex h-16 items-center border-b border-gray-200 px-6">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-600 font-bold text-white">
                        F
                    </div>

                    <div className="ml-3">
                        <h1 className="font-bold text-gray-800">
                            FleetFlow
                        </h1>

                        <p className="text-xs text-gray-500">
                            Fleet Management
                        </p>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-1 overflow-y-auto p-4">

                    <Link
                        to="/dashboard"
                        className={linkClasses("/dashboard")}
                    >
                        Dashboard
                    </Link>

                    {/* Manager + Dispatcher + Safety Officer */}
                    <Link
                        to="/vehicles"
                        className={linkClasses("/vehicles")}
                    >
                        Vehicle Registry
                    </Link>

                    {/* Manager + Safety Officer */}
                    {isManagerOrSafetyOfficer && (
                        <Link
                            to="/drivers"
                            className={linkClasses("/drivers")}
                        >
                            Driver Performance
                        </Link>
                    )}

                    {/* Manager + Dispatcher */}
                    {isManagerOrDispatcher && (
                        <Link
                            to="/trips"
                            className={linkClasses("/trips")}
                        >
                            Trip Dispatcher
                        </Link>
                    )}

                    {/* Manager + Safety Officer */}
                    {isManagerOrSafetyOfficer && (
                        <Link
                            to="/maintenance"
                            className={linkClasses("/maintenance")}
                        >
                            Maintenance
                        </Link>
                    )}

                    {/* Manager + Financial Analyst */}
                    {isManagerOrFinancialAnalyst && (
                        <Link
                            to="/expenses"
                            className={linkClasses("/expenses")}
                        >
                            Trips & Expenses
                        </Link>
                    )}

                    {/* Manager + Financial Analyst */}
                    {isManagerOrFinancialAnalyst && (
                        <Link
                            to="/analytics"
                            className={linkClasses("/analytics")}
                        >
                            Analytics
                        </Link>
                    )}

                    {/* Manager only */}
                    {isManager() && (
                        <Link
                            to="/users"
                            className={linkClasses("/users")}
                        >
                            User Management
                        </Link>
                    )}

                </nav>

                {/* User information */}
                <div className="border-t border-gray-200 p-4">

                    <div className="mb-3">

                        <p className="truncate text-sm font-semibold text-gray-800">
                            {user?.name}
                        </p>

                        <p className="truncate text-xs text-gray-500">
                            {user?.email}
                        </p>

                        <span className="mt-1 inline-block rounded-full bg-green-100 px-2 py-1 text-xs font-medium capitalize text-green-700">
                            {user?.role?.replace("_", " ")}
                        </span>

                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
                    >
                        Logout
                    </button>

                </div>

            </aside>

            {/* Main content */}
            <div className="ml-64 flex min-h-screen flex-1 flex-col">

                {/* Header */}
                <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6 shadow-sm">

                    <div>
                        <h2 className="text-lg font-semibold text-gray-800">
                            FleetFlow
                        </h2>

                        <p className="text-xs text-gray-500">
                            Fleet & Logistics Management System
                        </p>
                    </div>

                    <div className="flex items-center gap-3">

                        <div className="text-right">

                            <p className="text-sm font-medium text-gray-800">
                                {user?.name}
                            </p>

                            <p className="text-xs capitalize text-gray-500">
                                {user?.role?.replace("_", " ")}
                            </p>

                        </div>

                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-600 font-semibold text-white">
                            {user?.name?.charAt(0)?.toUpperCase()}
                        </div>

                    </div>

                </header>

                {/* Page content */}
                <main className="flex-1 p-6">
                    <Outlet />
                </main>

            </div>

        </div>
    );
}

export default MainLayout;