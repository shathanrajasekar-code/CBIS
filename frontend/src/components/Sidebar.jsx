import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard,
    MessageSquare,
    FileText,
    Settings,
    ChevronLeft,
    ChevronRight,
    Shield,
    Brain,
    Activity,
    Users,
} from 'lucide-react';

const navItems = [
    { path: '/cases', label: 'Cases', icon: Users },
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/qa', label: 'AI Q&A', icon: MessageSquare },
    { path: '/report', label: 'Reports', icon: FileText },
];

export default function Sidebar() {
    const [collapsed, setCollapsed] = useState(false);
    const location = useLocation();

    return (
        <motion.aside
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className={`relative flex flex-col h-screen bg-surface/80 backdrop-blur-xl border-r border-border
                   transition-all duration-300 ${collapsed ? 'w-20' : 'w-64'}`}
        >
            {/* Brand */}
            <div className="flex items-center gap-3 p-5 border-b border-border">
                <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
                    <Shield size={22} className="text-white" />
                </div>
                <AnimatePresence>
                    {!collapsed && (
                        <motion.div
                            initial={{ opacity: 0, width: 0 }}
                            animate={{ opacity: 1, width: 'auto' }}
                            exit={{ opacity: 0, width: 0 }}
                            className="overflow-hidden whitespace-nowrap"
                        >
                            <h1 className="text-lg font-bold gradient-text">CBIS-AI</h1>
                            <p className="text-[10px] text-text-muted tracking-widest uppercase">Intelligence System</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Navigation */}
            <nav className="flex-1 py-4 px-3 space-y-1">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200
                ${isActive
                                    ? 'bg-primary/10 text-primary shadow-lg shadow-primary/5'
                                    : 'text-text-secondary hover:text-text-primary hover:bg-white/5'}`}
                        >
                            <item.icon size={20} className={isActive ? 'text-primary' : ''} />
                            <AnimatePresence>
                                {!collapsed && (
                                    <motion.span
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="text-sm font-medium"
                                    >
                                        {item.label}
                                    </motion.span>
                                )}
                            </AnimatePresence>
                            {isActive && (
                                <motion.div
                                    layoutId="activeIndicator"
                                    className="absolute left-0 w-1 h-8 bg-primary rounded-r-full"
                                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                                />
                            )}
                        </NavLink>
                    );
                })}
            </nav>

            {/* System Status */}
            {!collapsed && (
                <div className="mx-3 mb-3 p-4 rounded-xl bg-card/50 border border-border">
                    <div className="flex items-center gap-2 mb-2">
                        <Activity size={14} className="text-success" />
                        <span className="text-xs text-text-secondary">System Status</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="pulse-dot" />
                        <span className="text-xs text-success font-medium ml-2">All Systems Online</span>
                    </div>
                </div>
            )}

            {/* Collapse Button */}
            <button
                onClick={() => setCollapsed(!collapsed)}
                className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-card border border-border
                   flex items-center justify-center text-text-muted hover:text-text-primary
                   hover:border-primary/30 transition-all duration-200 z-10"
            >
                {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>
        </motion.aside>
    );
}
