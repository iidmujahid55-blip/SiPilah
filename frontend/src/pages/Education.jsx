import React, { useState, useEffect } from 'react';
import api from '../api';
import Header from '../components/Header';
import ArticleCard from '../components/ArticleCard';

const Education = () => {
    const [articles, setArticles] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [selectedArticle, setSelectedArticle] = useState(null);

    useEffect(() => {
        const fetchArticles = async () => {
            setLoading(true);
            try {
                const res = await api.get(`/education/articles${search ? `?search=${search}` : ''}`);
                if (res.success) setArticles(res.data);
            } catch (err) {
                console.error('Failed to load articles:', err);
                setArticles([
                    { id: 1, title: 'Panduan Memulai Komposting di Rumah', category: 'Composting', summary: 'Pelajari teknik dasar komposting untuk mengolah sampah organik menjadi pupuk di rumah.', content: 'Komposting adalah proses alami menguraikan bahan organik menjadi pupuk yang berguna...', read_time: '5 min', author: 'SiPilah Tim' },
                    { id: 2, title: 'Mengenal Simbol Daur Ulang pada Kemasan', category: 'Recycling Guide', summary: 'Pahami jenis-jenis simbol segitiga pada plastik agar lebih mudah memilah sampah.', content: 'Simbol segitiga dengan angka 1 hingga 7 pada kemasan plastik...', read_time: '4 min', author: 'SiPilah Tim' },
                    { id: 3, title: 'Bahaya E-Waste dan Cara Aman Membuangnya', category: 'E-Waste', summary: 'Sampah elektronik mengandung logam berat berbahaya. Kenali cara penanganan yang tepat.', content: 'Perangkat elektronik yang sudah tidak digunakan...', read_time: '6 min', author: 'SiPilah Tim' },
                    { id: 4, title: 'Tips Mengurangi Sampah Plastik Sekali Pakai', category: 'Zero Waste', summary: 'Langkah sederhana untuk mengurangi penggunaan plastik sekali pakai setiap hari.', content: 'Indonesia menjadi salah satu kontributor sampah plastik terbesar...', read_time: '3 min', author: 'SiPilah Tim' }
                ]);
            } finally {
                setLoading(false);
            }
        };
        fetchArticles();
    }, [search]);

    return (
        <div className="flex-1 bg-gray-50/30">
            <Header title="Edukasi Lingkungan" bgColor="bg-orange-500" showBack backTo="/profile" />

            <div className="max-w-5xl mx-auto w-full px-5 md:px-8 mt-5 space-y-4 pb-8">
                <input
                    type="text"
                    placeholder="Cari artikel..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-gray-100 rounded-2xl text-sm font-semibold text-gray-700 focus:outline-none focus:border-orange-300 transition-all duration-300 shadow-premium"
                />

                {loading ? (
                    <div className="flex justify-center py-10"><div className="h-6 w-6 animate-spin rounded-full border-2 border-orange-500 border-t-transparent"></div></div>
                ) : articles.length === 0 ? (
                    <div className="text-center py-10 text-sm font-medium text-gray-400">Tidak ada artikel ditemukan.</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {articles.map(a => (
                            <ArticleCard key={a.id} article={a} onClick={() => setSelectedArticle(a)} />
                        ))}
                    </div>
                )}
            </div>

            {/* Article Detail Modal */}
            {selectedArticle && (
                <div className="fixed inset-0 z-50 bg-black/80 flex items-end md:items-center justify-center p-0 md:p-6 animate-fade-in">
                    <div className="bg-white rounded-t-[32px] md:rounded-[32px] max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 md:p-8 shadow-2xl relative">
                        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5 md:hidden" />
                        <span className="text-[10px] font-bold text-orange-500 uppercase tracking-widest">{selectedArticle.category}</span>
                        <h2 className="text-lg md:text-xl font-black text-gray-805 mt-1">{selectedArticle.title}</h2>
                        <div className="flex items-center space-x-2 text-xs text-gray-405 font-semibold mt-2 mb-4">
                            <span>{selectedArticle.author}</span>
                            <span>•</span>
                            <span>{selectedArticle.read_time}</span>
                        </div>
                        <div className="text-sm text-gray-600 font-medium leading-relaxed whitespace-pre-line border-t border-gray-50 pt-4">
                            {selectedArticle.content || selectedArticle.summary}
                        </div>
                        <button
                            onClick={() => setSelectedArticle(null)}
                            className="w-full mt-6 bg-orange-505 bg-orange-500 text-white font-bold py-3.5 rounded-2xl hover:bg-orange-600 transition-all duration-200"
                        >
                            Tutup Artikel
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Education;
