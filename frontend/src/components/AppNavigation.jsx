import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, ScanLine, Award, User, Leaf } from 'lucide-react';

const navItems = [
    { label: 'Home', path: '/home', icon: Home },
    { label: 'Scan', path: '/scan', icon: ScanLine },
    { label: 'Rewards', path: '/rewards', icon: Award },
    { label: 'Profile', path: '/profile', icon: User },
];

const AppNavigation = () => {
    const location = useLocation();
    const path = location.pathname;

    return (
        <>
            {/* ===== DESKTOP SIDEBAR (lg+) ===== */}
            <aside className="hidden lg:flex flex-col fixed left-0 top-0 bottom-0 w-64 bg-white/90 backdrop-blur-xl border-r border-gray-100 z-50 shadow-sm">
                {/* Brand */}
                <Link to="/home" className="flex items-center space-x-3 px-6 py-7 border-b border-gray-50">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
                        <Leaf size={20} className="text-white stroke-[2.5]" />
                    </div>
                    <div>
                        <h1 className="text-lg font-black text-gray-800 tracking-tight">SiPilah</h1>
                        <p className="text-[10px] font-semibold text-gray-400 -mt-0.5">Smart Waste Sorting</p>
                    </div>
                </Link>

                {/* Nav Items */}
                <nav className="flex-1 px-4 py-6 space-y-1.5">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = path === item.path || (item.path !== '/home' && path.startsWith(item.path));

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center space-x-3.5 px-4 py-3 rounded-2xl transition-all duration-300 group ${isActive
                                        ? 'bg-primary/10 text-primary shadow-sm'
                                        : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                                    }`}
                            >
                                <div className={`p-2 rounded-xl transition-all duration-300 ${isActive ? 'bg-primary/15' : 'bg-transparent group-hover:bg-gray-100'}`}>
                                    <Icon size={20} className="stroke-[2.5]" />
                                </div>
                                <span className={`text-sm ${isActive ? 'font-bold' : 'font-semibold'}`}>{item.label}</span>
                                {isActive && <span className="ml-auto w-2 h-2 bg-primary rounded-full animate-pulse" />}
                            </Link>
                        );
                    })}
                </nav>

                {/* Footer */}
                <div className="px-6 py-5 border-t border-gray-50 text-center">
                    <p className="text-[10px] text-gray-300 font-bold">SiPilah v1.0.0</p>
                    <p className="text-[9px] text-gray-200 font-semibold">Made with 💚 in Yogyakarta</p>
                </div>
            </aside>

            {/* ===== MOBILE/TABLET BOTTOM NAV (<lg) ===== */}
            <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden">
                <div className="bg-white/80 backdrop-blur-xl border-t border-gray-100 flex justify-around py-2.5 px-4 shadow-lg max-w-2xl mx-auto sm:rounded-t-2xl">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = path === item.path || (item.path !== '/home' && path.startsWith(item.path));

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex flex-col items-center space-y-0.5 transition-all duration-300 relative py-1 px-3 ${isActive ? 'text-primary scale-105' : 'text-gray-400 hover:text-gray-600'
                                    }`}
                            >
                                <div className={`p-1.5 rounded-xl transition-all duration-300 ${isActive ? 'bg-primary/10' : 'bg-transparent'}`}>
                                    <Icon size={22} className="stroke-[2.5]" />
                                </div>
                                <span className="text-[10px] font-semibold">{item.label}</span>
                                {isActive && (
                                    <span className="absolute -bottom-1 w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                                )}
                            </Link>
                        );
                    })}
                </div>
            </div>
        </>
    );
};

export default AppNavigation;
