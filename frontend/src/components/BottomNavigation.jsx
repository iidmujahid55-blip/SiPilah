import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Scan, Award, User } from 'lucide-react';

const BottomNavigation = () => {
    const location = useLocation();
    const path = location.pathname;

    const navItems = [
        { label: 'Home', path: '/home', icon: Home },
        { label: 'Scan', path: '/scan', icon: Scan },
        { label: 'Rewards', path: '/rewards', icon: Award },
        { label: 'Profile', path: '/profile', icon: User },
    ];

    return (
        <div className="fixed bottom-0 left-0 right-0 z-40 flex justify-center bg-transparent pointer-events-none">
            <div className="w-full max-w-md bg-white/80 backdrop-blur-md border-t border-gray-100 flex justify-around py-3 px-4 shadow-lg pointer-events-auto rounded-t-2xl">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = path === item.path;

                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex flex-col items-center space-y-1 transition-all duration-300 relative ${isActive ? 'text-primary scale-110' : 'text-gray-400 hover:text-gray-600'
                                }`}
                        >
                            <div className={`p-1.5 rounded-xl transition-all duration-300 ${isActive ? 'bg-primary/10' : 'bg-transparent'}`}>
                                <Icon size={22} className="stroke-[2.5]" />
                            </div>
                            <span className="text-[10px] font-semibold">{item.label}</span>

                            {isActive && (
                                <span className="absolute -bottom-1 w-1.5 h-1.5 bg-primary rounded-full animate-pulse"></span>
                            )}
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};

export default BottomNavigation;
