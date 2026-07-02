/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    light: '#e8f5e9',
                    DEFAULT: '#4CAF50',
                    dark: '#388E3C',
                    pastel: '#e8f5e9',
                },
                secondary: {
                    blue: '#2196F3',
                    purple: '#9C27B0',
                    orange: '#FF9800',
                    yellow: '#FFEB3B',
                    red: '#F44336'
                }
            },
            boxShadow: {
                'premium': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
                'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.05)',
            }
        },
    },
    plugins: [],
}
