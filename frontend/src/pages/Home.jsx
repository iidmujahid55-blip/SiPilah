import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Leaf, Award, Recycle, Activity, MapPin } from 'lucide-react';
import api from '../api';
import Card from '../components/Card';
import StatBox from '../components/StatBox';
import FacilityCard from '../components/FacilityCard';

const Home = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [stats, setStats] = useState({
        level: user?.level || 1,
        points: user?.points || 0,
        accuracy: user?.accuracy || 100.0,
        co2_saved: user?.co2_saved || 0.0,
        trees_saved: user?.trees_saved || 0,
        total_items: 0
    });

    const [facilities, setFacilities] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [loadingStats, setLoadingStats] = useState(true);
    const [loadingFacilities, setLoadingFacilities] = useState(true);

    // Categories helper
    const filterCategories = [
        { id: 'All', label: 'Semua' },
        { id: 'Recycling', label: 'Daur Ulang' },
        { id: 'Waste Bank', label: 'Bank Sampah' },
        { id: 'Hazardous', label: 'B3 Elektronik' }
    ];

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/users/me/stats');
                if (res.success) {
                    setStats(res.data);
                }
            } catch (err) {
                console.error('Failed to load user stats:', err);
            } finally {
                setLoadingStats(false);
            }
        };

        fetchStats();
    }, [user]);

    useEffect(() => {
        const fetchFacilities = async () => {
            setLoadingFacilities(true);
            try {
                // Supposing coordinate of yogyakarta center
                const res = await api.get(`/facilities?lat=-7.7956&lng=110.3695&category=${selectedCategory}`);
                if (res.success) {
                    setFacilities(res.data);
                }
            } catch (err) {
                console.error('Failed to load facilities:', err);
                // Fallback mock facilities
                setFacilities([
                    {
                        id: 1,
                        name: 'Bank Sampah Gemah Ripah Bantul',
                        category: 'Waste Bank',
                        latitude: -7.8937,
                        longitude: 110.3341,
                        address: 'Badegan, Bantul, Kec. Bantul, Bantul, DIY 55711',
                        open_hour: '08:00:00',
                        close_hour: '14:00:00',
                        rating: 4.8,
                        accepted_waste_types: 'Plastic, Paper, Metal, Glass',
                        phone: '0812-3253-1243',
                        distance: 1.2
                    },
                    {
                        id: 2,
                        name: 'Yogyakarta E-Waste Drop Point',
                        category: 'Hazardous',
                        latitude: -7.7956,
                        longitude: 110.3695,
                        address: 'Jl. Kenari No.56, Muja Muju, Umbulharjo, Kota Yogyakarta, DIY 55165',
                        open_hour: '09:00:00',
                        close_hour: '16:00:00',
                        rating: 4.5,
                        accepted_waste_types: 'Electronics, Batteries, Bulbs',
                        phone: '0274-123456',
                        distance: 2.5
                    }
                ]);
            } finally {
                setLoadingFacilities(false);
            }
        };

        fetchFacilities();
    }, [selectedCategory]);

    // Waste collection factor (kg) estimate
    const totalKgSorted = ((stats.total_items * 0.35) || 0.0).toFixed(1);

    return (
        <div className="flex-1 bg-gray-50/30 pb-6">

            {/* Header Widget */}
            <div className="bg-primary text-white px-6 pt-8 pb-7 rounded-b-[40px] md:rounded-[32px] md:mx-6 md:mt-6 shadow-lg shadow-primary/10">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <span className="text-xs text-green-100 font-bold block uppercase tracking-wider">Selamat Hari Hijau!</span>
                        <h2 className="text-2xl font-black mt-0.5">Hallo, {user?.name || 'Eco Friend'}!</h2>
                    </div>
                    <div className="flex items-center self-start sm:self-auto space-x-1.5 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-xs font-bold w-fit">
                        <Award size={14} className="text-yellow-305 text-yellow-300" />
                        <span>Warrior Level {stats.level}</span>
                    </div>
                </div>

                {/* Dashboard 3-column stats */}
                <div className="grid grid-cols-3 gap-3 mt-8 pt-2">
                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 text-center border border-white/5">
                        <span className="block text-[9px] text-green-100 font-bold uppercase tracking-wider">Sampah</span>
                        <span className="text-base font-black block mt-0.5">{stats.total_items} items</span>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 text-center border border-white/5">
                        <span className="block text-[9px] text-green-100 font-bold uppercase tracking-wider">Poin</span>
                        <span className="text-base font-black block mt-0.5">{stats.points} pts</span>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 text-center border border-white/5">
                        <span className="block text-[9px] text-green-100 font-bold uppercase tracking-wider">Akurasi</span>
                        <span className="text-base font-black block mt-0.5">{parseFloat(stats.accuracy).toFixed(0)}%</span>
                    </div>
                </div>
            </div>

            {/* Responsive Content Grid */}
            <div className="px-5 md:px-6 mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

                {/* Column 1 (Landscape Card/General Stats) */}
                <div className="lg:col-span-1 space-y-6">
                    {/* Cumulative Eco Impact Summary Card */}
                    <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white border-none p-5 shadow-lg shadow-green-500/10">
                        <h3 className="text-xs font-bold text-green-100 uppercase tracking-widest">Dampak Lingkungan Anda</h3>
                        <div className="grid grid-cols-2 gap-4 mt-5">
                            <div className="flex items-center space-x-3">
                                <div className="p-2.5 bg-white/20 rounded-xl">
                                    <Recycle size={20} className="stroke-[2.5]" />
                                </div>
                                <div>
                                    <span className="text-xl md:text-2xl font-black block leading-none">{totalKgSorted} kg</span>
                                    <span className="text-[10px] text-green-100 font-semibold mt-1 block">Sampah Terpilah</span>
                                </div>
                            </div>
                            <div className="flex items-center space-x-3">
                                <div className="p-2.5 bg-white/20 rounded-xl">
                                    <Leaf size={20} className="stroke-[2.5]" />
                                </div>
                                <div>
                                    <span className="text-xl md:text-2xl font-black block leading-none">{stats.trees_saved}</span>
                                    <span className="text-[10px] text-green-100 font-semibold mt-1 block">Pohon Selamat</span>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Column 2 & 3 (Nearby Facilities Section) */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1.5">
                            <MapPin size={16} className="text-gray-500" />
                            <h3 className="font-extrabold text-gray-800 text-base">Fasilitas Terdekat</h3>
                        </div>
                        <button
                            onClick={() => navigate('/facilities')}
                            className="text-xs text-primary font-bold hover:underline"
                        >
                            Lihat Semua
                        </button>
                    </div>

                    {/* Filter badges */}
                    <div className="flex space-x-2 overflow-x-auto pb-1.5 scrollbar-none">
                        {filterCategories.map((cat) => (
                            <button
                                key={cat.id}
                                onClick={() => setSelectedCategory(cat.id)}
                                className={`flex-shrink-0 text-xs px-4 py-2.5 rounded-full font-bold transition-all duration-300 ${selectedCategory === cat.id
                                        ? 'bg-primary text-white shadow-md shadow-primary/10'
                                        : 'bg-white text-gray-500 border border-gray-100 hover:bg-gray-50'
                                    }`}
                            >
                                {cat.label}
                            </button>
                        ))}
                    </div>

                    {/* Facilities listing in responsive grid */}
                    {loadingFacilities ? (
                        <div className="flex justify-center py-10">
                            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                        </div>
                    ) : facilities.length === 0 ? (
                        <div className="text-center py-10 bg-white border border-gray-10p border-dashed rounded-3xl text-sm font-medium text-gray-400">
                            Tidak ada fasilitas ditemukan.
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {facilities.map((fac) => (
                                <FacilityCard key={fac.id} facility={fac} />
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default Home;
