import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    Shield, Brain, Activity, Target, ChevronRight, Zap,
    BarChart3, Eye, Lock, Cpu, ArrowRight, Sparkles,
} from 'lucide-react';
import AnimatedCounter from '../components/AnimatedCounter';

const features = [
    {
        icon: Target,
        title: 'Risk Prediction Engine',
        desc: 'Multi-model ensemble scoring combining Random Forest, XGBoost, and Deep Neural Networks for behavioral risk assessment.',
        color: '#ef4444',
    },
    {
        icon: Brain,
        title: 'Psychological Profiling',
        desc: 'AI-driven trait analysis mapping aggression, narcissism, impulsivity, and emotional stability patterns.',
        color: '#8b5cf6',
    },
    {
        icon: Activity,
        title: 'Recidivism Forecasting',
        desc: 'LSTM-based time-series prediction of re-offense probability with explainable feature importance.',
        color: '#06b6d4',
    },
    {
        icon: BarChart3,
        title: 'Crime Classification',
        desc: 'Categorize behavioral patterns into violent, financial, organized, and substance-related typologies.',
        color: '#f59e0b',
    },
    {
        icon: Eye,
        title: 'AI Q&A Intelligence',
        desc: 'Transformer-based NLP with RAG for context-aware responses to behavioral intelligence queries.',
        color: '#10b981',
    },
    {
        icon: Lock,
        title: 'Forensic Analysis',
        desc: 'Chemical evidence correlation, toxicity classification, and substance-crime pattern detection.',
        color: '#ec4899',
    },
];

const stats = [
    { value: 97.3, suffix: '%', label: 'Model Accuracy' },
    { value: 150, suffix: 'K+', label: 'Cases Analyzed' },
    { value: 0.8, suffix: 's', label: 'Avg Response', decimals: 1 },
    { value: 12, suffix: '', label: 'ML Models' },
];

