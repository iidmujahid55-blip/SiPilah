import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import PrivateRoute from '../components/PrivateRoute';
import MainLayout from '../layouts/MainLayout';

// Pages
import Onboarding from '../pages/Onboarding';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Home from '../pages/Home';
import Scan from '../pages/Scan';
import Rewards from '../pages/Rewards';
import Profile from '../pages/Profile';
import History from '../pages/History';
import Schedule from '../pages/Schedule';
import Facilities from '../pages/Facilities';
import Education from '../pages/Education';
import Settings from '../pages/Settings';

const AppRouter = () => {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    {/* Public Routes */}
                    <Route path="/onboarding" element={<Onboarding />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Protected Main App Layout Routes */}
                    <Route element={<PrivateRoute><MainLayout /></PrivateRoute>}>
                        <Route path="/" element={<Navigate to="/home" replace />} />
                        <Route path="/home" element={<Home />} />
                        <Route path="/scan" element={<Scan />} />
                        <Route path="/rewards" element={<Rewards />} />
                        <Route path="/profile" element={<Profile />} />

                        {/* Extended Feature Sub-Pages */}
                        <Route path="/history" element={<History />} />
                        <Route path="/schedule" element={<Schedule />} />
                        <Route path="/facilities" element={<Facilities />} />
                        <Route path="/education" element={<Education />} />
                        <Route path="/settings" element={<Settings />} />
                    </Route>

                    {/* Redirect all unmatched routes */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
};

export default AppRouter;
