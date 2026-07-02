import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Recycle, User, Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import Button from '../components/Button';
import Card from '../components/Card';

const Register = () => {
    const navigate = useNavigate();
    const { register, googleLogin, token } = useContext(AuthContext);

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);

    useEffect(() => {
        if (token) {
            navigate('/home');
        }
    }, [token, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!name || !email || !password || !confirmPassword) {
            setErrorMsg('Semua fields wajib diisi.');
            return;
        }

        if (password !== confirmPassword) {
            setErrorMsg('Password dan konfirmasi password tidak cocok.');
            return;
        }

        if (password.length < 6) {
            setErrorMsg('Password minimal harus 6 karakter.');
            return;
        }

        setErrorMsg('');
        setLoading(true);
        const res = await register(name, email, password);
        setLoading(false);

        if (res.success) {
            navigate('/home');
        } else {
            setErrorMsg(res.message);
        }
    };

    const handleGoogleLogin = async () => {
        setErrorMsg('');
        setGoogleLoading(true);

        // Simulate selection of Google account details
        const randomNum = Math.floor(Math.random() * 1000);
        const mockEmail = `user.google${randomNum}@gmail.com`;
        const mockName = `Eco Friend ${randomNum}`;
        const mockAvatar = `https://api.dicebear.com/7.x/identicon/svg?seed=google${randomNum}`;

        const res = await googleLogin(mockEmail, mockName, mockAvatar);
        setGoogleLoading(false);

        if (res.success) {
            navigate('/home');
        } else {
            setErrorMsg(res.message);
        }
    };

    return (
        <div className="flex-1 flex flex-col justify-center items-center bg-gray-50/50 px-4 py-8 min-h-screen sm:px-6">
            <div className="w-full max-w-md mx-auto">
                {/* Brand Header */}
                <div className="text-center mb-6">
                    <Link to="/onboarding" className="inline-flex items-center space-x-2 text-primary font-black text-2xl tracking-tight mb-2">
                        <Recycle className="stroke-[2.5]" size={28} />
                        <span>SiPilah</span>
                    </Link>
                    <h2 className="text-xl font-extrabold text-gray-800">Daftar Akun Baru</h2>
                    <p className="text-xs font-semibold text-gray-400 mt-1">Daftar sekarang untuk melacak dampak lingkungan Anda!</p>
                </div>

                <Card padding="p-6 md:p-8" className="shadow-premium">
                    <form onSubmit={handleSubmit} className="space-y-4">

                        {errorMsg && (
                            <div className="flex items-center space-x-2 text-red-650 bg-red-50 border border-red-100 p-3 rounded-2xl text-xs text-red-600 font-bold">
                                <AlertCircle size={15} />
                                <span>{errorMsg}</span>
                            </div>
                        )}

                        {/* Name input */}
                        <div className="space-y-1">
                            <label className="text-xs sm:text-sm font-extrabold text-gray-400 uppercase tracking-widest">Nama Lengkap</label>
                            <div className="relative">
                                <User className="absolute left-4 top-3.5 text-gray-400" size={18} />
                                <input
                                    type="text"
                                    placeholder="Eco Warrior"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm sm:text-base font-semibold text-gray-700 focus:outline-none focus:border-primary/50 focus:bg-white transition-all duration-300"
                                />
                            </div>
                        </div>

                        {/* Email input */}
                        <div className="space-y-1">
                            <label className="text-xs sm:text-sm font-extrabold text-gray-400 uppercase tracking-widest">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-3.5 text-gray-400" size={18} />
                                <input
                                    type="email"
                                    placeholder="nama@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm sm:text-base font-semibold text-gray-700 focus:outline-none focus:border-primary/50 focus:bg-white transition-all duration-300"
                                />
                            </div>
                        </div>

                        {/* Password input */}
                        <div className="space-y-1">
                            <label className="text-xs sm:text-sm font-extrabold text-gray-400 uppercase tracking-widest">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-3.5 text-gray-400" size={18} />
                                <input
                                    type="password"
                                    placeholder="Minimal 6 karakter"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm sm:text-base font-semibold text-gray-700 focus:outline-none focus:border-primary/50 focus:bg-white transition-all duration-300"
                                />
                            </div>
                        </div>

                        {/* Confirm Password input */}
                        <div className="space-y-1">
                            <label className="text-xs sm:text-sm font-extrabold text-gray-400 uppercase tracking-widest">Konfirmasi Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-3.5 text-gray-400" size={18} />
                                <input
                                    type="password"
                                    placeholder="Ulangi password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-sm sm:text-base font-semibold text-gray-700 focus:outline-none focus:border-primary/50 focus:bg-white transition-all duration-300"
                                />
                            </div>
                        </div>

                        <Button
                            type="submit"
                            variant="primary"
                            fullWidth
                            loading={loading}
                            size="lg"
                            icon={ArrowRight}
                            iconPosition="right"
                        >
                            Daftar
                        </Button>
                    </form>

                    <div className="relative flex py-4 items-center">
                        <div className="flex-grow border-t border-gray-100"></div>
                        <span className="flex-shrink mx-4 text-gray-400 text-xs sm:text-sm font-bold uppercase tracking-wider">atau</span>
                        <div className="flex-grow border-t border-gray-100"></div>
                    </div>

                    <Button
                        variant="secondary"
                        fullWidth
                        onClick={handleGoogleLogin}
                        loading={googleLoading}
                    >
                        Daftar dengan Google
                    </Button>
                </Card>

                <p className="text-center text-xs sm:text-sm text-gray-500 font-semibold mt-6">
                    Sudah memiliki akun?{' '}
                    <Link to="/login" className="text-primary hover:text-primary-dark font-extrabold underline decoration-wavy decoration-emerald-200">
                        Masuk di Sini
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
