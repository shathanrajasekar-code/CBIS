import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
    Search, Filter, Users, AlertTriangle, ChevronRight,
    MapPin, Calendar, UserCheck, Shield,
} from 'lucide-react';

const categoryColors = {
    Violent: { bg: 'bg-red-500/15', text: 'text-red-400', border: 'border-red-500/20' },
    Financial: { bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/20' },
    Organized: { bg: 'bg-purple-500/15', text: 'text-purple-400', border: 'border-purple-500/20' },
    Substance: { bg: 'bg-cyan-500/15', text: 'text-cyan-400', border: 'border-cyan-500/20' },
};

const statusColors = {
    'Under Surveillance': { bg: 'bg-amber-500/15', text: 'text-amber-400' },
    'Incarcerated': { bg: 'bg-red-500/15', text: 'text-red-400' },
    'On Parole': { bg: 'bg-blue-500/15', text: 'text-blue-400' },
    'Released': { bg: 'bg-emerald-500/15', text: 'text-emerald-400' },
    'Under Investigation': { bg: 'bg-orange-500/15', text: 'text-orange-400' },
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

export default function CasesPage() {
    const [cases, setCases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterCategory, setFilterCategory] = useState('');
    const [filterStatus, setFilterStatus] = useState('');

    const fetchCases = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (search) params.append('search', search);
            if (filterCategory) params.append('category', filterCategory);
            if (filterStatus) params.append('status', filterStatus);
            const res = await axios.get(`/api/cases?${params.toString()}`);
            setCases(res.data.cases);
        } catch (err) {
            console.error('Failed to fetch cases:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCases();
    }, [filterCategory, filterStatus]);

    useEffect(() => {
        const timeout = setTimeout(() => fetchCases(), 300);
        return () => clearTimeout(timeout);
    }, [search]);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
                        <Users className="text-primary" size={24} />
                        Criminal Cases Database
                    </h1>
                    <p className="text-sm text-text-muted mt-1">
                        {cases.length} case{cases.length !== 1 ? 's' : ''} in the intelligence database
                    </p>
                </div>
            </div>

            {/* Search & Filters */}
            <div className="glass-card p-4 !hover:transform-none">
                <div className="flex flex-wrap gap-3">
                    {/* Search */}
                    <div className="relative flex-1 min-w-[240px]">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by name, ID, or location..."
                            className="w-full pl-10 pr-4 py-2.5 bg-card/50 border border-border rounded-xl text-sm
                         text-text-primary placeholder-text-muted focus:outline-none focus:border-primary/40
                         focus:ring-1 focus:ring-primary/20 transition-all"
                        />
                    </div>

                    {/* Category Filter */}
                    <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="px-4 py-2.5 bg-card/50 border border-border rounded-xl text-sm text-text-primary
                       focus:outline-none focus:border-primary/40 appearance-none cursor-pointer min-w-[140px]"
                    >
                        <option value="">All Categories</option>
                        <option value="Violent">Violent</option>
                        <option value="Financial">Financial</option>
                        <option value="Organized">Organized</option>
                        <option value="Substance">Substance</option>
                    </select>

                    {/* Status Filter */}
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-4 py-2.5 bg-card/50 border border-border rounded-xl text-sm text-text-primary
                       focus:outline-none focus:border-primary/40 appearance-none cursor-pointer min-w-[170px]"
                    >
                        <option value="">All Statuses</option>
                        <option value="Under Surveillance">Under Surveillance</option>
                        <option value="Incarcerated">Incarcerated</option>
                        <option value="On Parole">On Parole</option>
                        <option value="Released">Released</option>
                        <option value="Under Investigation">Under Investigation</option>
                    </select>
                </div>
            </div>

            {/* Loading */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <div className="w-10 h-10 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                </div>
            ) : cases.length === 0 ? (
                <div className="text-center py-20">
                    <Users size={48} className="text-text-muted mx-auto mb-4" />
                    <p className="text-text-secondary">No cases found matching your criteria.</p>
                </div>
            ) : (
                /* Cases Grid */
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {cases.map((c, i) => {
                        const catColor = categoryColors[c.category] || categoryColors.Violent;
                        const statColor = statusColors[c.status] || statusColors['Under Surveillance'];
                        return (
                            <motion.div
                                key={c.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                            >
                                <Link
                                    to={`/cases/${c.id}`}
                                    className="block glass-card p-5 group cursor-pointer"
                                >
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex items-center gap-3">
                                            {/* Avatar */}
                                            <div className={`w-11 h-11 rounded-xl ${getRiskBg(c.risk_base)} flex items-center justify-center`}>
                                                <span className={`text-sm font-bold font-mono ${getRiskColor(c.risk_base)}`}>
                                                    {c.photo_placeholder}
                                                </span>
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-semibold text-text-primary group-hover:text-primary transition-colors">
                                                    {c.name}
                                                </h3>
                                                <p className="text-[11px] text-text-muted font-mono">{c.id}</p>
                                            </div>
                                        </div>
                                        <ChevronRight size={16} className="text-text-muted group-hover:text-primary transition-colors mt-1" />
                                    </div>

                                    {/* Badges */}
                                    <div className="flex flex-wrap gap-2 mb-3">
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${catColor.bg} ${catColor.text} border ${catColor.border}`}>
                                            {c.category}
                                        </span>
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${statColor.bg} ${statColor.text}`}>
                                            {c.status}
                                        </span>
                                    </div>

                                    {/* Info Row */}
                                    <div className="grid grid-cols-2 gap-2 text-[11px] text-text-muted">
                                        <div className="flex items-center gap-1.5">
                                            <MapPin size={11} />
                                            <span className="truncate">{c.location}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Calendar size={11} />
                                            <span>{c.last_incident}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <AlertTriangle size={11} />
                                            <span>{c.incident_count} incident{c.incident_count !== 1 ? 's' : ''}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <UserCheck size={11} />
                                            <span>{c.known_associates} associate{c.known_associates !== 1 ? 's' : ''}</span>
                                        </div>
                                    </div>

                                    {/* Risk Bar */}
                                    <div className="mt-3 pt-3 border-t border-border">
                                        <div className="flex items-center justify-between mb-1.5">
                                            <span className="text-[10px] text-text-muted uppercase tracking-wider">Risk Level</span>
                                            <span className={`text-xs font-bold font-mono ${getRiskColor(c.risk_base)}`}>{c.risk_base}/100</span>
                                        </div>
                                        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full transition-all duration-700 ${c.risk_base > 60 ? 'bg-red-500/70' : c.risk_base > 40 ? 'bg-amber-500/70' : 'bg-emerald-500/70'
                                                    }`}
                                                style={{ width: `${c.risk_base}%` }}
                                            />
                                        </div>
                                    </div>
                                </Link>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
