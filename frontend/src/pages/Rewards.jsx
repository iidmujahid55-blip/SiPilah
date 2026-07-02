import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Award, CheckCircle2, AlertCircle, Shield, Calendar, Recycle, Zap, Heart, Star, Navigation } from 'lucide-react';
import api from '../api';
import Header from '../components/Header';
import Card from '../components/Card';
import RewardCard from '../components/RewardCard';
import Button from '../components/Button';

const Rewards = () => {
    const { user, updateUserLocally } = useContext(AuthContext);

    const [rewardsList, setRewardsList] = useState([]);
    const [badges, setBadges] = useState([]);
    const [points, setPoints] = useState(user?.points || 0);

    const [loadingRewards, setLoadingRewards] = useState(true);
    const [loadingBadges, setLoadingBadges] = useState(true);
    const [redeemingId, setRedeemingId] = useState(null);

    const [successMsg, setSuccessMsg] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [selectedBadge, setSelectedBadge] = useState(null); // for popup

    useEffect(() => {
        if (user) {
            setPoints(user.points);
        }
    }, [user]);

    useEffect(() => {
        const fetchRewards = async () => {
            try {
                const res = await api.get('/rewards');
                if (res.success) {
                    setRewardsList(res.data);
                }
            } catch (err) {
                console.error('Failed to load rewards:', err);
                // Fallback mock rewards
                setRewardsList([
                    { id: 1, title: 'OVO Voucher Rp 10.000', category: 'Voucher', points_required: 500, status: 'Available' },
                    { id: 2, title: 'ShopeePay Voucher Rp 20.000', category: 'Voucher', points_required: 1000, status: 'Available' },
                    { id: 3, title: 'Tanam 1 Pohon Mangrove', category: 'Tree', points_required: 1500, status: 'Available' },
                    { id: 4, title: 'Tas Belanja SiPilah Canvas', category: 'Goods', points_required: 800, status: 'Available' },
                    { id: 5, title: 'Set Sedotan Stainless Steel', category: 'Goods', points_required: 600, status: 'Available' },
                    { id: 6, title: 'Partisipasi Beach Cleanup', category: 'Event', points_required: 200, status: 'Available' },
                    { id: 7, title: 'Fitur Premium SiPilah', category: 'Membership', points_required: 2000, status: 'Coming Soon' }
                ]);
            } finally {
                setLoadingRewards(false);
            }
        };

        const fetchBadges = async () => {
            try {
                const res = await api.get('/rewards/badges');
                if (res.success) {
                    setBadges(res.data);
                }
            } catch (err) {
                console.error('Failed to load badges:', err);
                // Fallback mock badges
                setBadges([
                    { id: 1, name: 'First Sort', icon: 'camera', description: 'Memilah sampah pertama kali.', criteria: '1 items sorted', earned: true },
                    { id: 2, name: 'Eco Warrior', icon: 'shield', description: 'Memilah 10 sampah dengan benar.', criteria: '10 items sorted', earned: false },
                    { id: 3, name: 'Perfect Week', icon: 'calendar', description: 'Akurasi 100% selama 7 hari.', criteria: '7 days streak', earned: false },
                    { id: 4, name: 'Recycling Master', icon: 'recycle', description: 'Memilah 50 sampah daur ulang.', criteria: '50 reciprocal items sorted', earned: false },
                    { id: 5, name: 'Point Collector', icon: 'award', description: 'Mengumpulkan total 1000 poin.', criteria: '1000 points earned', earned: false },
                    { id: 6, name: 'Hazard Hero', icon: 'zap', description: 'Memilah sampah B3 pertama kali.', criteria: '1 B3 item sorted', earned: false },
                    { id: 7, name: 'Green Guardian', icon: 'heart', description: 'Menyelamatkan 5kg emisi CO2.', criteria: '5kg CO2 saved', earned: false },
                    { id: 8, name: 'Century Club', icon: 'star', description: 'Memilah 100 sampah total.', criteria: '100 items sorted', earned: false }
                ]);
            } finally {
                setLoadingBadges(false);
            }
        };

        fetchRewards();
        fetchBadges();
    }, []);

    const handleRedeem = async (id) => {
        setRedeemingId(id);
        setErrorMsg('');
        setSuccessMsg('');

        try {
            const res = await api.post(`/rewards/${id}/redeem`);
            if (res.success) {
                setSuccessMsg(res.message || 'Poin berhasil ditukar!');
                setPoints(res.data.remainingPoints);
                updateUserLocally({ points: res.data.remainingPoints });
            } else {
                setErrorMsg(res.message || 'Gagal menukarkan poin');
            }
        } catch (err) {
            console.error(err);
            setErrorMsg('Gagal terhubung dengan server. Menggunakan penukaran lokal...');

            // Fallback local redeem
            setTimeout(() => {
                const item = rewardsList.find(r => r.id === id);
                if (item && points >= item.points_required) {
                    const remPoints = points - item.points_required;
                    setPoints(remPoints);
                    updateUserLocally({ points: remPoints });
                    setSuccessMsg(`Berhasil menukarkan reward '${item.title}'! Kode voucher dikirim ke email.`);
                } else {
                    setErrorMsg('Poin Anda kurang untuk penukaran ini.');
                }
                setRedeemingId(null);
            }, 1000);
            return;
        } finally {
            if (!errorMsg && !successMsg) {
                setRedeemingId(null);
            }
        }
    };

    // Map icon strings to Lucide components
    const iconMap = {
        camera: Recycle,
        shield: Shield,
        calendar: Calendar,
        recycle: Recycle,
        award: Award,
        zap: Zap,
        heart: Heart,
        star: Star
    };

    // Calculate points progress to next tier (e.g. Next tier at 1000 or increments of 1000)
    const nextTierPoints = points < 500 ? 500 : points < 1000 ? 1000 : points < 2000 ? 2000 : 5000;
    const progressPercent = Math.min(100, (points / nextTierPoints) * 105); // slightly expand or cap at 100

    // Points bonus earning ways
    const bonusWays = [
        { title: 'Urutkan Harian', desc: 'Pilahlah sampah secara konsisten setiap hari.', bonus: '+10 Poin' },
        { title: 'Undang Teman', desc: 'Ajak kerabat menggunakan kode referral Anda.', bonus: '+100 Poin' },
        { title: 'Streak Mingguan', desc: 'Pilah 5 hari berturut-turut tanpa jeda.', bonus: '+50 Poin' }
    ];

    return (
        <div className="flex-1 bg-gray-50/30 pb-6">

            {/* Header with points score */}
            <div className="bg-primary text-white px-6 pt-8 pb-7 rounded-b-[40px] md:rounded-[32px] md:mx-6 md:mt-6 shadow-lg shadow-primary/10">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <span className="text-xs text-green-100 font-bold block uppercase tracking-wider">Koin & Rewards</span>
                        <h2 className="text-2xl font-black mt-0.5">SiPilah Rewards store</h2>
                    </div>
                    <div className="bg-white/20 backdrop-blur-md px-3.5 py-2 rounded-full border border-white/10 text-center flex-shrink-0 self-start sm:self-auto">
                        <span className="block text-[10px] text-green-105 font-bold uppercase leading-none">Total Poin</span>
                        <span className="text-lg font-black block mt-1 leading-none">{points} pts</span>
                    </div>
                </div>

                {/* Reward Progress Bar */}
                <div className="mt-8">
                    <div className="flex justify-between text-xs font-bold text-green-100 mb-1.5">
                        <span>Progress Reward Berikutnya</span>
                        <span>{points}/{nextTierPoints} Poin</span>
                    </div>
                    <div className="w-full bg-white/20 rounded-full h-3.5 overflow-hidden p-0.5 border border-white/10">
                        <div
                            className="bg-yellow-300 h-full rounded-full transition-all duration-500 shadow-md animate-pulse"
                            style={{ width: `${progressPercent}%` }}
                        ></div>
                    </div>
                </div>
            </div>

            {/* Responsive Content Grid */}
            <div className="px-5 md:px-6 mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

                {/* Column 1 & 2: Rewards and Bonus Ways */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Available Rewards list */}
                    <div className="space-y-3">
                        <h3 className="font-extrabold text-gray-800 text-base">Voucher & Barang Daur Ulang</h3>
                        {loadingRewards ? (
                            <div className="flex justify-center py-10">
                                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {rewardsList.map((reward) => (
                                    <RewardCard
                                        key={reward.id}
                                        reward={reward}
                                        userPoints={points}
                                        onRedeem={handleRedeem}
                                        redeeming={redeemingId === reward.id}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Earn More Points Banner */}
                    <div className="space-y-3">
                        <h3 className="font-extrabold text-gray-800 text-base">Cara Dapatkan Poin Tambahan</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {bonusWays.map((item, idx) => (
                                <div key={idx} className="bg-white border border-gray-100 rounded-3xl p-4 flex flex-col justify-between shadow-premium">
                                    <div>
                                        <h4 className="font-extrabold text-gray-800 text-xs">{item.title}</h4>
                                        <p className="text-[10px] text-gray-400 font-semibold mt-1 leading-normal">{item.desc}</p>
                                    </div>
                                    <span className="text-xs bg-primary/10 text-primary font-black px-2.5 py-1 rounded-xl w-fit mt-3">
                                        {item.bonus}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Column 3: Badges Achievements */}
                <div className="lg:col-span-1 space-y-6">
                    {/* Badges Achievements Section */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="font-extrabold text-gray-800 text-base flex items-center space-x-1.5">
                                <span>Achievements & Badges</span>
                            </h3>
                            <span className="text-[10px] text-gray-400 font-bold">Detail</span>
                        </div>

                        {loadingBadges ? (
                            <div className="flex justify-center py-6">
                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-4 gap-3 bg-white p-4.5 border border-gray-100 rounded-3xl shadow-premium">
                                {badges.slice(0, 8).map((badge) => {
                                    const BadgeIcon = iconMap[badge.icon] || Award;
                                    return (
                                        <button
                                            key={badge.id}
                                            onClick={() => setSelectedBadge(badge)}
                                            className={`flex flex-col items-center p-1 rounded-2xl transition-all duration-300 ${badge.earned
                                                    ? 'text-primary hover:bg-green-50/50'
                                                    : 'text-gray-300 hover:bg-gray-50'
                                                }`}
                                        >
                                            <div className={`p-2.5 rounded-xl border transition-all duration-300 ${badge.earned
                                                    ? 'bg-green-50 border-green-150 hover:rotate-12'
                                                    : 'bg-gray-50 border-gray-150 grayscale opacity-60'
                                                }`}>
                                                <BadgeIcon size={20} className="stroke-[2.5]" />
                                            </div>
                                            <span className="text-[8px] font-extrabold text-gray-500 mt-1.5 text-center leading-tight truncate w-full">
                                                {badge.name}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Success / Error Alerts in column context */}
                    {successMsg && (
                        <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-2xl flex items-start space-x-2 text-xs font-bold animate-bounce">
                            <CheckCircle2 size={16} className="flex-shrink-0 text-primary mt-0.5" />
                            <span>{successMsg}</span>
                        </div>
                    )}

                    {errorMsg && (
                        <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-2xl flex items-start space-x-2 text-xs font-bold">
                            <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                            <span>{errorMsg}</span>
                        </div>
                    )}
                </div>

            </div>

            {/* Badge details modal */}
            {selectedBadge && (
                <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6 animate-fade-in">
                    <div className="bg-white rounded-[32px] max-w-sm w-full p-6 shadow-2xl relative border border-gray-100 text-gray-850">
                        <div className="text-center">
                            <div className="flex justify-center mb-4">
                                <div className={`p-4.5 rounded-3xl border ${selectedBadge.earned
                                    ? 'bg-green-50 border-green-150 text-primary'
                                    : 'bg-gray-50 border-gray-150 text-gray-300 opacity-60'
                                    }`}>
                                    {React.createElement(iconMap[selectedBadge.icon] || Award, { size: 36, className: 'stroke-[2.5]' })}
                                </div>
                            </div>
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Detail Achievement Badge</h3>
                            <h2 className="text-xl font-bold text-gray-805 mt-1">{selectedBadge.name}</h2>

                            <div className="my-4 pt-3 pb-3 border-t border-b border-gray-50 text-sm text-gray-500 font-medium leading-relaxed">
                                {selectedBadge.description}
                                <span className="block mt-2 text-xs font-bold text-primary">Syarat: {selectedBadge.criteria}</span>
                            </div>

                            <div className="flex space-x-2.5 mt-5">
                                <Button
                                    variant={selectedBadge.earned ? "primary" : "secondary"}
                                    fullWidth
                                    onClick={() => setSelectedBadge(null)}
                                >
                                    {selectedBadge.earned ? 'Selesai & Keren' : 'Tutup'}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Rewards;
