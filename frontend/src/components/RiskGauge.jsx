import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export default function RiskGauge({ score = 0, size = 200 }) {
    const [animatedScore, setAnimatedScore] = useState(0);

    useEffect(() => {
        const timeout = setTimeout(() => setAnimatedScore(score), 300);
        return () => clearTimeout(timeout);
    }, [score]);

    const radius = (size - 30) / 2;
    const circumference = Math.PI * radius; // half circle
    const progress = (animatedScore / 100) * circumference;
    const center = size / 2;

    const getColor = (val) => {
        if (val <= 30) return { color: '#10b981', label: 'LOW RISK', glow: 'rgba(16, 185, 129, 0.3)' };
        if (val <= 70) return { color: '#f59e0b', label: 'MEDIUM RISK', glow: 'rgba(245, 158, 11, 0.3)' };
        return { color: '#ef4444', label: 'HIGH RISK', glow: 'rgba(239, 68, 68, 0.3)' };
    };

    const { color, label, glow } = getColor(animatedScore);

    return (
        <div className="flex flex-col items-center">
            <svg width={size} height={size * 0.65} viewBox={`0 0 ${size} ${size * 0.65}`}>
                {/* Background arc */}
                <path
                    d={`M 15 ${center * 0.9} A ${radius} ${radius} 0 0 1 ${size - 15} ${center * 0.9}`}
                    fill="none"
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth="12"
                    strokeLinecap="round"
                />
                {/* Animated progress arc */}
                <motion.path
                    d={`M 15 ${center * 0.9} A ${radius} ${radius} 0 0 1 ${size - 15} ${center * 0.9}`}
                    fill="none"
                    stroke={color}
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: circumference - progress }}
                    transition={{ duration: 1.5, ease: 'easeInOut' }}
                    style={{ filter: `drop-shadow(0 0 8px ${glow})` }}
                />
                {/* Score text */}
                <text
                    x={center}
                    y={center * 0.7}
                    textAnchor="middle"
                    className="fill-white font-mono"
                    fontSize="36"
                    fontWeight="700"
                >
                    {Math.round(animatedScore)}
                </text>
                <text
                    x={center}
                    y={center * 0.7 + 22}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="11"
                    fontWeight="500"
                    letterSpacing="2"
                >
                    / 100
                </text>
            </svg>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="mt-1 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest"
                style={{
                    backgroundColor: `${color}15`,
                    color: color,
                    border: `1px solid ${color}30`,
                }}
            >
                {label}
            </motion.div>
        </div>
    );
}