const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-background overflow-hidden">
            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-background/60 backdrop-blur-xl border-b border-border">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
                            <Shield size={22} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold gradient-text">CBIS-AI</h1>
                            <p className="text-[9px] text-text-muted tracking-[0.2em] uppercase">Criminal Behavioral Intelligence</p>
                        </div>
                    </div>
                    <Link to="/dashboard" className="btn-primary flex items-center gap-2 text-sm">
                        <Cpu size={16} />
                        Access System
                    </Link>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative min-h-screen flex items-center justify-center cyber-grid pt-20">
                {/* Ambient Glow */}
                <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px]" />
                <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-accent/5 rounded-full blur-[100px]" />

                <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8 }}
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8">
                            <Sparkles size={14} className="text-primary" />
                            <span className="text-xs font-medium text-primary tracking-wide">Advanced ML + Big Data Platform</span>
                        </div>

                        <h1 className="text-5xl md:text-7xl font-black leading-tight mb-6 text-balance">
                            <span className="text-white">Criminal</span>{' '}
                            <span className="gradient-text">Behavioral</span>
                            <br />
                            <span className="text-white">Intelligence</span>{' '}
                            <span className="gradient-text">System</span>
                        </h1>

                        <p className="text-lg md:text-xl text-text-secondary max-w-2xl mx-auto mb-10 leading-relaxed">
                            Multi-model machine learning system analyzing criminal behavior,
                            psychological patterns, forensic evidence, and future risk probabilities
                            using Big Data and AI.
                        </p>

                        <div className="flex flex-wrap items-center justify-center gap-4">
                            <Link to="/dashboard" className="btn-primary flex items-center gap-2 text-base px-8 py-4">
                                Launch Dashboard
                                <ArrowRight size={18} />
                            </Link>
                            <Link to="/qa" className="btn-ghost flex items-center gap-2 text-base px-8 py-4">
                                <Brain size={18} />
                                Ask AI
                            </Link>
                        </div>
                    </motion.div>

                    {/* Floating tech badges */}
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5, duration: 0.6 }}
                        className="flex flex-wrap justify-center gap-3 mt-16"
                    >
                        {['Random Forest', 'XGBoost', 'LSTM', 'BERT', 'SHAP', 'PySpark'].map((tech) => (
                            <span
                                key={tech}
                                className="px-3 py-1.5 rounded-lg bg-card/60 border border-border text-xs font-mono text-text-muted"
                            >
                                {tech}
                            </span>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* Stats Bar */}
            <section className="relative py-16 border-y border-border bg-surface/40">
                <div className="max-w-6xl mx-auto px-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {stats.map((stat, i) => (
                            <div key={i} className="text-center">
                                <div className="text-3xl md:text-4xl gradient-text mb-2">
                                    <AnimatedCounter target={stat.value} suffix={stat.suffix} decimals={stat.decimals || 0} />
                                </div>
                                <p className="text-sm text-text-muted">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section className="py-24 relative">
                <div className="max-w-7xl mx-auto px-6">
                    <motion.div
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">
                            <span className="gradient-text">Intelligence Capabilities</span>
                        </h2>
                        <p className="text-text-secondary max-w-2xl mx-auto">
                            Six specialized AI modules working in ensemble to deliver comprehensive behavioral intelligence.
                        </p>
                    </motion.div>

                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
                    >
                        {features.map((f, i) => (
                            <motion.div key={i} variants={itemVariants} className="glass-card p-6 group cursor-default">
                                <div
                                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110"
                                    style={{ backgroundColor: `${f.color}15`, color: f.color }}
                                >
                                    <f.icon size={24} />
                                </div>
                                <h3 className="text-lg font-semibold text-text-primary mb-2">{f.title}</h3>
                                <p className="text-sm text-text-secondary leading-relaxed">{f.desc}</p>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* Architecture Overview */}
            <section className="py-24 border-t border-border bg-surface/20">
                <div className="max-w-6xl mx-auto px-6">
                    <motion.div
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">
                            <span className="gradient-text">System Architecture</span>
                        </h2>
                        <p className="text-text-secondary max-w-2xl mx-auto">
                            Four-layer architecture processing 100K+ cases through distributed computing pipelines.
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-4 gap-4">
                        {[
                            { num: '01', title: 'Big Data Layer', desc: 'Spark · Hadoop · MongoDB · PostgreSQL', color: '#3b82f6' },
                            { num: '02', title: 'ML/DL Layer', desc: 'Ensemble Models · LSTM · Transformers', color: '#8b5cf6' },
                            { num: '03', title: 'AI Intelligence', desc: 'NLP · RAG · FAISS · Context-aware QA', color: '#06b6d4' },
                            { num: '04', title: 'Visualization', desc: 'Dashboards · Charts · PDF Reports', color: '#10b981' },
                        ].map((layer, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                viewport={{ once: true }}
                                className="glass-card p-6 text-center relative overflow-hidden group"
                            >
                                <div
                                    className="text-5xl font-black mb-3 opacity-10 group-hover:opacity-20 transition-opacity"
                                    style={{ color: layer.color }}
                                >
                                    {layer.num}
                                </div>
                                <h3 className="text-base font-semibold text-text-primary mb-1">{layer.title}</h3>
                                <p className="text-xs text-text-muted font-mono">{layer.desc}</p>
                                <div
                                    className="absolute bottom-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                    style={{ backgroundColor: layer.color }}
                                />
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-24 relative">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent" />
                <div className="relative max-w-3xl mx-auto px-6 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">
                            Ready to analyze?
                        </h2>
                        <p className="text-text-secondary mb-8 text-lg">
                            Access the intelligence dashboard and start generating predictive behavioral insights.
                        </p>
                        <Link to="/dashboard" className="btn-primary inline-flex items-center gap-2 text-base px-10 py-4">
                            Enter Dashboard
                            <ChevronRight size={18} />
                        </Link>
                    </motion.div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-8 border-t border-border">
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <Shield size={18} className="text-primary" />
                        <span className="text-sm font-semibold gradient-text">CBIS-AI</span>
                    </div>
                    <p className="text-xs text-text-muted">
                        Criminal Behavioral Intelligence System · Advanced ML Platform · Research Project
                    </p>
                </div>
            </footer>
        </div>
    );
}
