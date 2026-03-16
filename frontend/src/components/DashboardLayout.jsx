import { Outlet } from 'react-router-dom';
import { Bell, Search, User } from 'lucide-react';
import Sidebar from './Sidebar';

export default function DashboardLayout() {
    return (
        <div className="flex h-screen overflow-hidden bg-background">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Top Bar */}
                <header className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface/40 backdrop-blur-lg">
                    <div className="flex items-center gap-4 flex-1 max-w-md">
                        <div className="relative flex-1">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                            <input
                                type="text"
                                placeholder="Search intelligence database..."
                                className="w-full pl-10 pr-4 py-2.5 bg-card/50 border border-border rounded-xl text-sm
                           text-text-primary placeholder-text-muted focus:outline-none focus:border-primary/40
                           focus:ring-1 focus:ring-primary/20 transition-all"
                            />
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button className="relative p-2.5 rounded-xl bg-card/50 border border-border hover:border-primary/30 transition-all">
                            <Bell size={18} className="text-text-secondary" />
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full" />
                        </button>
                        <div className="flex items-center gap-3 pl-3 ml-2 border-l border-border">
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-medium text-text-primary">Analyst</p>
                                <p className="text-xs text-text-muted">Level 5 Clearance</p>
                            </div>
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                                <User size={18} className="text-white" />
                            </div>
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main className="flex-1 overflow-y-auto p-6 cyber-grid">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
