import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import {
    RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    AreaChart, Area,
} from 'recharts';
import {
    RefreshCw, AlertTriangle, Brain, TrendingUp, BarChart3,
    Layers, Zap,
} from 'lucide-react';
import GlassCard from '../components/GlassCard';
import RiskGauge from '../components/RiskGauge';

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="glass-card px-4 py-3 !rounded-lg">
            <p className="text-sm font-medium text-text-primary mb-1">{label}</p>
            {payload.map((p, i) => (
                <p key={i} className="text-xs" style={{ color: p.color }}>
                    {p.name}: {p.value}{typeof p.value === 'number' && p.value < 1 ? '' : '%'}
                </p>
            ))}
        </div>
    );
};

export default function DashboardPage() {
    const [risk, setRisk] = useState(null);
    const [psych, setPsych] = useState(null);
    const [recidivism, setRecidivism] = useState(null);
    const [classification, setClassification] = useState(null);
    const [featureImp, setFeatureImp] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchAll = async () => {
        setLoading(true);
        try {
            const [riskRes, psychRes, recidRes, classRes, featRes] = await Promise.all([
                axios.get('/api/risk-prediction'),
                axios.get('/api/psych-profile'),
                axios.get('/api/recidivism'),
                axios.get('/api/classification'),
                axios.get('/api/feature-importance'),
            ]);
            setRisk(riskRes.data);
            setPsych(
                Object.entries(psychRes.data).map(([trait, value]) => ({ trait, value, fullMark: 100 }))
            );
            setRecidivism(recidRes.data);
            setClassification(classRes.data);
            setFeatureImp(featRes.data);
        } catch (err) {
            console.error('Failed to fetch data:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAll();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-center">
                    <div className="w-12 h-12 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-text-secondary text-sm">Loading intelligence data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-text-primary">Intelligence Dashboard</h1>
                    <p className="text-sm text-text-muted mt-1">Real-time behavioral analysis and risk prediction</p>
                </div>
                <button
                    onClick={fetchAll}
                    className="btn-ghost flex items-center gap-2 text-sm !py-2.5 !px-4"
                >
                    <RefreshCw size={16} />
                    Refresh Analysis
                </button>
            </div>

            {/* Top Row: Risk + Psych */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Risk Score */}
                <GlassCard title="Risk Assessment" icon={AlertTriangle} delay={0}>
                    <div className="flex flex-col items-center">
                        <RiskGauge score={risk?.score || 0} size={240} />
                        <p className="text-sm text-text-secondary mt-4 text-center max-w-sm leading-relaxed">
                            {risk?.explanation}
                        </p>
                    </div>
                </GlassCard>

                {/* Psychological Profile */}
                <GlassCard title="Psychological Profile" icon={Brain} delay={0.1}>
                    <ResponsiveContainer width="100%" height={280}>
                        <RadarChart data={psych} cx="50%" cy="50%" outerRadius="70%">
                            <PolarGrid stroke="rgba(255,255,255,0.06)" />
                            <PolarAngleAxis
                                dataKey="trait"
                                tick={{ fill: '#94a3b8', fontSize: 11 }}
                            />
                            <PolarRadiusAxis
                                angle={90}
                                domain={[0, 100]}
                                tick={{ fill: '#64748b', fontSize: 10 }}
                            />
                            <Radar
                                name="Score"
                                dataKey="value"
                                stroke="#8b5cf6"
                                fill="#8b5cf6"
                                fillOpacity={0.2}
                                strokeWidth={2}
                            />
                        </RadarChart>
                    </ResponsiveContainer>
                </GlassCard>
            </div>

            {/* Middle Row: Classification + Recidivism */}
            <div className="grid lg:grid-cols-2 gap-6">
                {/* Crime Classification */}
                <GlassCard title="Crime Classification" icon={BarChart3} delay={0.2}>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={classification} layout="vertical" margin={{ left: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                            <XAxis type="number" tick={{ fill: '#64748b', fontSize: 11 }} />
                            <YAxis
                                dataKey="type"
                                type="category"
                                tick={{ fill: '#94a3b8', fontSize: 12 }}
                                width={80}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="value" name="Score" radius={[0, 6, 6, 0]} maxBarSize={30}>
                                {classification?.map((entry, i) => {
                                    const colors = ['#ef4444', '#f59e0b', '#8b5cf6', '#06b6d4'];
                                    return (
                                        <motion.rect
                                            key={i}
                                            fill={colors[i % colors.length]}
                                            initial={{ width: 0 }}
                                            animate={{ width: 'auto' }}
                                        />
                                    );
                                })}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </GlassCard>

                {/* Recidivism Forecast */}
                <GlassCard title="Recidivism Forecast" icon={TrendingUp} delay={0.3}>
                    <ResponsiveContainer width="100%" height={250}>
                        <AreaChart data={recidivism}>
                            <defs>
                                <linearGradient id="recidGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                            <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                            <Tooltip content={<CustomTooltip />} />
                            <Area
                                type="monotone"
                                dataKey="probability"
                                name="Probability"
                                stroke="#06b6d4"
                                strokeWidth={2}
                                fill="url(#recidGrad)"
                                dot={{ fill: '#06b6d4', r: 4, strokeWidth: 0 }}
                                activeDot={{ r: 6, fill: '#22d3ee', stroke: '#06b6d4', strokeWidth: 2 }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </GlassCard>
            </div>

            {/* Feature Importance (SHAP) */}
            <GlassCard title="Feature Importance (SHAP)" icon={Layers} delay={0.4}>
                <div className="space-y-3">
                    {featureImp?.map((f, i) => {
                        const isPositive = f.impact >= 0;
                        const width = Math.abs(f.impact) * 100 * 2.5; // scale for visibility
                        return (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.5 + i * 0.1 }}
                                className="flex items-center gap-4"
                            >
                                <span className="text-sm text-text-secondary w-40 flex-shrink-0">{f.feature}</span>
                                <div className="flex-1 flex items-center gap-2">
                                    <div className="flex-1 h-6 bg-white/5 rounded-full overflow-hidden relative">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${Math.min(width, 100)}%` }}
                                            transition={{ duration: 1, delay: 0.6 + i * 0.1 }}
                                            className={`h-full rounded-full ${isPositive ? 'bg-red-500/70' : 'bg-emerald-500/70'}`}
                                        />
                                    </div>
                                    <span className={`text-xs font-mono w-12 text-right ${isPositive ? 'text-red-400' : 'text-emerald-400'}`}>
                                        {isPositive ? '+' : ''}{(f.impact * 100).toFixed(0)}%
                                    </span>
                                </div>
                            </motion.div>
                        );
                    })}
                    <div className="flex items-center gap-6 mt-4 pt-4 border-t border-border">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-red-500/70" />
                            <span className="text-xs text-text-muted">Increases Risk</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
                            <span className="text-xs text-text-muted">Decreases Risk</span>
                        </div>
                    </div>
                </div>
            </GlassCard>
        </div>
    );
}
