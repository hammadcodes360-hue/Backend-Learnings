import { motion } from 'framer-motion'

export default function AuthCard({ children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={`
        relative w-full max-w-[440px]
        rounded-2xl
        border border-axes-border
        bg-axes-card
        p-8 sm:p-10
        ${className}
      `}
    >
      {children}
    </motion.div>
  )
}
