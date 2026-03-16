import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import {
    FileText, Download, Loader2,
    AlertTriangle, Brain, TrendingUp, BarChart3, Shield, Clock,
    Users, ChevronDown, X, MapPin, Lightbulb, Search,
} from 'lucide-react';
import GlassCard from '../components/GlassCard';

const reportTypes = [
    { value: 'risk', label: 'Risk Assessment', icon: AlertTriangle, color: '#ef4444' },
    { value: 'psych', label: 'Psychological Profile', icon: Brain, color: '#8b5cf6' },
    { value: 'full', label: 'Full Analysis Report', icon: Shield, color: '#3b82f6' },
];

const getRiskColor = (score) => {
    if (score <= 30) return 'text-emerald-400';
    if (score <= 70) return 'text-amber-400';
    return 'text-red-400';
};

const getRiskBg = (score) => {
    if (score <= 30) return 'bg-emerald-500/10';
    if (score <= 60) return 'bg-amber-500/10';
    return 'bg-red-500/10';
};

const getRiskBadge = (score) => {
    if (score <= 30) return 'status-badge-success';
    if (score <= 70) return 'status-badge-warning';
    return 'status-badge-danger';
};

const categoryBadge = {
    Violent: 'bg-red-500/15 text-red-400',
    Financial: 'bg-amber-500/15 text-amber-400',
    Organized: 'bg-purple-500/15 text-purple-400',
    Substance: 'bg-cyan-500/15 text-cyan-400',
};

