/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            colors: {
                background: '#0a0b1e',
                surface: '#0f1129',
                card: '#161b33',
                'card-hover': '#1c2240',
                border: 'rgba(255, 255, 255, 0.08)',
                'border-hover': 'rgba(255, 255, 255, 0.15)',
                primary: '#3b82f6',
                'primary-light': '#60a5fa',
                'primary-dark': '#2563eb',
                secondary: '#ef4444',
                'secondary-light': '#f87171',
                accent: '#06b6d4',
                'accent-light': '#22d3ee',
                success: '#10b981',
                warning: '#f59e0b',
                danger: '#ef4444',
                'text-primary': '#f1f5f9',
                'text-secondary': '#94a3b8',
                'text-muted': '#64748b',
            },
            animation: {
                'glow': 'glow 2s ease-in-out infinite alternate',
                'pulse-ring': 'pulse-ring 2.5s cubic-bezier(0.215, 0.61, 0.355, 1) infinite',
                'float': 'float 6s ease-in-out infinite',
                'slide-up': 'slide-up 0.6s ease-out',
                'fade-in': 'fade-in 0.5s ease-out',
                'scan-line': 'scan-line 4s linear infinite',
                'gradient-shift': 'gradient-shift 8s ease infinite',
            },
            keyframes: {
                glow: {
                    '0%': { boxShadow: '0 0 20px rgba(59, 130, 246, 0.15)' },
                    '100%': { boxShadow: '0 0 40px rgba(59, 130, 246, 0.3), 0 0 80px rgba(59, 130, 246, 0.1)' },
                },
                'pulse-ring': {
                    '0%': { transform: 'scale(0.95)', opacity: 1 },
                    '50%': { transform: 'scale(1)', opacity: 0.8 },
                    '100%': { transform: 'scale(0.95)', opacity: 1 },
                },
                float: {
                    '0%, 100%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-20px)' },
                },
                'slide-up': {
                    '0%': { transform: 'translateY(30px)', opacity: 0 },
                    '100%': { transform: 'translateY(0)', opacity: 1 },
                },
                'fade-in': {
                    '0%': { opacity: 0 },
                    '100%': { opacity: 1 },
                },
                'scan-line': {
                    '0%': { transform: 'translateY(-100%)' },
                    '100%': { transform: 'translateY(100%)' },
                },
                'gradient-shift': {
                    '0%, 100%': { backgroundPosition: '0% 50%' },
                    '50%': { backgroundPosition: '100% 50%' },
                },
            },
            backgroundImage: {
                'cyber-grid': 'linear-gradient(rgba(59, 130, 246, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(59, 130, 246, 0.03) 1px, transparent 1px)',
            },
            backgroundSize: {
                'cyber-grid': '60px 60px',
            },
        },
    },
    plugins: [],
}
