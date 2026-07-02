import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Activity, Leaf, Award, Clock, MapPin, BookOpen, Settings, LogOut, ChevronRight, Recycle } from 'lucide-react';
import api from '../api';
import Card from '../components/Card';

const Profile = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const [stats, setStats] = useState({
        total_items: 0,
        points: user?.points || 0,
        accuracy: user?.accuracy || 100,
        co2_saved: user?.co2_saved || 0,
        trees_saved: user?.trees_saved || 0
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/users/me/stats');
                if (res.success) setStats(res.data);
            } catch (err) {
                console.error('Failed to load stats:', err);
            }
        };
        fetchStats();
    }, []);

    const quickLinks = [
        { label: 'Sorting History', icon: Clock, path: '/history', color: 'text-blue-500 bg-blue-50' },
        { label: 'Collection Schedule', icon: Recycle, path: '/schedule', color: 'text-green-500 bg-green-50' },
        { label: 'Nearby Facilities', icon: MapPin, path: '/facilities', color: 'text-purple-500 bg-purple-50' },
        { label: 'Educational Content', icon: BookOpen, path: '/education', color: 'text-orange-500 bg-orange-50' },
        { label: 'Settings', icon: Settings, path: '/settings', color: 'text-gray-500 bg-gray-100' }
    ];

    const handleLogout = () => {
        logout();
        navigate('/onboarding');
    };

    return (
        <div className="flex-1 bg-gray-50/30 pb-6">
            {/* Profile Header */}
            <div className="bg-primary text-white px-6 pt-8 pb-7 rounded-b-[40px] md:rounded-[32px] md:mx-6 md:mt-6 shadow-lg shadow-primary/10">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center space-x-4">
                        <img
                            src={user?.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user?.name || 'user'}`}
                            alt="Avatar"
                            className="w-16 h-16 rounded-full border-4 border-white/30 shadow-lg bg-white"
                        />
                        <div>
                            <h2 className="text-xl font-black">{user?.name || 'Eco Friend'}</h2>
                            <p className="text-xs text-green-100 font-semibold mt-0.5">{user?.email || 'user@sipilah.id'}</p>
                        </div>
                    </div>

                    <div className="flex items-center space-x-1.5 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-xs font-bold self-start sm:self-auto">
                        <Award size={14} className="text-yellow-305 text-yellow-300" />
                        <span>Level {user?.level || 1}</span>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mt-6">
                    {[
                        { label: 'Items', value: stats.total_items },
                        { label: 'Points', value: stats.points },
                        { label: 'Accuracy', value: `${parseFloat(stats.accuracy).toFixed(0)}%` }
                    ].map((s, i) => (
                        <div key={i} className="bg-white/10 backdrop-blur-md rounded-2xl p-3 text-center border border-white/5">
                            <span className="block text-[9px] text-green-100 font-bold uppercase tracking-wider">{s.label}</span>
                            <span className="text-base font-black block mt-0.5">{s.value}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Responsive Content Grid */}
            <div className="px-5 md:px-6 mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

                {/* Column 1: Environmental Impact */}
                <div className="lg:col-span-1 space-y-5">
                    <Card className="bg-gradient-to-br from-emerald-500 to-green-600 text-white border-none shadow-lg shadow-green-500/10 p-5">
                        <h3 className="text-[10px] font-bold text-green-100 uppercase tracking-widest">Environmental Impact</h3>
                        <div className="grid grid-cols-2 gap-4 mt-5">
                            <div className="flex items-center space-x-3">
                                <div className="p-2.5 bg-white/20 rounded-xl"><Leaf size={20} /></div>
                                <div>
                                    <span className="text-xl md:text-2xl font-black block leading-none">{parseFloat(stats.co2_saved).toFixed(1)} kg</span>
                                    <span className="text-[10px] text-green-100 font-semibold mt-1 block">CO₂ Saved</span>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3">
                                <div className="p-2.5 bg-white/20 rounded-xl"><Award size={20} /></div>
                                <div>
                                    <span className="text-xl md:text-2xl font-black block leading-none">{stats.trees_saved}</span>
                                    <span className="text-[10px] text-green-100 font-semibold mt-1 block">Trees Saved</span>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Column 2 & 3: Quick Access & Actions */}
                <div className="lg:col-span-2 space-y-5">
                    <div className="space-y-2.5">
                        <h3 className="font-extrabold text-gray-800 text-base">Quick Access</h3>
                        <Card padding="p-0" className="divide-y divide-gray-50 overflow-hidden shadow-premium">
                            {quickLinks.map((link, idx) => {
                                const Icon = link.icon;
                                return (
                                    <button
                                        key={idx}
                                        onClick={() => navigate(link.path)}
                                        className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50/50 transition-all duration-200 text-left"
                                    >
                                        <div className="flex items-center space-x-3.5">
                                            <div className={`p-2.5 rounded-xl ${link.color}`}>
                                                <Icon size={18} className="stroke-[2.5]" />
                                            </div>
                                            <span className="font-bold text-gray-700 text-sm">{link.label}</span>
                                        </div>
                                        <ChevronRight size={16} className="text-gray-300 stroke-[3]" />
                                    </button>
                                );
                            })}
                        </Card>
                    </div>

                    {/* Logout */}
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center space-x-2 py-3.5 border-2 border-red-200 text-red-500 font-bold text-sm rounded-2xl hover:bg-red-50 transition-all duration-200 mt-2 mb-4"
                    >
                        <LogOut size={18} className="stroke-[2.5]" />
                        <span>Logout</span>
                    </button>
                </div>

            </div>
        </div>
    );
};

export default Profile;
