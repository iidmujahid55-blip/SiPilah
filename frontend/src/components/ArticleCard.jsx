import React from 'react';
import { BookOpen, Clock, ChevronRight } from 'lucide-react';
import Card from './Card';

const ArticleCard = ({ article, onClick }) => {
    const { id, title, category, summary, read_time } = article;

    const categoryTags = {
        'Composting': 'bg-amber-50 text-amber-705 text-amber-700 border-amber-100',
        'Recycling Guide': 'bg-blue-50 text-blue-600 border-blue-105 border-blue-100',
        'E-Waste': 'bg-purple-50 text-purple-600 border-purple-100',
        'Zero Waste': 'bg-green-50 text-green-600 border-green-100'
    };

    const tagClass = categoryTags[category] || 'bg-gray-50 text-gray-600 border-gray-150';

    return (
        <Card hoverable onClick={onClick} className="mb-4" padding="p-4.5">
            <div className="flex justify-between items-start space-x-2">
                <span className={`inline-block text-[9px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${tagClass}`}>
                    {category}
                </span>
                <div className="flex items-center space-x-1 text-gray-400 text-[10px] font-bold">
                    <Clock size={11} />
                    <span>{read_time}</span>
                </div>
            </div>

            <h3 className="font-extrabold text-gray-800 text-sm mt-2.5 leading-snug hover:text-primary transition-all duration-200">
                {title}
            </h3>

            <p className="text-xs text-gray-500 font-medium mt-1.5 line-clamp-2 leading-relaxed">
                {summary}
            </p>

            <div className="mt-4 pt-2.5 border-t border-gray-50 flex items-center justify-between text-primary font-bold text-xs">
                <div className="flex items-center space-x-1.5">
                    <BookOpen size={13} className="stroke-[2.5]" />
                    <span>Baca Selengkapnya</span>
                </div>
                <ChevronRight size={14} className="stroke-[3] transform group-hover:translate-x-1 transition-transform" />
            </div>
        </Card>
    );
};

export default ArticleCard;
