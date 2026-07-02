import React, { useState, useEffect } from 'react';
import { Bell, Recycle, Trash2, AlertTriangle, Leaf, Clock } from 'lucide-react';
import api from '../api';
import Header from '../components/Header';
import Card from '../components/Card';
import Button from '../components/Button';

const Schedule = () => {
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSchedules = async () => {
            try {
                const res = await api.get('/schedule');
                if (res.success) setSchedules(res.data);
            } catch (err) {
                console.error('Failed to load schedules:', err);
                setSchedules([
                    { id: 1, waste_type: 'Organic', start_time: '06:00:00', end_time: '09:00:00', days: 'Monday, Wednesday, Friday' },
                    { id: 2, waste_type: 'Recyclable', start_time: '07:00:00', end_time: '10:00:00', days: 'Tuesday, Saturday' },
                    { id: 3, waste_type: 'Non-Recyclable', start_time: '06:00:00', end_time: '09:00:00', days: 'Thursday' },
                    { id: 4, waste_type: 'Hazardous', start_time: '08:00:00', end_time: '12:00:00', days: 'Sunday' }
                ]);
            } finally {
                setLoading(false);
            }
        };
        fetchSchedules();
    }, []);

    const handleReminder = async () => {
        try {
            await api.post('/schedule/reminder');
            alert('Notifikasi pengingat berhasil diaktifkan!');
        } catch (err) {
            alert('Gagal mengaktifkan notifikasi. Pastikan koneksi server aktif.');
        }
    };

    const wasteConfig = {
        'Organic': { icon: Leaf, color: 'text-green-600 bg-green-50 border-green-100' },
        'Recyclable': { icon: Recycle, color: 'text-blue-600 bg-blue-50 border-blue-100' },
        'Non-Recyclable': { icon: Trash2, color: 'text-red-600 bg-red-50 border-red-100' },
        'Hazardous': { icon: AlertTriangle, color: 'text-purple-600 bg-purple-50 border-purple-100' }
    };

    const formatTime = (t) => t ? t.substring(0, 5) : '';

    // Find today's collection
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const todayName = dayNames[new Date().getDay()];
    const todaySchedule = schedules.find(s => s.days && s.days.includes(todayName));

    return (
        <div className="flex-1 bg-gray-50/30">
            <Header title="Jadwal Pengangkutan" bgColor="bg-primary" showBack backTo="/profile" />

            <div className="max-w-5xl mx-auto w-full px-5 md:px-8 mt-5 pb-8 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start animate-fade-in">

                {/* Column 1 & 2: Active Schedule Info */}
                <div className="lg:col-span-2 space-y-5">
                    {/* Today's Collection */}
                    {todaySchedule && (
                        <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white border-none shadow-lg shadow-green-500/10 p-5">
                            <span className="text-[10px] font-bold text-green-100 uppercase tracking-widest">Pengangkutan Hari Ini</span>
                            <h3 className="text-xl font-black mt-1">{todaySchedule.waste_type}</h3>
                            <div className="flex items-center space-x-2 mt-3 text-sm font-semibold text-green-100">
                                <Clock size={14} />
                                <span>{formatTime(todaySchedule.start_time)} – {formatTime(todaySchedule.end_time)}</span>
                            </div>
                        </Card>
                    )}

                    {/* Weekly Schedule */}
                    <div className="space-y-3">
                        <h3 className="font-extrabold text-gray-800 text-base">Jadwal Mingguan</h3>
                        {loading ? (
                            <div className="flex justify-center py-10">
                                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {schedules.map(s => {
                                    const conf = wasteConfig[s.waste_type] || { icon: Trash2, color: 'text-gray-500 bg-gray-50 border-gray-100' };
                                    const Icon = conf.icon;
                                    return (
                                        <Card key={s.id} padding="p-4" className="flex items-center space-x-3.5 shadow-premium hover:border-primary/20 transition-all duration-200">
                                            <div className={`p-3 rounded-2xl border ${conf.color}`}>
                                                <Icon size={20} className="stroke-[2.5]" />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-extrabold text-gray-800 text-sm">{s.waste_type}</h4>
                                                <div className="flex items-center space-x-2 text-[11px] text-gray-400 font-semibold mt-1">
                                                    <Clock size={12} />
                                                    <span>{formatTime(s.start_time)} – {formatTime(s.end_time)}</span>
                                                </div>
                                                <p className="text-[10px] text-gray-400 font-bold mt-1">{s.days}</p>
                                            </div>
                                        </Card>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* Column 3: Sidebar Controls & Insights */}
                <div className="lg:col-span-1 space-y-5">
                    {/* Reminder Banner */}
                    <Card className="bg-yellow-50 border-yellow-200 flex items-center justify-between shadow-premium" padding="p-4">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-yellow-105 bg-yellow-100 rounded-xl text-yellow-600"><Bell size={18} /></div>
                            <div>
                                <h4 className="font-extrabold text-gray-800 text-xs">Aktifkan Pengingat</h4>
                                <p className="text-[10px] text-gray-400 font-semibold mt-0.5">Notifikasi sebelum pengangkutan</p>
                            </div>
                        </div>
                        <Button variant="primary" size="sm" onClick={handleReminder}>Aktifkan</Button>
                    </Card>

                    {/* Tips */}
                    <Card padding="p-5" className="shadow-premium">
                        <h3 className="font-extrabold text-gray-800 text-sm mb-3">Tips Pengangkutan</h3>
                        <ul className="space-y-2 text-xs text-gray-500 font-medium leading-relaxed">
                            <li className="flex items-start space-x-2"><span className="text-primary font-black">•</span><span>Siapkan sampah terpilah sebelum jam pengangkutan.</span></li>
                            <li className="flex items-start space-x-2"><span className="text-primary font-black">•</span><span>Gunakan kantong terpisah untuk setiap kategori sampah.</span></li>
                            <li className="flex items-start space-x-2"><span className="text-primary font-black">•</span><span>Simpan sampah B3 di wadah tertutup rapat.</span></li>
                        </ul>
                    </Card>
                </div>

            </div>
        </div>
    );
};

export default Schedule;
