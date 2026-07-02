import React, { useState, useEffect } from 'react';
import { MapPin } from 'lucide-react';
import api from '../api';
import Header from '../components/Header';
import FacilityCard from '../components/FacilityCard';

const Facilities = () => {
    const [facilities, setFacilities] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [loading, setLoading] = useState(true);

    const categories = [
        { id: 'All', label: 'Semua' },
        { id: 'Recycling', label: 'Daur Ulang' },
        { id: 'Waste Bank', label: 'Bank Sampah' },
        { id: 'Hazardous', label: 'B3' },
        { id: 'Compost', label: 'Kompos' }
    ];

    useEffect(() => {
        const fetchFacilities = async () => {
            setLoading(true);
            try {
                const res = await api.get(`/facilities?lat=-7.7956&lng=110.3695&category=${selectedCategory}`);
                if (res.success) setFacilities(res.data);
            } catch (err) {
                console.error('Failed to load facilities:', err);
                setFacilities([
                    { id: 1, name: 'Bank Sampah Gemah Ripah', category: 'Waste Bank', latitude: -7.8937, longitude: 110.3341, address: 'Badegan, Bantul, DIY', open_hour: '08:00:00', close_hour: '14:00:00', rating: 4.8, accepted_waste_types: 'Plastic, Paper, Metal, Glass', phone: '0812-3456-7890', distance: 1.2 },
                    { id: 2, name: 'Yogyakarta E-Waste Drop', category: 'Hazardous', latitude: -7.7956, longitude: 110.3695, address: 'Jl. Kenari No.56, Umbulharjo, DIY', open_hour: '09:00:00', close_hour: '16:00:00', rating: 4.5, accepted_waste_types: 'Electronics, Batteries, Bulbs', phone: '0274-123456', distance: 2.5 }
                ]);
            } finally {
                setLoading(false);
            }
        };
        fetchFacilities();
    }, [selectedCategory]);

    return (
        <div className="flex-1 bg-gray-50/30">
            <Header title="Nearby Facilities" bgColor="bg-purple-600" showBack backTo="/profile"
                rightElement={
                    <div className="flex items-center space-x-1 text-xs font-bold bg-white/20 px-2.5 py-1 rounded-full">
                        <MapPin size={12} />
                        <span>Yogyakarta</span>
                    </div>
                }
            />
            <div className="max-w-5xl mx-auto w-full px-5 md:px-8 mt-5 space-y-4 pb-8">
                <div className="flex space-x-2 overflow-x-auto pb-1 scrollbar-none">
                    {categories.map(cat => (
                        <button key={cat.id} onClick={() => setSelectedCategory(cat.id)}
                            className={`flex-shrink-0 text-xs px-4 py-2.5 rounded-full font-bold transition-all duration-300 ${selectedCategory === cat.id
                                ? 'bg-purple-600 text-white shadow-md shadow-purple-500/10'
                                : 'bg-white text-gray-500 border border-gray-100 hover:bg-gray-50'
                                }`}>{cat.label}</button>
                    ))}
                </div>
                {loading ? (
                    <div className="flex justify-center py-10"><div className="h-6 w-6 animate-spin rounded-full border-2 border-purple-500 border-t-transparent"></div></div>
                ) : facilities.length === 0 ? (
                    <div className="text-center py-10 text-sm font-medium text-gray-400">Tidak ada fasilitas ditemukan.</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {facilities.map(f => <FacilityCard key={f.id} facility={f} />)}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Facilities;
