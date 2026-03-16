import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import {
    Send, Bot, User, Sparkles, Loader2, Brain,
    AlertTriangle, Shield, Lightbulb, BarChart3,
    Users, ChevronDown, X, MapPin,
} from 'lucide-react';

const priorityColors = {
    CRITICAL: { bg: 'bg-red-500/15', text: 'text-red-400', border: 'border-red-500/20' },
    HIGH: { bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/20' },
    MEDIUM: { bg: 'bg-blue-500/15', text: 'text-blue-400', border: 'border-blue-500/20' },
    LOW: { bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/20' },
};

const getRiskColor = (score) => {
    if (score <= 30) return 'text-emerald-400';
    if (score <= 60) return 'text-amber-400';
    return 'text-red-400';
};

const getRiskBg = (score) => {
    if (score <= 30) return 'bg-emerald-500/10';
    if (score <= 60) return 'bg-amber-500/10';
    return 'bg-red-500/10';
};

const categoryBadge = {
    Violent: 'bg-red-500/15 text-red-400',
    Financial: 'bg-amber-500/15 text-amber-400',
    Organized: 'bg-purple-500/15 text-purple-400',
    Substance: 'bg-cyan-500/15 text-cyan-400',
};

export default function QAPage() {
    const [messages, setMessages] = useState([
        {
            role: 'assistant',
            type: 'text',
            content: 'Welcome to the CBIS-AI Intelligence Query System. Select a criminal from the database to ask about them specifically, or describe a behavior to analyze risk and solutions.',
            reasoning: 'System Initialization',
            timestamp: Date.now(),
        },
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [mode, setMode] = useState('behavior');
    const [cases, setCases] = useState([]);
    const [selectedCase, setSelectedCase] = useState(null);
    const [showCaseSelector, setShowCaseSelector] = useState(false);
    const [caseSearch, setCaseSearch] = useState('');
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);
    const selectorRef = useRef(null);

    // Fetch criminal cases for the selector
    useEffect(() => {
        axios.get('/api/cases').then((res) => setCases(res.data.cases)).catch(() => { });
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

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
        setMessages((prev) => [
            ...prev,
            {
                role: 'assistant',
                type: 'text',
                content: `Criminal **${c.name}** (${c.id}) selected. You can now ask about their risk level, psychological profile, criminal history, solutions, recidivism forecast, or anything else. Use Behavior Analysis mode to describe their activities for risk assessment.`,
                reasoning: `Case ${c.id} loaded — ${c.category} profile, risk: ${c.risk_base}/100`,
                timestamp: Date.now(),
            },
        ]);
    };

    const clearSelection = () => {
        setSelectedCase(null);
        setMessages((prev) => [
            ...prev,
            {
                role: 'assistant',
                type: 'text',
                content: 'Criminal selection cleared. You can select another criminal or ask general intelligence queries.',
                reasoning: 'Context reset',
                timestamp: Date.now(),
            },
        ]);
    };

    const sendMessage = async (text) => {
        const query = text || input.trim();
        if (!query || loading) return;

        const userMsg = { role: 'user', type: 'text', content: query, timestamp: Date.now() };
        setMessages((prev) => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            if (mode === 'behavior') {
                const payload = { description: query };
                if (selectedCase) payload.case_id = selectedCase.id;
                const res = await axios.post('/api/analyze-behavior', payload);
                const d = res.data;
                setMessages((prev) => [
                    ...prev,
                    {
                        role: 'assistant',
                        type: 'behavior-analysis',
                        content: d.analysis,
                        risk_score: d.risk_score,
                        risk_level: d.risk_level,
                        detected_patterns: d.detected_patterns,
                        solutions: d.solutions,
                        case_name: selectedCase?.name || null,
                        timestamp: d.timestamp * 1000,
                    },
                ]);
            } else {
                const payload = { query };
                if (selectedCase) payload.case_id = selectedCase.id;
                const res = await axios.post('/api/qa', payload);
                setMessages((prev) => [
                    ...prev,
                    {
                        role: 'assistant',
                        type: 'text',
                        content: res.data.response,
                        reasoning: res.data.reasoning,
                        case_name: res.data.case_name || null,
                        timestamp: res.data.timestamp * 1000,
                    },
                ]);
            }
        } catch (err) {
            setMessages((prev) => [
                ...prev,
                {
                    role: 'assistant',
                    type: 'text',
                    content: 'System error: Unable to process query. Please try again.',
                    reasoning: 'Connection Error',
                    timestamp: Date.now(),
                },
            ]);
        } finally {
            setLoading(false);
            inputRef.current?.focus();
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const suggestedPrompts = selectedCase
        ? [
            `What is ${selectedCase.name}'s risk level?`,
            `Show me ${selectedCase.name}'s psychological profile`,
            `What is ${selectedCase.name}'s criminal history?`,
            `What solutions do you recommend for ${selectedCase.name}?`,
            `What is the recidivism forecast for ${selectedCase.name}?`,
            `Tell me about ${selectedCase.name}'s network and associates`,
        ]
        : [
            'The suspect is threatening people with a knife',
            'Subject involved in drug trafficking operation',
            'Person running a financial fraud and Ponzi scheme',
            'Suspect is stalking and harassing the victim',
            'Subject involved in organized crime syndicate',
        ];

    return (
        <div className="flex flex-col h-[calc(100vh-120px)]">
            {/* Header */}
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
                        <Brain className="text-primary" size={24} />
                        AI Intelligence Q&A
                    </h1>
                    <p className="text-sm text-text-muted mt-1">
                        Select a criminal to query, or describe behavior for risk analysis
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    {/* Mode Toggle */}
                    <div className="flex items-center bg-card/50 border border-border rounded-xl p-1">
                        <button
                            onClick={() => setMode('behavior')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${mode === 'behavior' ? 'bg-primary/20 text-primary' : 'text-text-muted hover:text-text-secondary'
                                }`}
                        >
                            <AlertTriangle size={12} className="inline mr-1" />
                            Behavior
                        </button>
                        <button
                            onClick={() => setMode('qa')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${mode === 'qa' ? 'bg-primary/20 text-primary' : 'text-text-muted hover:text-text-secondary'
                                }`}
                        >
                            <Brain size={12} className="inline mr-1" />
                            Q&A
                        </button>
                    </div>
                </div>
            </div>

            {/* Criminal Selector Bar */}
            <div className="mb-4 relative" ref={selectorRef}>
                {selectedCase ? (
                    <motion.div
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-3 flex items-center justify-between !hover:transform-none !rounded-2xl"
                    >
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-xl ${getRiskBg(selectedCase.risk_base)} flex items-center justify-center`}>
                                <span className={`text-sm font-bold font-mono ${getRiskColor(selectedCase.risk_base)}`}>
                                    {selectedCase.photo_placeholder}
                                </span>
                            </div>
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-semibold text-text-primary">{selectedCase.name}</span>
                                    <span className="text-[10px] font-mono text-text-muted">{selectedCase.id}</span>
                                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${categoryBadge[selectedCase.category] || ''}`}>
                                        {selectedCase.category}
                                    </span>
                                </div>
                                <div className="flex items-center gap-3 text-[11px] text-text-muted">
                                    <span className="flex items-center gap-1"><MapPin size={10} /> {selectedCase.location}</span>
                                    <span>Risk: <span className={`font-mono font-bold ${getRiskColor(selectedCase.risk_base)}`}>{selectedCase.risk_base}</span></span>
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
                        className="w-full glass-card p-3 flex items-center justify-between !hover:transform-none !rounded-2xl group cursor-pointer"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                                <Users size={18} className="text-primary" />
                            </div>
                            <div className="text-left">
                                <span className="text-sm font-medium text-text-secondary group-hover:text-primary transition-colors">
                                    Select a Criminal to Query
                                </span>
                                <p className="text-[11px] text-text-muted">Click to choose from the database, or type freely without selection</p>
                            </div>
                        </div>
                        <ChevronDown size={18} className="text-text-muted group-hover:text-primary transition-colors" />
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
                            {/* Search */}
                            <div className="p-3 border-b border-border">
                                <input
                                    type="text"
                                    value={caseSearch}
                                    onChange={(e) => setCaseSearch(e.target.value)}
                                    placeholder="Search by name, ID, or location..."
                                    className="w-full px-3 py-2 bg-card/50 border border-border rounded-xl text-sm text-text-primary placeholder-text-muted
                             focus:outline-none focus:border-primary/40"
                                    autoFocus
                                />
                            </div>

                            {/* List */}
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

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4">
                <AnimatePresence>
                    {messages.map((msg, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center mt-1 ${msg.role === 'user' ? 'bg-primary/20 text-primary' : 'bg-accent/20 text-accent'
                                    }`}>
                                    {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                                </div>

                                <div className="flex-1">
                                    {msg.type === 'behavior-analysis' ? (
                                        <div className="space-y-3">
                                            {/* Case context badge */}
                                            {msg.case_name && (
                                                <div className="flex items-center gap-2 text-[10px] text-text-muted">
                                                    <Users size={10} className="text-primary" />
                                                    <span>Analysis for <span className="text-primary font-medium">{msg.case_name}</span></span>
                                                </div>
                                            )}

                                            {/* Risk Score Card */}
                                            <div className="glass-card p-4 !hover:transform-none">
                                                <div className="flex items-center justify-between mb-3">
                                                    <div className="flex items-center gap-2">
                                                        <Shield size={16} className="text-primary" />
                                                        <span className="text-xs font-semibold text-text-primary uppercase tracking-wider">Risk Assessment</span>
                                                    </div>
                                                    <div className={`text-2xl font-black font-mono ${getRiskColor(msg.risk_score)}`}>
                                                        {msg.risk_score}/100
                                                    </div>
                                                </div>
                                                <div className="h-2 bg-white/5 rounded-full overflow-hidden mb-3">
                                                    <motion.div
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${msg.risk_score}%` }}
                                                        transition={{ duration: 1 }}
                                                        className={`h-full rounded-full ${msg.risk_score > 70 ? 'bg-red-500/70' : msg.risk_score > 40 ? 'bg-amber-500/70' : 'bg-emerald-500/70'
                                                            }`}
                                                    />
                                                </div>
                                                <p className="text-sm text-text-secondary leading-relaxed">{msg.content}</p>
                                            </div>

                                            {/* Detected Patterns */}
                                            {msg.detected_patterns?.length > 0 && (
                                                <div className="glass-card p-4 !hover:transform-none">
                                                    <div className="flex items-center gap-2 mb-3">
                                                        <BarChart3 size={14} className="text-amber-400" />
                                                        <span className="text-xs font-semibold text-text-primary uppercase tracking-wider">Detected Patterns</span>
                                                    </div>
                                                    <div className="space-y-2">
                                                        {msg.detected_patterns.map((p, j) => (
                                                            <div key={j} className="flex items-center justify-between p-2.5 rounded-lg bg-card/50 border border-border">
                                                                <div>
                                                                    <span className="text-sm font-medium text-text-primary">{p.pattern}</span>
                                                                    <div className="flex gap-1.5 mt-1 flex-wrap">
                                                                        {p.keywords_detected.map((kw, k) => (
                                                                            <span key={k} className="px-1.5 py-0.5 rounded bg-white/5 text-[10px] font-mono text-text-muted">{kw}</span>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                                <span className={`text-xs font-bold font-mono ${p.confidence > 70 ? 'text-red-400' : 'text-amber-400'}`}>{p.confidence}%</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Solutions */}
                                            {msg.solutions?.length > 0 && (
                                                <div className="glass-card p-4 !hover:transform-none">
                                                    <div className="flex items-center gap-2 mb-3">
                                                        <Lightbulb size={14} className="text-success" />
                                                        <span className="text-xs font-semibold text-text-primary uppercase tracking-wider">
                                                            Solutions ({msg.solutions.length})
                                                        </span>
                                                    </div>
                                                    <div className="space-y-2">
                                                        {msg.solutions.map((sol, j) => {
                                                            const pc = priorityColors[sol.priority] || priorityColors.MEDIUM;
                                                            return (
                                                                <div key={j} className={`p-3 rounded-xl border ${pc.border} ${pc.bg}`}>
                                                                    <div className="flex items-center gap-2 mb-1">
                                                                        <span className={`text-[10px] font-bold ${pc.text} tracking-wider`}>{sol.priority}</span>
                                                                    </div>
                                                                    <h4 className="text-sm font-semibold text-text-primary">{sol.title}</h4>
                                                                    <p className="text-xs text-text-secondary mt-1 leading-relaxed">{sol.description}</p>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className={`rounded-2xl px-5 py-3.5 ${msg.role === 'user'
                                                ? 'bg-primary/15 border border-primary/20'
                                                : 'glass-card !hover:transform-none'
                                            }`}>
                                            {/* Case context */}
                                            {msg.case_name && msg.role === 'assistant' && (
                                                <div className="flex items-center gap-2 mb-2 text-[10px] text-text-muted">
                                                    <Users size={10} className="text-primary" />
                                                    <span>Re: <span className="text-primary font-medium">{msg.case_name}</span></span>
                                                </div>
                                            )}
                                            <p className="text-sm text-text-primary leading-relaxed whitespace-pre-line">{msg.content}</p>
                                            {msg.reasoning && msg.role === 'assistant' && (
                                                <div className="mt-3 pt-2 border-t border-border">
                                                    <div className="flex items-center gap-1.5">
                                                        <Sparkles size={12} className="text-accent" />
                                                        <span className="text-[10px] font-mono text-text-muted tracking-wider uppercase">{msg.reasoning}</span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    <p className="text-[10px] text-text-muted mt-1.5 px-1">
                                        {new Date(msg.timestamp).toLocaleTimeString()}
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {loading && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
                        <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center">
                            <Bot size={16} className="text-accent" />
                        </div>
                        <div className="glass-card px-5 py-3.5 !hover:transform-none">
                            <div className="flex items-center gap-2">
                                <Loader2 size={14} className="text-accent animate-spin" />
                                <span className="text-sm text-text-secondary">
                                    {selectedCase
                                        ? `Analyzing ${selectedCase.name}'s data...`
                                        : mode === 'behavior' ? 'Analyzing behavioral patterns...' : 'Processing intelligence query...'}
                                </span>
                            </div>
                        </div>
                    </motion.div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Suggested Prompts */}
            {messages.length <= 2 && (
                <div className="flex flex-wrap gap-2 mb-4">
                    {suggestedPrompts.map((prompt, i) => (
                        <motion.button
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 + i * 0.06 }}
                            onClick={() => sendMessage(prompt)}
                            className="px-3 py-2 rounded-xl bg-card/70 border border-border text-xs text-text-secondary
                         hover:border-primary/30 hover:text-primary transition-all"
                        >
                            {prompt}
                        </motion.button>
                    ))}
                </div>
            )}

            {/* Input Area */}
            <div className="glass-card p-3 flex items-center gap-3 !rounded-2xl">
                <div className={`px-2 py-1 rounded-lg text-[10px] font-bold tracking-wider flex-shrink-0 ${mode === 'behavior' ? 'bg-danger/10 text-danger' : 'bg-primary/10 text-primary'
                    }`}>
                    {mode === 'behavior' ? 'RISK' : 'Q&A'}
                </div>
                {selectedCase && (
                    <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-card/50 border border-border text-[10px] text-text-muted flex-shrink-0">
                        <Users size={10} className="text-primary" />
                        <span className="font-medium text-text-secondary">{selectedCase.name}</span>
                    </div>
                )}
                <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={selectedCase
                        ? `Ask about ${selectedCase.name}...`
                        : mode === 'behavior'
                            ? 'Describe the criminal behavior or activity...'
                            : 'Ask the AI intelligence system...'}
                    className="flex-1 bg-transparent text-sm text-text-primary placeholder-text-muted outline-none"
                    disabled={loading}
                />
                <button
                    onClick={() => sendMessage()}
                    disabled={!input.trim() || loading}
                    className="p-3 rounded-xl bg-primary hover:bg-primary-dark text-white transition-all
                     disabled:opacity-30 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
                >
                    <Send size={16} />
                </button>
            </div>
        </div>
    );
}
