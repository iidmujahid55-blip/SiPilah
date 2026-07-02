import React from 'react';

const Button = ({
    children,
    onClick,
    type = 'button',
    variant = 'primary', // 'primary' | 'secondary' | 'danger' | 'ghost'
    size = 'md', // 'sm' | 'md' | 'lg'
    disabled = false,
    loading = false,
    fullWidth = false,
    icon: Icon = null,
    iconPosition = 'left'
}) => {
    const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-2xl transition-all duration-300 transform active:scale-95 focus:outline-none disabled:opacity-50 disabled:pointer-events-none';

    const variants = {
        primary: 'bg-primary hover:bg-primary-dark text-white shadow-md shadow-primary/20 hover:shadow-lg',
        secondary: 'bg-primary-light hover:bg-primary/20 text-primary-dark border border-primary/25',
        danger: 'bg-red-50 hover:bg-red-100 text-red-650 border border-red-200 text-red-600',
        ghost: 'bg-transparent hover:bg-gray-100 text-gray-600'
    };

    const sizes = {
        sm: 'px-3 py-1.5 text-xs',
        md: 'px-5 py-3 text-sm',
        lg: 'px-6 py-4 text-base'
    };

    const widthStyle = fullWidth ? 'w-full' : '';

    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled || loading}
            className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${widthStyle}`}
        >
            {loading && (
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
            )}

            {!loading && Icon && iconPosition === 'left' && (
                <span className="mr-2"><Icon size={size === 'sm' ? 16 : 18} /></span>
            )}

            <span>{children}</span>

            {!loading && Icon && iconPosition === 'right' && (
                <span className="ml-2"><Icon size={size === 'sm' ? 16 : 18} /></span>
            )}
        </button>
    );
};

export default Button;
