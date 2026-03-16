import { motion } from 'framer-motion';

export default function GlassCard({ title, icon: Icon, children, className = '', delay = 0 }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay }}
            className={`glass-card p-6 ${className}`}
        >
            {(title || Icon) && (
                <div className="flex items-center gap-3 mb-4">
                    {Icon && (
                        <div className="p-2 rounded-lg bg-primary/10 text-primary">
                            <Icon size={20} />
                        </div>
                    )}
                    {title && (
                        <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
                    )}
                </div>
            )}
            {children}
        </motion.div>
    );
}
