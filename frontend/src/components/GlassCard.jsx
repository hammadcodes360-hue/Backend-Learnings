import { motion } from 'framer-motion'

export default function GlassCard({ children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`
        relative w-full max-w-[420px]
        rounded-2xl
        border border-white/[0.12]
        bg-white/[0.06]
        backdrop-blur-xl
        shadow-[0_8px_32px_rgba(0,0,0,0.4)]
        p-8 sm:p-10
        glass-shimmer
        ${className}
      `}
    >
      {/* Top edge highlight */}
      <div className="absolute inset-x-0 top-0 h-px rounded-t-2xl bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      {children}
    </motion.div>
  )
}
