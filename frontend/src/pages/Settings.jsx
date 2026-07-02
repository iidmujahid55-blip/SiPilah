import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Bell, Moon, Globe, Trash2 } from 'lucide-react';
import api from '../api';
import Header from '../components/Header';
import Card from '../components/Card';

const Settings = () => {
    const { user, logout } = useContext(AuthContext);
    const [settings, setSettings] = useState({
        notifications: true,
        dark_mode: false,
        language: 'Indonesian'
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await api.get('/settings');
                if (res.success) setSettings(res.data);
            } catch (err) {
                console.error('Failed to load settings:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchSettings();
    }, []);

    const handleToggle = async (key) => {
        const updated = { ...settings, [key]: !settings[key] };
        setSettings(updated);
        setSaving(true);
        try {
            await api.put('/settings', updated);
        } catch (err) {
            console.error('Failed to update setting:', err);
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteAccount = async () => {
        if (!window.confirm('Apakah Anda yakin ingin menghapus akun? Tindakan ini tidak dapat dibatalkan.')) return;
        try {
            await api.delete('/users/me');
            logout();
        } catch (err) {
            alert('Gagal menghapus akun.');
        }
    };

    const ToggleSwitch = ({ enabled, onToggle }) => (
        <button onClick={onToggle}
            className={`relative w-11 h-6 rounded-full transition-all duration-300 ${enabled ? 'bg-primary' : 'bg-gray-200'}`}>
            <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-md transition-all duration-300 ${enabled ? 'left-[22px]' : 'left-0.5'}`} />
        </button>
    );

    const settingsItems = [
        { key: 'notifications', label: 'Notifikasi', desc: 'Aktifkan notifikasi reminder jadwal', icon: Bell, color: 'text-blue-500 bg-blue-50' },
        { key: 'dark_mode', label: 'Mode Gelap', desc: 'Aktifkan tampilan mode malam', icon: Moon, color: 'text-purple-500 bg-purple-50' },
    ];

    return (
        <div className="flex-1 bg-gray-50/30">
            <Header title="Pengaturan" bgColor="bg-gray-800" showBack backTo="/profile" />

            <div className="max-w-3xl mx-auto w-full px-5 md:px-8 mt-5 space-y-5 pb-8">
                {/* User Info */}
                <Card padding="p-4" className="flex items-center space-x-3.5 shadow-premium">
                    <img
                        src={user?.avatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user?.name || 'user'}`}
                        alt="Avatar"
                        className="w-12 h-12 rounded-full border-2 border-gray-100 bg-white"
                    />
                    <div>
                        <h4 className="font-extrabold text-gray-800 text-sm">{user?.name || 'Eco Friend'}</h4>
                        <p className="text-xs text-gray-400 font-semibold">{user?.email || 'user@sipilah.id'}</p>
                    </div>
                </Card>

                {/* Toggle Settings */}
                {loading ? (
                    <div className="flex justify-center py-6"><div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent"></div></div>
                ) : (
                    <Card padding="p-0" className="divide-y divide-gray-50 overflow-hidden shadow-premium">
                        {settingsItems.map(item => {
                            const Icon = item.icon;
                            return (
                                <div key={item.key} className="flex items-center justify-between px-5 py-4">
                                    <div className="flex items-center space-x-3.5">
                                        <div className={`p-2.5 rounded-xl ${item.color}`}>
                                            <Icon size={18} className="stroke-[2.5]" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-700 text-sm">{item.label}</h4>
                                            <p className="text-[10px] text-gray-400 font-semibold">{item.desc}</p>
                                        </div>
                                    </div>
                                    <ToggleSwitch enabled={settings[item.key]} onToggle={() => handleToggle(item.key)} />
                                </div>
                            );
                        })}

                        {/* Language picker */}
                        <div className="flex items-center justify-between px-5 py-4">
                            <div className="flex items-center space-x-3.5">
                                <div className="p-2.5 rounded-xl text-green-500 bg-green-50">
                                    <Globe size={18} className="stroke-[2.5]" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-700 text-sm">Bahasa</h4>
                                    <p className="text-[10px] text-gray-400 font-semibold">Pilih bahasa antarmuka</p>
                                </div>
                            </div>
                            <select
                                value={settings.language}
                                onChange={async (e) => {
                                    const updated = { ...settings, language: e.target.value };
                                    setSettings(updated);
                                    try { await api.put('/settings', updated); } catch (_) { }
                                }}
                                className="text-xs font-bold bg-gray-50 border border-gray-100 rounded-xl px-3 py-1.5 text-gray-650 focus:outline-none"
                            >
                                <option value="Indonesian">Indonesia</option>
                                <option value="English">English</option>
                            </select>
                        </div>
                    </Card>
                )}

                {/* Danger Zone */}
                <Card padding="p-0" className="border-red-100 overflow-hidden shadow-premium">
                    <button onClick={handleDeleteAccount}
                        className="w-full flex items-center space-x-3.5 px-5 py-4 hover:bg-red-50/50 transition-all text-left">
                        <div className="p-2.5 rounded-xl text-red-500 bg-red-50">
                            <Trash2 size={18} className="stroke-[2.5]" />
                        </div>
                        <div>
                            <h4 className="font-bold text-red-500 text-sm">Hapus Akun</h4>
                            <p className="text-[10px] text-gray-400 font-semibold">Menghapus semua data dan riwayat Anda</p>
                        </div>
                    </button>
                </Card>

                {/* App Info */}
                <div className="text-center py-4 text-[10px] text-gray-300 font-bold">
                    SiPilah v1.0.0 • Made with 💚 in Yogyakarta
                </div>
            </div>
        </div>
    );
};

export default Settings;
