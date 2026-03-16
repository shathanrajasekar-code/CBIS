import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import {
    RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    AreaChart, Area,
} from 'recharts';
import {
    ArrowLeft, AlertTriangle, Brain, TrendingUp, BarChart3,
    Layers, MapPin, Calendar, UserCheck, Shield, Clock,
    Lightbulb, ChevronDown, ChevronUp, RefreshCw,
} from 'lucide-react';
import GlassCard from '../components/GlassCard';
import RiskGauge from '../components/RiskGauge';

const priorityColors = {
    CRITICAL: { bg: 'bg-red-500/15', text: 'text-red-400', border: 'border-red-500/20', dot: 'bg-red-400' },
    HIGH: { bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/20', dot: 'bg-amber-400' },
    MEDIUM: { bg: 'bg-blue-500/15', text: 'text-blue-400', border: 'border-blue-500/20', dot: 'bg-blue-400' },
    LOW: { bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/20', dot: 'bg-emerald-400' },
};

const statusColors = {
    'Under Surveillance': 'status-badge-warning',
    'Incarcerated': 'status-badge-danger',
    'On Parole': 'status-badge-success',
    'Released': 'status-badge-success',
    'Under Investigation': 'status-badge-warning',
};

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="glass-card px-4 py-3 !rounded-lg">
            <p className="text-sm font-medium text-text-primary mb-1">{label}</p>
            {payload.map((p, i) => (
                <p key={i} className="text-xs" style={{ color: p.color }}>
                    {p.name}: {p.value}%
                </p>
            ))}
        </div>
    );
};

