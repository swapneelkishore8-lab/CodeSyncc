import { motion } from 'framer-motion'

export default function GlassCard({ 
  children, 
  className = '', 
  hover = false,
  glowColor = 'green',
  style = {},
  ...props 
}) {
  const glowColors = {
    green: 'rgba(0, 255, 148, 0.3)',
    cyan: 'rgba(0, 212, 255, 0.3)',
    violet: 'rgba(124, 58, 237, 0.3)',
    none: 'transparent'
  }

  const baseStyle = {
    background: 'rgba(22, 22, 31, 0.7)',
    backdropFilter: 'blur(20px)',
    border: '1px solid var(--border)',
    borderRadius: '16px',
    padding: '24px',
    ...style
  }

  if (hover) {
    return (
      <motion.div
        style={baseStyle}
        className={className}
        whileHover={{ 
          y: -4,
          borderColor: 'var(--accent-green)',
          boxShadow: `0 8px 30px rgba(0, 0, 0, 0.3), 0 0 20px ${glowColors[glowColor]}`
        }}
        transition={{ duration: 0.2 }}
        {...props}
      >
        {children}
      </motion.div>
    )
  }

  return (
    <div style={baseStyle} className={className} {...props}>
      {children}
    </div>
  )
}

