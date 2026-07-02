import React, { useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Recycle, Camera, Leaf, Trash2, Award, Users } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import Button from '../components/Button';
import Card from '../components/Card';

const Onboarding = () => {
    const navigate = useNavigate();
    const { token } = useContext(AuthContext);

    // If already logged in, skip onboarding
    useEffect(() => {
        if (token) {
            navigate('/home');
        }
    }, [token, navigate]);

    const features = [
        {
            title: 'Smart Sorting',
            desc: 'Deteksi jenis sampah instan berbasis foto scan AI.',
            icon: Camera,
            color: 'text-green-600 bg-green-50'
        },
        {
            title: 'Eco Impact',
            desc: 'Pantau kontribusi CO₂ offset & pohon terselamatkan.',
            icon: Leaf,
            color: 'text-emerald-600 bg-emerald-50'
        },
        {
            title: 'Earn Rewards',
            desc: 'Kumpulkan poin sorting untuk ditukar voucher menarik.',
            icon: Award,
            color: 'text-amber-600 bg-amber-50'
        }
    ];

    const communityStats = [
        { value: '50K+', label: 'Aktif User', icon: Users, color: 'text-blue-500' },
        { value: '2M+', label: 'Sampah Dipilah', icon: Recycle, color: 'text-green-500' },
        { value: '15K', label: 'Pohon Selamat', icon: Leaf, color: 'text-emerald-500' }
    ];

    return (
        <div className="flex-1 flex flex-col justify-center items-center bg-gradient-to-b from-green-50/70 via-white to-green-50/30 px-4 py-8 min-h-screen sm:px-6">
            <div className="w-full max-w-md mx-auto bg-white/85 backdrop-blur-md shadow-premium border border-gray-100 rounded-[32px] p-6 md:p-8 flex flex-col justify-between min-h-[85vh] md:min-h-[75vh]">

                {/* Brand Header */}
                <div className="flex flex-col items-center mt-2 text-center">
                    <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center border-4 border-primary/20 shadow-lg shadow-primary/10 animate-bounce">
                        <Recycle className="text-primary stroke-[2.5]" size={42} />
                    </div>
                    <h1 className="text-3xl font-black text-gray-805 text-gray-800 tracking-tight mt-4">
                        Si<span className="text-primary">Pilah</span>
                    </h1>
                    <p className="text-sm sm:text-base font-medium text-gray-500 mt-1 max-w-[280px] leading-relaxed">
                        "Sort waste smarter and protect the environment"
                    </p>
                </div>

                {/* Feature Slider (Static Grid here for ease) */}
                <div className="my-8 space-y-3.5">
                    <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest text-center mb-1">Fitur Utama</h2>
                    {features.map((feat, index) => {
                        const Icon = feat.icon;
                        return (
                            <Card key={index} className="flex items-center space-x-3.5" padding="p-4">
                                <div className={`p-3 rounded-2xl ${feat.color}`}>
                                    <Icon size={20} className="stroke-[2.5]" />
                                </div>
                                <div>
                                    <h3 className="font-extrabold text-gray-800 text-sm sm:text-base leading-snug">{feat.title}</h3>
                                    <p className="text-xs sm:text-sm text-gray-400 mt-0.5 leading-relaxed">{feat.desc}</p>
                                </div>
                            </Card>
                        );
                    })}
                </div>

                {/* Impact Stats */}
                <div className="bg-white/60 border border-gray-100 rounded-3xl p-4.5 mb-6">
                    <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest text-center mb-4">Statistik Komunitas</h2>
                    <div className="grid grid-cols-3 gap-1">
                        {communityStats.map((stat, idx) => {
                            const Icon = stat.icon;
                            return (
                                <div key={idx} className="flex flex-col items-center text-center">
                                    <Icon size={16} className={`${stat.color} mb-1`} />
                                    <span className="text-base sm:text-lg font-black text-gray-800">{stat.value}</span>
                                    <span className="text-[11px] sm:text-xs text-gray-400 font-bold mt-0.5 leading-none">{stat.label}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* CTA Buttons */}
                <div className="flex flex-col space-y-3 mt-4 mb-2">
                    <Button
                        variant="primary"
                        fullWidth
                        onClick={() => navigate('/register')}
                        size="lg"
                    >
                        Gabung Sekarang
                    </Button>
                    <Button
                        variant="secondary"
                        fullWidth
                        onClick={() => navigate('/login')}
                        size="md"
                    >
                        Saya Sudah Memiliki Akun
                    </Button>
                </div>

            </div>
        </div>
    );
};

export default Onboarding;
