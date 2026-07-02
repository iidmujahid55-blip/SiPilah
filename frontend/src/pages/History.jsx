import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, XCircle, ArrowLeft } from 'lucide-react';
import api from '../api';
import Header from '../components/Header';
import Card from '../components/Card';

const History = () => {
    const navigate = useNavigate();
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ total: 0, points: 0, accuracy: 100 });

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const res = await api.get('/scan/history');
                if (res.success) {
                    setHistory(res.data);
                    const total = res.data.length;
                    const correct = res.data.filter(h => h.status === 'Correct').length;
                    const pts = res.data.reduce((acc, h) => acc + h.points_earned, 0);
                    setStats({ total, points: pts, accuracy: total > 0 ? ((correct / total) * 100).toFixed(0) : 100 });
                }
            } catch (err) {
                console.error('Failed to load history:', err);
                // Fallback mock data
                const mock = [
                    { id: 1, item_name: 'Botol Plastik Aqua', category: 'Recyclable', points_earned: 15, status: 'Correct', scanned_at: new Date().toISOString() },
                    { id: 2, item_name: 'Kulit Pisang', category: 'Organic', points_earned: 10, status: 'Correct', scanned_at: new Date(Date.now() - 86400000).toISOString() },
                    { id: 3, item_name: 'Baterai Bekas', category: 'Hazardous', points_earned: 20, status: 'Correct', scanned_at: new Date(Date.now() - 172800000).toISOString() }
                ];
                setHistory(mock);
                setStats({ total: 3, points: 45, accuracy: 100 });
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);

    const categoryColors = {
        'Organic': 'bg-green-50 text-green-600',
        'Recyclable': 'bg-blue-50 text-blue-600',
        'Non-Recyclable': 'bg-red-50 text-red-600',
        'Hazardous': 'bg-purple-50 text-purple-600'
    };

    // Group by date
    const groupByDate = (items) => {
        const groups = {};
        const today = new Date().toDateString();
        const yesterday = new Date(Date.now() - 86400000).toDateString();

        items.forEach(item => {
            const d = new Date(item.scanned_at).toDateString();
            const label = d === today ? 'Hari Ini' : d === yesterday ? 'Kemarin' : new Date(item.scanned_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
            if (!groups[label]) groups[label] = [];
            groups[label].push(item);
        });
        return groups;
    };

    const grouped = groupByDate(history);

    return (
        <div className="flex-1 bg-gray-50/30">
            <Header title="Sorting History" bgColor="bg-blue-500" showBack backTo="/profile" />

            <div className="max-w-4xl mx-auto w-full px-5 md:px-8 mt-5 space-y-5 pb-8">
                {/* Stats Summary */}
                <div className="grid grid-cols-3 gap-3">
                    {[
                        { label: 'Total Items', value: stats.total },
                        { label: 'Points Earned', value: stats.points },
                        { label: 'Accuracy', value: `${stats.accuracy}%` }
                    ].map((s, i) => (
                        <Card key={i} padding="p-3" className="text-center shadow-premium">
                            <span className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider">{s.label}</span>
                            <span className="text-lg font-black text-gray-800 block mt-0.5">{s.value}</span>
                        </Card>
                    ))}
                </div>

                {/* History Items Grouped by Date */}
                {loading ? (
                    <div className="flex justify-center py-10">
                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></div>
                    </div>
                ) : Object.keys(grouped).length === 0 ? (
                    <div className="text-center py-10 text-sm font-medium text-gray-400">Belum ada riwayat pemilahan.</div>
                ) : (
                    Object.entries(grouped).map(([date, items]) => (
                        <div key={date} className="space-y-2">
                            <h4 className="text-xs font-extrabold text-gray-400 uppercase tracking-widest">{date}</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {items.map(item => (
                                    <Card key={item.id} padding="p-4" className="flex items-center justify-between shadow-premium hover:border-primary/20 transition-all duration-200">
                                        <div className="flex items-center space-x-3">
                                            <span className={`text-[9px] font-bold px-2 py-1 rounded-full ${categoryColors[item.category] || 'bg-gray-50 text-gray-500'}`}>
                                                {item.category}
                                            </span>
                                            <div>
                                                <h5 className="font-extrabold text-gray-800 text-sm">{item.item_name}</h5>
                                                <span className="text-[10px] text-gray-400 font-semibold">
                                                    {new Date(item.scanned_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            {item.status === 'Correct' ? (
                                                <CheckCircle2 size={16} className="text-green-500" />
                                            ) : (
                                                <XCircle size={16} className="text-red-500" />
                                            )}
                                            <span className="text-xs font-black text-primary">+{item.points_earned}</span>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default History;
