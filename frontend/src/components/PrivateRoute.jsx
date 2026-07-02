import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const PrivateRoute = ({ children }) => {
    const { token, loading } = useContext(AuthContext);

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-gray-50">
                <div className="flex flex-col items-center space-y-4">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                    <p className="text-gray-500 font-medium">Memuat data...</p>
                </div>
            </div>
        );
    }

    if (!token) {
        // Redirect to onboarding/splash if not logged in
        return <Navigate to="/onboarding" replace />;
    }

    return children;
};

export default PrivateRoute;
