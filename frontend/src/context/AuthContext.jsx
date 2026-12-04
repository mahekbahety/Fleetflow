import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext();

export const USER_ROLES = {
    MANAGER: "manager",
    DISPATCHER: "dispatcher",
    SAFETY_OFFICER: "safety_officer",
    FINANCIAL_ANALYST: "financial_analyst"
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check authentication when the application starts
    const checkAuth = async () => {
        try {
            const response = await api.get("/auth/profile");
            setUser(response.data.user);
        } catch (error) {
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkAuth();
    }, []);

    // Login
    const login = async (email, password) => {
        const response = await api.post("/auth/login", {
            email,
            password
        });

        setUser(response.data.user);

        return response.data;
    };

    // Register
    const register = async (userData) => {
        const response = await api.post("/auth/register", userData);

        setUser(response.data.user);

        return response.data;
    };

    // Logout
    const logout = async () => {
        try {
            await api.post("/auth/logout");
        } finally {
            setUser(null);
        }
    };

    // Check whether user has one of the supplied roles
    const hasRole = (roles) => {
        if (!user) {
            return false;
        }

        return roles.includes(user.role);
    };

    const isManager = () => {
        return user?.role === USER_ROLES.MANAGER;
    };

    const isDispatcher = () => {
        return user?.role === USER_ROLES.DISPATCHER;
    };

    const isSafetyOfficer = () => {
        return user?.role === USER_ROLES.SAFETY_OFFICER;
    };

    const isFinancialAnalyst = () => {
        return user?.role === USER_ROLES.FINANCIAL_ANALYST;
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout,
                hasRole,
                isManager,
                isDispatcher,
                isSafetyOfficer,
                isFinancialAnalyst
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};