const priorityColors = {
    CRITICAL: { bg: 'bg-red-500/15', text: 'text-red-400', border: 'border-red-500/20' },
    HIGH: { bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/20' },
    MEDIUM: { bg: 'bg-blue-500/15', text: 'text-blue-400', border: 'border-blue-500/20' },
    LOW: { bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/20' },
};

export default function ReportPage() {
    const [reportType, setReportType] = useState('full');
    const [generating, setGenerating] = useState(false);
    const [report, setReport] = useState(null);
    const [cases, setCases] = useState([]);
    const [selectedCase, setSelectedCase] = useState(null);
    const [showCaseSelector, setShowCaseSelector] = useState(false);
    const [caseSearch, setCaseSearch] = useState('');
    const selectorRef = useRef(null);

    // Fetch cases list
    useEffect(() => {
        axios.get('/api/cases').then((res) => setCases(res.data.cases)).catch(() => { });
    }, []);

    // Close selector on outside click
    useEffect(() => {
        const handleClick = (e) => {
            if (selectorRef.current && !selectorRef.current.contains(e.target)) {
                setShowCaseSelector(false);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const filteredCases = cases.filter((c) =>
        c.name.toLowerCase().includes(caseSearch.toLowerCase()) ||
        c.id.toLowerCase().includes(caseSearch.toLowerCase()) ||
        c.location.toLowerCase().includes(caseSearch.toLowerCase())
    );

    const selectCriminal = (c) => {
        setSelectedCase(c);
        setShowCaseSelector(false);
        setCaseSearch('');
        setReport(null);
    };

    const clearSelection = () => {
        setSelectedCase(null);
        setReport(null);
    };

    const generateReport = async () => {
        if (!selectedCase) return;
        setGenerating(true);
        setReport(null);

        try {
            // Fetch case-specific analysis from backend
            const res = await axios.get(`/api/cases/${selectedCase.id}`);
            const { criminal, analysis } = res.data;
            const timestamp = new Date().toLocaleString();
            const reportId = `CBIS-${Date.now().toString(36).toUpperCase()}`;

            setReport({
                id: reportId,
                type: reportType,
                timestamp,
                criminal,
                risk: analysis.risk,
                psych: analysis.psych_profile,
                recidivism: analysis.recidivism,
                classification: analysis.classification,
                features: analysis.feature_importance,
                solutions: analysis.solutions,
            });
        } catch (err) {
            console.error('Report generation failed:', err);
        } finally {
            setGenerating(false);
        }
    };

    const downloadReport = () => {
        if (!report) return;
        const text = buildReportText(report);
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${report.id}_${report.criminal.id}_report.txt`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const buildReportText = (r) => {
        const c = r.criminal;
        let text = `
═══════════════════════════════════════════════════
  CBIS-AI BEHAVIORAL INTELLIGENCE REPORT
  Report ID: ${r.id}
  Generated: ${r.timestamp}
═══════════════════════════════════════════════════

SUBJECT INFORMATION
─────────────────────
  Name: ${c.name}
  Case ID: ${c.id}
  Age: ${c.age} | Gender: ${c.gender}
  Location: ${c.location}
  Status: ${c.status}
  Category: ${c.category}
  Known Associates: ${c.known_associates}
  Last Incident: ${c.last_incident}
  Description: ${c.description}

CRIMINAL HISTORY
─────────────────
${c.criminal_history.map((h) => `  • ${h}`).join('\n')}

1. RISK ASSESSMENT
─────────────────────
  Risk Score: ${r.risk.score}/100 (${r.risk.score > 70 ? 'HIGH' : r.risk.score > 30 ? 'MEDIUM' : 'LOW'} RISK)
  ${r.risk.explanation}

2. PSYCHOLOGICAL PROFILE
─────────────────────────
${Object.entries(r.psych).map(([trait, val]) => `  ${trait}: ${val}/100`).join('\n')}

3. CRIME CLASSIFICATION
────────────────────────
${r.classification.map((cl) => `  ${cl.type}: ${cl.value}%`).join('\n')}

4. RECIDIVISM FORECAST
───────────────────────
${r.recidivism.map((m) => `  ${m.month}: ${m.probability}% probability`).join('\n')}

5. FEATURE IMPORTANCE (SHAP)
────────────────────────────
${r.features.map((f) => `  ${f.feature}: ${f.impact > 0 ? '+' : ''}${(f.impact * 100).toFixed(0)}% impact`).join('\n')}

6. AI SOLUTIONS & RECOMMENDATIONS
───────────────────────────────────
${r.solutions.map((s) => `  [${s.priority}] ${s.title}\n  ${s.description}`).join('\n\n')}

═══════════════════════════════════════════════════
  END OF REPORT · CBIS-AI v2.1
  Classified: CONFIDENTIAL
═══════════════════════════════════════════════════
`;
        return text.trim();
    };

    return (
        <div className="space-y-6 max-w-5xl mx-auto">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
                    <FileText className="text-primary" size={24} />
                    Report Generation
                </h1>
                <p className="text-sm text-text-muted mt-1">
                    Select a criminal and generate a comprehensive behavioral intelligence report
                </p>
            </div>

            {/* Criminal Selector */}
            <div className="relative" ref={selectorRef}>
                {selectedCase ? (
                    <motion.div
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-4 flex items-center justify-between !hover:transform-none"
                    >
                        <div className="flex items-center gap-3">
                            <div className={`w-12 h-12 rounded-xl ${getRiskBg(selectedCase.risk_base)} flex items-center justify-center`}>
                                <span className={`text-base font-bold font-mono ${getRiskColor(selectedCase.risk_base)}`}>
                                    {selectedCase.photo_placeholder}
                                </span>
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="text-base font-semibold text-text-primary">{selectedCase.name}</span>
                                    <span className="text-xs font-mono text-text-muted">{selectedCase.id}</span>
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${categoryBadge[selectedCase.category] || ''}`}>
                                        {selectedCase.category}
                                    </span>
                                </div>
                                <div className="flex items-center gap-3 text-xs text-text-muted mt-1">
                                    <span className="flex items-center gap-1"><MapPin size={11} /> {selectedCase.location}</span>
                                    <span>{selectedCase.status}</span>
                                    <span>Risk: <span className={`font-mono font-bold ${getRiskColor(selectedCase.risk_base)}`}>{selectedCase.risk_base}/100</span></span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setShowCaseSelector(true)}
                                className="px-3 py-1.5 rounded-lg bg-card/50 border border-border text-xs text-text-secondary hover:text-primary hover:border-primary/30 transition-all"
                            >
                                Change
                            </button>
                            <button
                                onClick={clearSelection}
                                className="p-1.5 rounded-lg hover:bg-white/5 text-text-muted hover:text-danger transition-all"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    </motion.div>
                ) : (
                    <button
                        onClick={() => setShowCaseSelector(!showCaseSelector)}
                        className="w-full glass-card p-4 flex items-center justify-between !hover:transform-none group cursor-pointer"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                                <Users size={20} className="text-primary" />
                            </div>
                            <div className="text-left">
                                <span className="text-base font-medium text-text-secondary group-hover:text-primary transition-colors">
                                    Select a Criminal to Generate Report
                                </span>
                                <p className="text-xs text-text-muted">Choose from the database to create a personalized intelligence report</p>
                            </div>
                        </div>
                        <ChevronDown size={20} className="text-text-muted group-hover:text-primary transition-colors" />
                    </button>
                )}

                {/* Dropdown */}
                <AnimatePresence>
                    {showCaseSelector && (
                        <motion.div
                            initial={{ opacity: 0, y: -5, scaleY: 0.95 }}
                            animate={{ opacity: 1, y: 0, scaleY: 1 }}
                            exit={{ opacity: 0, y: -5, scaleY: 0.95 }}
                            transition={{ duration: 0.15 }}
                            className="absolute z-50 top-full left-0 right-0 mt-2 glass-card !rounded-2xl overflow-hidden max-h-[400px] flex flex-col"
                            style={{ transformOrigin: 'top' }}
                        >
                            <div className="p-3 border-b border-border">
                                <div className="relative">
                                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                                    <input
                                        type="text"
                                        value={caseSearch}
                                        onChange={(e) => setCaseSearch(e.target.value)}
                                        placeholder="Search by name, ID, or location..."
                                        className="w-full pl-9 pr-4 py-2 bg-card/50 border border-border rounded-xl text-sm text-text-primary placeholder-text-muted
                               focus:outline-none focus:border-primary/40"
                                        autoFocus
                                    />
                                </div>
                            </div>
                            <div className="overflow-y-auto max-h-[320px] p-2 space-y-1">
                                {filteredCases.map((c) => (
                                    <button
                                        key={c.id}
                                        onClick={() => selectCriminal(c)}
                                        className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-all text-left group"
                                    >
                                        <div className={`w-9 h-9 rounded-lg ${getRiskBg(c.risk_base)} flex items-center justify-center flex-shrink-0`}>
                                            <span className={`text-xs font-bold font-mono ${getRiskColor(c.risk_base)}`}>{c.photo_placeholder}</span>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-medium text-text-primary group-hover:text-primary transition-colors truncate">{c.name}</span>
                                                <span className="text-[10px] font-mono text-text-muted">{c.id}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-[10px] text-text-muted">
                                                <span>{c.location}</span>
                                                <span>·</span>
                                                <span className={categoryBadge[c.category] || ''}>{c.category}</span>
                                                <span>·</span>
                                                <span>{c.status}</span>
                                            </div>
                                        </div>
                                        <div className="text-right flex-shrink-0">
                                            <span className={`text-sm font-bold font-mono ${getRiskColor(c.risk_base)}`}>{c.risk_base}</span>
                                            <div className="text-[9px] text-text-muted">Risk</div>
                                        </div>
                                    </button>
                                ))}
                                {filteredCases.length === 0 && (
                                    <p className="text-center text-sm text-text-muted py-6">No criminals found</p>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Config Panel (only shows when criminal is selected) */}
            {selectedCase && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <GlassCard>
                        <div className="grid md:grid-cols-2 gap-4">
                            {/* Report Type */}
                            <div>
                                <label className="block text-xs text-text-muted mb-2 uppercase tracking-wider">Report Type</label>
                                <div className="space-y-2">
                                    {reportTypes.map((rt) => (
                                        <button
                                            key={rt.value}
                                            onClick={() => setReportType(rt.value)}
                                            className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left
                        ${reportType === rt.value
                                                    ? 'border-primary/40 bg-primary/10'
                                                    : 'border-border bg-card/30 hover:border-border-hover'}`}
                                        >
                                            <rt.icon size={18} style={{ color: rt.color }} />
                                            <span className="text-sm font-medium text-text-primary">{rt.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Generate Button */}
                            <div className="flex flex-col justify-between">
                                <div className="p-4 rounded-xl bg-card/30 border border-border mb-4">
                                    <p className="text-xs text-text-muted uppercase tracking-wider mb-2">Report Preview</p>
                                    <p className="text-sm text-text-secondary">
                                        Generate a <span className="text-primary font-medium">{reportTypes.find((r) => r.value === reportType)?.label}</span> for{' '}
                                        <span className="text-text-primary font-semibold">{selectedCase.name}</span> ({selectedCase.id}).
                                    </p>
                                    <p className="text-xs text-text-muted mt-2">
                                        Report will include personalized risk assessment, psychological analysis,
                                        crime classification, recidivism forecast, and AI-recommended solutions.
                                    </p>
                                </div>
                                <button
                                    onClick={generateReport}
                                    disabled={generating}
                                    className="btn-primary flex items-center justify-center gap-2 w-full disabled:opacity-40"
                                >
                                    {generating ? (
                                        <>
                                            <Loader2 size={18} className="animate-spin" />
                                            Generating Intelligence Report...
                                        </>
                                    ) : (
                                        <>
                                            <FileText size={18} />
                                            Generate Report for {selectedCase.name}
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </GlassCard>
                </motion.div>
            )}

            {/* Generated Report */}
            <AnimatePresence>
                {report && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="space-y-4"
                    >
                        {/* Report Header */}
                        <div className="glass-card p-6">
                            <div className="flex items-center justify-between flex-wrap gap-4">
                                <div>
                                    <div className="flex items-center gap-3 mb-1">
                                        <Shield className="text-primary" size={20} />
                                        <h2 className="text-lg font-bold text-text-primary">CBIS-AI Intelligence Report</h2>
                                    </div>
                                    <div className="flex flex-wrap gap-4 text-xs text-text-muted mt-2 font-mono">
                                        <span>ID: {report.id}</span>
                                        <span>Subject: {report.criminal.name} ({report.criminal.id})</span>
                                        <span className="flex items-center gap-1"><Clock size={12} /> {report.timestamp}</span>
                                    </div>
                                </div>
                                <button onClick={downloadReport} className="btn-ghost flex items-center gap-2 text-sm !py-2 !px-4">
                                    <Download size={16} />
                                    Export
                                </button>
                            </div>
                        </div>

                        {/* Subject Info */}
                        <div className="glass-card p-6">
                            <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2 mb-4">
                                <Users size={16} className="text-primary" />
                                Subject Information
                            </h3>
                            <div className="grid md:grid-cols-3 gap-4">
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between"><span className="text-text-muted">Name:</span><span className="text-text-primary font-medium">{report.criminal.name}</span></div>
                                    <div className="flex justify-between"><span className="text-text-muted">Age:</span><span className="text-text-primary">{report.criminal.age} years</span></div>
                                    <div className="flex justify-between"><span className="text-text-muted">Gender:</span><span className="text-text-primary">{report.criminal.gender}</span></div>
                                    <div className="flex justify-between"><span className="text-text-muted">Location:</span><span className="text-text-primary">{report.criminal.location}</span></div>
                                </div>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between"><span className="text-text-muted">Status:</span><span className="text-text-primary font-medium">{report.criminal.status}</span></div>
                                    <div className="flex justify-between"><span className="text-text-muted">Category:</span><span className={`px-2 py-0.5 rounded text-[10px] font-medium ${categoryBadge[report.criminal.category] || ''}`}>{report.criminal.category}</span></div>
                                    <div className="flex justify-between"><span className="text-text-muted">Associates:</span><span className="text-text-primary">{report.criminal.known_associates}</span></div>
                                    <div className="flex justify-between"><span className="text-text-muted">Last Incident:</span><span className="text-text-primary font-mono text-xs">{report.criminal.last_incident}</span></div>
                                </div>
                                <div>
                                    <p className="text-xs text-text-muted uppercase tracking-wider mb-2">Criminal History</p>
                                    <ul className="space-y-1.5">
                                        {report.criminal.criminal_history.map((h, i) => (
                                            <li key={i} className="flex items-center gap-2 text-xs text-text-secondary">
                                                <div className="w-1.5 h-1.5 rounded-full bg-danger/60 flex-shrink-0" />
                                                {h}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Risk Assessment */}
                        <div className="glass-card p-6">
                            <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2 mb-4">
                                <AlertTriangle size={16} className="text-danger" />
                                Risk Assessment
                            </h3>
                            <div className="flex items-start gap-6">
                                <div className="text-center">
                                    <div className={`text-4xl font-black font-mono ${getRiskColor(report.risk.score)}`}>
                                        {report.risk.score}
                                    </div>
                                    <div className={`mt-1 ${getRiskBadge(report.risk.score)}`}>
                                        {report.risk.score > 70 ? 'HIGH' : report.risk.score > 30 ? 'MEDIUM' : 'LOW'}
                                    </div>
                                </div>
                                <p className="text-sm text-text-secondary leading-relaxed flex-1">{report.risk.explanation}</p>
                            </div>
                        </div>

                        {/* Psychological Profile */}
                        <div className="glass-card p-6">
                            <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2 mb-4">
                                <Brain size={16} className="text-purple-400" />
                                Psychological Profile
                            </h3>
                            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                                {Object.entries(report.psych).map(([trait, val]) => (
                                    <div key={trait} className="p-3 rounded-xl bg-card/50 border border-border text-center">
                                        <div className="text-2xl font-bold font-mono text-text-primary">{val}</div>
                                        <div className="text-[10px] text-text-muted uppercase tracking-wider mt-1">{trait}</div>
                                        <div className="w-full h-1.5 rounded-full bg-white/5 mt-2 overflow-hidden">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${val}%` }}
                                                transition={{ duration: 1 }}
                                                className="h-full rounded-full bg-purple-500/60"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Classification + Recidivism */}
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="glass-card p-6">
                                <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2 mb-4">
                                    <BarChart3 size={16} className="text-amber-400" />
                                    Crime Classification
                                </h3>
                                <div className="space-y-3">
                                    {report.classification.map((c, i) => {
                                        const colors = ['#ef4444', '#f59e0b', '#8b5cf6', '#06b6d4'];
                                        return (
                                            <div key={i} className="flex items-center gap-3">
                                                <span className="text-xs text-text-secondary w-20">{c.type}</span>
                                                <div className="flex-1 h-4 bg-white/5 rounded-full overflow-hidden">
                                                    <motion.div
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${c.value}%` }}
                                                        transition={{ duration: 0.8, delay: i * 0.1 }}
                                                        className="h-full rounded-full"
                                                        style={{ backgroundColor: colors[i] }}
                                                    />
                                                </div>
                                                <span className="text-xs font-mono text-text-muted w-10 text-right">{c.value}%</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="glass-card p-6">
                                <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2 mb-4">
                                    <TrendingUp size={16} className="text-cyan-400" />
                                    Recidivism Forecast
                                </h3>
                                <div className="space-y-3">
                                    {report.recidivism.map((r, i) => (
                                        <div key={i} className="flex items-center gap-3">
                                            <span className="text-xs text-text-secondary w-12 font-mono">{r.month}</span>
                                            <div className="flex-1 h-4 bg-white/5 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${r.probability}%` }}
                                                    transition={{ duration: 0.8, delay: i * 0.1 }}
                                                    className="h-full rounded-full bg-cyan-500/60"
                                                />
                                            </div>
                                            <span className="text-xs font-mono text-text-muted w-10 text-right">{r.probability}%</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Feature Importance */}
                        <div className="glass-card p-6">
                            <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2 mb-4">
                                <BarChart3 size={16} className="text-primary" />
                                Feature Importance (SHAP Analysis)
                            </h3>
                            <div className="space-y-3">
                                {report.features.map((f, i) => {
                                    const isPositive = f.impact >= 0;
                                    const width = Math.abs(f.impact) * 100 * 2.5;
                                    return (
                                        <div key={i} className="flex items-center gap-4">
                                            <span className="text-sm text-text-secondary w-40 flex-shrink-0">{f.feature}</span>
                                            <div className="flex-1 h-4 bg-white/5 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${Math.min(width, 100)}%` }}
                                                    transition={{ duration: 0.8, delay: i * 0.1 }}
                                                    className={`h-full rounded-full ${isPositive ? 'bg-red-500/60' : 'bg-emerald-500/60'}`}
                                                />
                                            </div>
                                            <span className={`text-xs font-mono w-12 text-right ${isPositive ? 'text-red-400' : 'text-emerald-400'}`}>
                                                {isPositive ? '+' : ''}{(f.impact * 100).toFixed(0)}%
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* AI Solutions */}
                        <div className="glass-card p-6">
                            <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2 mb-4">
                                <Lightbulb size={16} className="text-success" />
                                AI Solutions & Recommendations ({report.solutions.length})
                            </h3>
                            <div className="space-y-3">
                                {report.solutions.map((sol, i) => {
                                    const pc = priorityColors[sol.priority] || priorityColors.MEDIUM;
                                    return (
                                        <motion.div
                                            key={i}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: i * 0.06 }}
                                            className={`p-4 rounded-xl border ${pc.border} ${pc.bg}`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className={`w-2 h-2 rounded-full ${pc.text === 'text-red-400' ? 'bg-red-400' : pc.text === 'text-amber-400' ? 'bg-amber-400' : pc.text === 'text-blue-400' ? 'bg-blue-400' : 'bg-emerald-400'} mt-1.5 flex-shrink-0`} />
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className={`text-[10px] font-bold ${pc.text} tracking-wider`}>{sol.priority}</span>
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
                        </div>

                        {/* Confidentiality Footer */}
                        <div className="text-center py-4 border-t border-border">
                            <p className="text-[10px] text-text-muted font-mono tracking-widest uppercase">
                                Classified · CBIS-AI Intelligence Report · Subject: {report.criminal.name} ({report.criminal.id}) · Generated by Model v2.1
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
