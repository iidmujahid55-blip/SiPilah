import React, { useState, useRef, useContext } from 'react';
import { Camera, Upload, AlertCircle, Info, CheckCircle2, Award, Sparkles } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import Header from '../components/Header';
import Card from '../components/Card';
import Button from '../components/Button';

const Scan = () => {
    const { updateUserLocally } = useContext(AuthContext);

    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [scanning, setScanning] = useState(false);
    const [result, setResult] = useState(null);
    const [errorMsg, setErrorMsg] = useState('');

    const fileInputRef = useRef(null);

    // Quick preset items for testing/mocking scan
    const sampleItems = [
        { label: 'Botol Aqua Plastik', filename: 'aqua_botol_plastik.jpg' },
        { label: 'Sisa Kulit Apel', filename: 'kulit_apel_organik.png' },
        { label: 'Baterai Bekas ABC', filename: 'baterai_b3_electronic.jpg' },
        { label: 'Styrofoam Bekas Makanan', filename: 'styrofoam_residu.png' }
    ];

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            processSelectedFile(file);
        }
    };

    const processSelectedFile = (file) => {
        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
        setResult(null);
        setErrorMsg('');
    };

    // Helper to generate a mock file from presets for quick testing
    const handlePresetSelect = (preset) => {
        setErrorMsg('');
        const dummyBlob = new Blob(['dummy content'], { type: 'image/jpeg' });
        const dummyFile = new File([dummyBlob], preset.filename, { type: 'image/jpeg' });
        processSelectedFile(dummyFile);
    };

    const uploadAndClassify = async () => {
        if (!selectedFile) {
            setErrorMsg('Pilih atau ambil foto sampah terlebih dahulu');
            return;
        }

        setScanning(true);
        setErrorMsg('');

        const formData = new FormData();
        formData.append('image', selectedFile);

        try {
            const res = await api.post('/scan', formData);
            if (res.success) {
                setResult(res.data);

                // Update points, level, accuracy, and co2_saved in local state
                // Points got added by res.data.pointsEarned
                const localUser = JSON.parse(localStorage.getItem('sipilah_user') || '{}');
                const updatedPoints = (localUser.points || 0) + res.data.pointsEarned;
                const updatedCo2 = (parseFloat(localUser.co2_saved) || 0.0) + res.data.co2Saved;
                const newLevel = res.data.levelUp || localUser.level || 1;

                updateUserLocally({
                    points: updatedPoints,
                    co2_saved: updatedCo2,
                    level: newLevel
                });
            } else {
                setErrorMsg(res.message || 'Gagal mengevaluasi foto');
            }
        } catch (err) {
            console.error(err);
            setErrorMsg('Koneksi server gagal. Mengalihkan ke klasifikasi simulasi...');

            // Fallback classification if backend fails
            setTimeout(() => {
                const mockRes = {
                    itemName: selectedFile.name.toLowerCase().includes('apel')
                        ? 'Sisa Makanan / Bahan Organik'
                        : selectedFile.name.toLowerCase().includes('baterai')
                            ? 'Sampah B3 Elektronik'
                            : selectedFile.name.toLowerCase().includes('styrofoam')
                                ? 'Residu / Styrofoam'
                                : 'Botol Plastik / Wadah Daur Ulang',
                    category: selectedFile.name.toLowerCase().includes('apel')
                        ? 'Organic'
                        : selectedFile.name.toLowerCase().includes('baterai')
                            ? 'Hazardous'
                            : selectedFile.name.toLowerCase().includes('styrofoam')
                                ? 'Non-Recyclable'
                                : 'Recyclable',
                    confidence: 0.93,
                    pointsEarned: selectedFile.name.toLowerCase().includes('apel')
                        ? 10
                        : selectedFile.name.toLowerCase().includes('baterai')
                            ? 20
                            : selectedFile.name.toLowerCase().includes('styrofoam')
                                ? 5
                                : 15,
                    co2Saved: 0.25,
                    imageUrl: previewUrl,
                    levelUp: null
                };
                setResult(mockRes);
                setScanning(false);
            }, 1500);
            return;
        } finally {
            setScanning(false);
        }
    };

    const handleScanAgain = () => {
        setSelectedFile(null);
        setPreviewUrl(null);
        setResult(null);
        setErrorMsg('');
    };

    const categoryBadgeColors = {
        'Organic': 'bg-green-100 text-green-700 border-green-200',
        'Recyclable': 'bg-blue-105 bg-blue-100 text-blue-700 border-blue-200',
        'Hazardous': 'bg-purple-100 text-purple-700 border-purple-200',
        'Non-Recyclable': 'bg-red-100 text-red-700 border-red-200'
    };

    return (
        <div className="flex-1 bg-gray-950 text-white flex flex-col min-h-screen">

            <Header
                title="Pindai Sampah (AI)"
                bgColor="bg-gray-900 border-b border-gray-800"
                showBack
                backTo="/home"
            />

            <div className="flex-1 px-5 mt-5 pb-8 flex flex-col justify-between">

                {/* Core scan box workspace */}
                <div className="flex-1 flex flex-col justify-center items-center">

                    {/* Scanning frame chassis */}
                    <div className="relative w-72 h-72 rounded-[32px] overflow-hidden border-2 border-dashed border-gray-700 bg-gray-900 flex items-center justify-center shadow-2xl">

                        {/* Outline Active corners */}
                        <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-2xl"></div>
                        <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-2xl"></div>
                        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-2xl"></div>
                        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-2xl"></div>

                        {/* Display status */}
                        {!previewUrl ? (
                            <div className="flex flex-col items-center p-6 text-center space-y-3">
                                <Camera size={44} className="text-gray-600 animate-pulse" />
                                <div>
                                    <span className="block text-xs font-bold text-gray-500 uppercase tracking-widest">Kamera Siap</span>
                                    <p className="text-[11px] text-gray-400 mt-2 max-w-[200px]">Position waste item inside this frame for scanning.</p>
                                </div>
                            </div>
                        ) : (
                            <div className="relative w-full h-full">
                                <img
                                    src={previewUrl}
                                    alt="Waste preview"
                                    className="w-full h-full object-cover"
                                />

                                {/* Laser scan line anim */}
                                {scanning && (
                                    <div className="absolute inset-x-0 h-1 bg-primary shadow-lg shadow-primary/80 top-0 animate-[scan_2s_infinite]"></div>
                                )}
                            </div>
                        )}
                    </div>

                    <style dangerouslySetInnerHTML={{
                        __html: `
            @keyframes scan {
              0% { top: 0%; }
              50% { top: 100%; }
              100% { top: 0%; }
            }
          `}} />

                    {/* Quick info and presets row on desktop, stacked on mobile */}
                    {!previewUrl && (
                        <div className="mt-6 flex flex-col md:flex-row gap-4 w-full max-w-xl">
                            {/* Quick tips panel */}
                            <div className="bg-gray-900/60 border border-gray-800 rounded-3xl p-4 flex-1">
                                <div className="flex items-start space-x-2">
                                    <Info size={16} className="text-primary mt-0.5 flex-shrink-0" />
                                    <div className="text-xs">
                                        <span className="font-extrabold text-gray-200">Tips Pengambilan Foto:</span>
                                        <ul className="list-disc pl-4 space-y-1 mt-1.5 text-gray-400 font-semibold leading-relaxed">
                                            <li>Pencahayaan cukup terang.</li>
                                            <li>Satu objek sampah per foto.</li>
                                            <li>Kamera fokus dan stabil.</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            {/* Presets testing block */}
                            <div className="flex-1">
                                <div className="flex items-center space-x-1.5 mb-2">
                                    <Sparkles size={13} className="text-amber-500" />
                                    <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Preset Cepat (Simulasi Testing):</span>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    {sampleItems.map((item, id) => (
                                        <button
                                            key={id}
                                            onClick={() => handlePresetSelect(item)}
                                            className="text-[11px] bg-gray-900 hover:bg-gray-850 border border-gray-800 rounded-xl p-2 font-bold text-left text-gray-300 transition-all hover:border-primary/50 truncate animate-hover"
                                        >
                                            {item.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {errorMsg && (
                    <div className="bg-red-950/40 border border-red-900 text-red-400 p-3 rounded-2xl flex items-center space-x-2 text-xs font-bold my-4 max-w-md mx-auto w-full">
                        <AlertCircle size={15} />
                        <span>{errorMsg}</span>
                    </div>
                )}

                {/* Buttons drawer */}
                <div className="mt-6 flex flex-col space-y-3 max-w-md mx-auto w-full">

                    <input
                        type="file"
                        accept="image/*"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                    />

                    {!previewUrl ? (
                        <div className="grid grid-cols-2 gap-3">
                            <Button
                                variant="primary"
                                icon={Camera}
                                onClick={() => fileInputRef.current.click()}
                            >
                                Ambil Foto
                            </Button>
                            <Button
                                variant="secondary"
                                icon={Upload}
                                onClick={() => fileInputRef.current.click()}
                                className="bg-gray-900 border-gray-800 text-gray-300 hover:bg-gray-850"
                            >
                                Galeri Foto
                            </Button>
                        </div>
                    ) : !result ? (
                        <div className="grid grid-cols-2 gap-3">
                            <Button
                                variant="primary"
                                onClick={uploadAndClassify}
                                loading={scanning}
                            >
                                Mulai Klasifikasi
                            </Button>
                            <Button
                                variant="secondary"
                                onClick={handleScanAgain}
                                className="bg-gray-900 border-gray-800 text-gray-300 hover:bg-gray-850"
                            >
                                Ganti Foto
                            </Button>
                        </div>
                    ) : (
                        <Button
                            variant="primary"
                            onClick={handleScanAgain}
                        >
                            Scan Sampah Lain
                        </Button>
                    )}

                </div>

            </div>

            {/* Result dialog modal */}
            {result && (
                <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-6 animate-fade-in">
                    <div className="bg-white text-gray-800 rounded-[35px] max-w-sm w-full p-6 shadow-2xl relative border border-gray-100 transform scale-100 transition-all duration-300">

                        {/* Header decor */}
                        <div className="flex justify-center -mt-14 mb-4">
                            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center border-4 border-white shadow-lg text-white">
                                <CheckCircle2 size={30} className="stroke-[2.5]" />
                            </div>
                        </div>

                        <div className="text-center">
                            <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Identifikasi AI Sukses</h3>
                            <h2 className="text-xl font-black text-gray-800 mt-1">{result.itemName}</h2>

                            <div className="flex justify-center space-x-1.5 mt-3">
                                <span className={`text-[10px] font-bold px-3 py-1 rounded-full border ${categoryBadgeColors[result.category] || 'bg-gray-50 border-gray-150 text-gray-500'}`}>
                                    {result.category}
                                </span>
                                <span className="text-[10px] font-bold bg-gray-50 text-gray-500 px-3 py-1 rounded-full border border-gray-150">
                                    Confidence: {Math.round(result.confidence * 100)}%
                                </span>
                            </div>
                        </div>

                        {/* Points card details */}
                        <div className="bg-green-50/50 rounded-2xl p-4.5 my-5 border border-green-100 flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <div className="p-2 bg-primary/10 rounded-xl text-primary">
                                    <Award size={20} className="stroke-[2.5]" />
                                </div>
                                <div>
                                    <span className="text-xs text-gray-400 font-bold block leading-none">Poin Didapat</span>
                                    <span className="text-lg font-black text-primary-dark mt-1 block">+{result.pointsEarned} Poin</span>
                                </div>
                            </div>
                            <div className="text-right border-l border-green-100 pl-4">
                                <span className="text-[10px] text-gray-400 font-bold block leading-none">CO₂ Offset</span>
                                <span className="text-xs font-extrabold text-emerald-600 mt-1.5 block">-{result.co2Saved} kg</span>
                            </div>
                        </div>

                        {/* Level up celebration alerts */}
                        {result.levelUp && (
                            <div className="flex items-start space-x-2.5 bg-yellow-50 text-yellow-805 text-yellow-700 border border-yellow-104 border-yellow-100 p-3 rounded-2xl text-[11px] font-bold mb-5 animate-pulse">
                                <Sparkles size={16} className="flex-shrink-0 text-yellow-600" />
                                <div>
                                    <span>Level Up! Selamat naik ke Warrior Level {result.levelUp}! 🎉</span>
                                </div>
                            </div>
                        )}

                        <Button
                            variant="primary"
                            fullWidth
                            onClick={() => setResult(null)}
                            size="lg"
                        >
                            Simpan & Lanjutkan
                        </Button>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Scan;
