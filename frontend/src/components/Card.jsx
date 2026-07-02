import React from 'react';

const Card = ({
    children,
    onClick,
    hoverable = false,
    className = '',
    padding = 'p-5'
}) => {
    const baseStyle = 'bg-white rounded-3xl border border-gray-100/80 shadow-premium transition-all duration-300';
    const hoverStyle = hoverable ? 'hover:-translate-y-1 hover:shadow-lg cursor-pointer active:scale-[0.98]' : '';

    return (
        <div
            onClick={onClick}
            className={`${baseStyle} ${hoverStyle} ${padding} ${className}`}
        >
            {children}
        </div>
    );
};

export default Card;
