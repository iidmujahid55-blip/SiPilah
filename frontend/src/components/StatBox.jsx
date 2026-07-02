import React from 'react';

const StatBox = ({
    title,
    value,
    icon: Icon,
    colorClass = 'text-primary bg-primary/10',
    description = ''
}) => {
    return (
        <div className="bg-white border border-gray-105/90 rounded-3xl p-5 shadow-premium flex items-center space-x-4">
            <div className={`p-3 rounded-2xl ${colorClass}`}>
                <Icon size={24} className="stroke-[2.5]" />
            </div>
            <div className="flex-1 min-w-0">
                <span className="block text-[11px] font-semibold text-gray-400 uppercase tracking-widest">{title}</span>
                <span className="block text-xl font-extrabold text-gray-800 mt-0.5">{value}</span>
                {description && (
                    <span className="block text-[10px] text-gray-400 mt-0.5 mt-0.5 truncate">{description}</span>
                )}
            </div>
        </div>
    );
};

export default StatBox;
