import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import Login from "../pages/Login";
import Register from "../pages/Register";
import Dashboard from "../pages/Dashboard";
import Vehicles from "../pages/Vehicles";
import Drivers from "../pages/Drivers";
import Trips from "../pages/Trips";
import Maintenance from "../pages/Maintenance";
import Expenses from "../pages/Expenses";
import Analytics from "../pages/Analytics";
import UserManagement from "../pages/UserManagement";

import MainLayout from "../components/MainLayout";


// ==========================================
// PROTECTED ROUTE
// ==========================================
const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="p-8">
                Loading...
            </div>
        );
    }

    if (!user) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    return children;
};


// ==========================================
// PUBLIC ROUTE
// ==========================================
const PublicRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="p-8">
                Loading...
            </div>
        );
    }

    if (user) {
        return (
            <Navigate
                to="/dashboard"
                replace
            />
        );
    }

    return children;
};


// ==========================================
// APPLICATION ROUTES
// ==========================================
const AppRoutes = () => {
    return (
        <Routes>

            {/* ==========================================
                PUBLIC ROUTES
            ========================================== */}

            <Route
                path="/login"
                element={
                    <PublicRoute>
                        <Login />
                    </PublicRoute>
                }
            />

            <Route
                path="/register"
                element={
                    <PublicRoute>
                        <Register />
                    </PublicRoute>
                }
            />


            {/* ==========================================
                PROTECTED ROUTES
            ========================================== */}

            <Route
                element={
                    <ProtectedRoute>
                        <MainLayout />
                    </ProtectedRoute>
                }
            >

                <Route
                    path="/dashboard"
                    element={<Dashboard />}
                />

                <Route
                    path="/vehicles"
                    element={<Vehicles />}
                />

                <Route
                    path="/drivers"
                    element={<Drivers />}
                />

                <Route
                    path="/trips"
                    element={<Trips />}
                />

                <Route
                    path="/maintenance"
                    element={<Maintenance />}
                />

                <Route
                    path="/expenses"
                    element={<Expenses />}
                />

                <Route
                    path="/analytics"
                    element={<Analytics />}
                />

                {/* ==========================================
                    MANAGER USER MANAGEMENT
                ========================================== */}

                <Route
                    path="/users"
                    element={<UserManagement />}
                />

            </Route>


            {/* ==========================================
                FALLBACK
            ========================================== */}

            <Route
                path="*"
                element={
                    <Navigate
                        to="/dashboard"
                        replace
                    />
                }
            />

        </Routes>
    );
};

export default AppRoutes;