export default function CaseDetailPage() {
    const { caseId } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [expandedSolutions, setExpandedSolutions] = useState(true);

    const fetchCase = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await axios.get(`/api/cases/${caseId}`);
            setData(res.data);
        } catch (err) {
            setError(err.response?.status === 404 ? 'Case not found' : 'Failed to load case data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCase();
    }, [caseId]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-center">
                    <div className="w-12 h-12 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-text-secondary text-sm">Loading case intelligence...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-center">
                    <AlertTriangle size={48} className="text-danger mx-auto mb-4" />
                    <p className="text-text-primary text-lg font-semibold mb-2">{error}</p>
                    <Link to="/cases" className="btn-ghost text-sm">← Back to Cases</Link>
                </div>
            </div>
        );
    }

    const { criminal, analysis } = data;
    const psychData = Object.entries(analysis.psych_profile).map(([trait, value]) => ({ trait, value, fullMark: 100 }));

    return (
        <div className="space-y-6">
            {/* Back + Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4">
                    <Link to="/cases" className="p-2 rounded-xl bg-card/50 border border-border hover:border-primary/30 transition-all">
                        <ArrowLeft size={18} className="text-text-secondary" />
                    </Link>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-bold text-text-primary">{criminal.name}</h1>
                            <span className={statusColors[criminal.status] || 'status-badge-warning'}>
                                {criminal.status}
                            </span>
                        </div>
                        <div className="flex items-center gap-4 mt-1 text-xs text-text-muted">
                            <span className="font-mono">{criminal.id}</span>
                            <span className="flex items-center gap-1"><MapPin size={11} /> {criminal.location}</span>
                            <span>{criminal.age} yrs · {criminal.gender}</span>
                        </div>
                    </div>
                </div>
                <button onClick={fetchCase} className="btn-ghost flex items-center gap-2 text-sm !py-2.5 !px-4">
                    <RefreshCw size={16} />
                    Re-Analyze
                </button>
            </div>

            {/* Criminal Info Bar */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-5 !hover:transform-none"
            >
                <div className="grid md:grid-cols-3 gap-4">
                    <div>
                        <p className="text-[10px] text-text-muted uppercase tracking-wider mb-2">Description</p>
                        <p className="text-sm text-text-secondary leading-relaxed">{criminal.description}</p>
                    </div>
                    <div>
                        <p className="text-[10px] text-text-muted uppercase tracking-wider mb-2">Criminal History</p>
                        <ul className="space-y-1.5">
                            {criminal.criminal_history.map((h, i) => (
                                <li key={i} className="flex items-center gap-2 text-xs text-text-secondary">
                                    <div className="w-1.5 h-1.5 rounded-full bg-danger/60 flex-shrink-0" />
                                    {h}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 rounded-xl bg-card/50 border border-border text-center">
                            <UserCheck size={16} className="text-primary mx-auto mb-1" />
                            <div className="text-xl font-bold font-mono text-text-primary">{criminal.known_associates}</div>
                            <div className="text-[10px] text-text-muted">Associates</div>
                        </div>
                        <div className="p-3 rounded-xl bg-card/50 border border-border text-center">
                            <AlertTriangle size={16} className="text-danger mx-auto mb-1" />
                            <div className="text-xl font-bold font-mono text-text-primary">{criminal.criminal_history.length}</div>
                            <div className="text-[10px] text-text-muted">Incidents</div>
                        </div>
                        <div className="p-3 rounded-xl bg-card/50 border border-border text-center col-span-2">
                            <Calendar size={16} className="text-accent mx-auto mb-1" />
                            <div className="text-sm font-medium font-mono text-text-primary">{criminal.last_incident}</div>
                            <div className="text-[10px] text-text-muted">Last Incident</div>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Risk + Psych */}
            <div className="grid lg:grid-cols-2 gap-6">
                <GlassCard title="Risk Assessment" icon={AlertTriangle} delay={0.1}>
                    <div className="flex flex-col items-center">
                        <RiskGauge score={analysis.risk.score} size={240} />
                        <p className="text-sm text-text-secondary mt-4 text-center leading-relaxed">
                            {analysis.risk.explanation}
                        </p>
                    </div>
                </GlassCard>

                <GlassCard title="Psychological Profile" icon={Brain} delay={0.15}>
                    <ResponsiveContainer width="100%" height={280}>
                        <RadarChart data={psychData} cx="50%" cy="50%" outerRadius="70%">
                            <PolarGrid stroke="rgba(255,255,255,0.06)" />
                            <PolarAngleAxis dataKey="trait" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                            <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} />
                            <Radar name="Score" dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.2} strokeWidth={2} />
                        </RadarChart>
                    </ResponsiveContainer>
                </GlassCard>
            </div>

            {/* Classification + Recidivism */}
            <div className="grid lg:grid-cols-2 gap-6">
                <GlassCard title="Crime Classification" icon={BarChart3} delay={0.2}>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={analysis.classification} layout="vertical" margin={{ left: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                            <XAxis type="number" tick={{ fill: '#64748b', fontSize: 11 }} />
                            <YAxis dataKey="type" type="category" tick={{ fill: '#94a3b8', fontSize: 12 }} width={80} />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="value" name="Score" radius={[0, 6, 6, 0]} maxBarSize={28}>
                                {analysis.classification?.map((entry, i) => {
                                    const colors = ['#ef4444', '#f59e0b', '#8b5cf6', '#06b6d4'];
                                    return <rect key={i} fill={colors[i % colors.length]} />;
                                })}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </GlassCard>

                <GlassCard title="Recidivism Forecast" icon={TrendingUp} delay={0.25}>
                    <ResponsiveContainer width="100%" height={220}>
                        <AreaChart data={analysis.recidivism}>
                            <defs>
                                <linearGradient id="caseRecidGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                            <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                            <Tooltip content={<CustomTooltip />} />
                            <Area
                                type="monotone" dataKey="probability" name="Probability"
                                stroke="#06b6d4" strokeWidth={2} fill="url(#caseRecidGrad)"
                                dot={{ fill: '#06b6d4', r: 4, strokeWidth: 0 }}
                                activeDot={{ r: 6, fill: '#22d3ee', stroke: '#06b6d4', strokeWidth: 2 }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </GlassCard>
            </div>

            {/* Feature Importance */}
            <GlassCard title="Feature Importance (SHAP)" icon={Layers} delay={0.3}>
                <div className="space-y-3">
                    {analysis.feature_importance?.map((f, i) => {
                        const isPositive = f.impact >= 0;
                        const width = Math.abs(f.impact) * 100 * 2.5;
                        return (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.4 + i * 0.08 }}
                                className="flex items-center gap-4"
                            >
                                <span className="text-sm text-text-secondary w-40 flex-shrink-0">{f.feature}</span>
                                <div className="flex-1 h-5 bg-white/5 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${Math.min(width, 100)}%` }}
                                        transition={{ duration: 0.8, delay: 0.5 + i * 0.08 }}
                                        className={`h-full rounded-full ${isPositive ? 'bg-red-500/60' : 'bg-emerald-500/60'}`}
                                    />
                                </div>
                                <span className={`text-xs font-mono w-12 text-right ${isPositive ? 'text-red-400' : 'text-emerald-400'}`}>
                                    {isPositive ? '+' : ''}{(f.impact * 100).toFixed(0)}%
                                </span>
                            </motion.div>
                        );
                    })}
                </div>
            </GlassCard>

            {/* Solutions & Recommendations */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="glass-card overflow-hidden !hover:transform-none"
            >
                <button
                    onClick={() => setExpandedSolutions(!expandedSolutions)}
                    className="w-full flex items-center justify-between p-6 text-left"
                >
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-success/10 text-success">
                            <Lightbulb size={20} />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-text-primary">AI Solutions & Recommendations</h3>
                            <p className="text-xs text-text-muted mt-0.5">{analysis.solutions?.length || 0} recommendations generated</p>
                        </div>
                    </div>
                    {expandedSolutions ? <ChevronUp size={18} className="text-text-muted" /> : <ChevronDown size={18} className="text-text-muted" />}
                </button>

                {expandedSolutions && (
                    <div className="px-6 pb-6 space-y-3">
                        {analysis.solutions?.map((sol, i) => {
                            const p = priorityColors[sol.priority] || priorityColors.MEDIUM;
                            return (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.5 + i * 0.06 }}
                                    className={`p-4 rounded-xl border ${p.border} ${p.bg}`}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className={`w-2 h-2 rounded-full ${p.dot} mt-1.5 flex-shrink-0`} />
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className={`text-xs font-bold ${p.text} tracking-wider`}>{sol.priority}</span>
                                                <span className="text-[10px] text-text-muted">· {sol.category}</span>
                                            </div>
                                            <h4 className="text-sm font-semibold text-text-primary mb-1">{sol.title}</h4>
                                            <p className="text-xs text-text-secondary leading-relaxed">{sol.description}</p>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </motion.div>
        </div>
    );
}
