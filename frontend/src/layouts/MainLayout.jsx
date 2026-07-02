import React from 'react';
import { Outlet } from 'react-router-dom';
import AppNavigation from '../components/AppNavigation';

const MainLayout = () => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50/50 via-emerald-50/30 to-blue-50/40">
            {/* Navigation (sidebar on desktop, bottom bar on mobile) */}
            <AppNavigation />

            {/* Main Content Area — offset by sidebar width on desktop */}
            <main className="lg:ml-64 min-h-screen flex flex-col pb-20 lg:pb-0 transition-all duration-300">
                <div className="flex-1 flex flex-col w-full max-w-6xl mx-auto">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default MainLayout;
