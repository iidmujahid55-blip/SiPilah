import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const Header = ({ title, showBack = false, backTo = -1, rightElement = null, bgColor = 'bg-primary' }) => {
    const navigate = useNavigate();

    const handleBack = () => {
        if (typeof backTo === 'string') {
            navigate(backTo);
        } else {
            navigate(-1);
        }
    };

    return (
        <header className={`${bgColor} text-white px-6 pt-7 pb-6 rounded-b-[32px] shadow-lg sticky top-0 z-30 transition-all duration-300`}>
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    {showBack && (
                        <button
                            onClick={handleBack}
                            className="p-1 rounded-xl bg-white/20 hover:bg-white/30 transition-all duration-200"
                            aria-label="Back"
                        >
                            <ArrowLeft size={20} className="stroke-[2.5]" />
                        </button>
                    )}
                    <h1 className="text-xl font-bold tracking-tight">{title}</h1>
                </div>
                {rightElement && (
                    <div className="flex items-center">
                        {rightElement}
                    </div>
                )}
            </div>
        </header>
    );
};

export default Header;
