import { motion } from 'framer-motion'

export default function GlowButton({ 
  children, 
  variant = 'primary', 
  size = 'md',
  onClick,
  disabled = false,
  loading = false,
  className = '',
  ...props 
}) {
  const variants = {
    primary: {
      background: 'var(--accent-green)',
      color: 'var(--bg-deep)',
      border: 'none',
      boxShadow: '0 0 20px rgba(0, 255, 148, 0.3)'
    },
    secondary: {
      background: 'transparent',
      color: 'var(--text-primary)',
      border: '1px solid var(--border)'
    },
    ghost: {
      background: 'transparent',
      color: 'var(--text-muted)',
      border: 'none'
    },
    cyan: {
      background: 'transparent',
      color: 'var(--accent-cyan)',
      border: '1px solid var(--accent-cyan)',
      boxShadow: '0 0 15px rgba(0, 212, 255, 0.2)'
    }
  }

  const sizes = {
    sm: { padding: '8px 16px', fontSize: '0.875rem' },
    md: { padding: '12px 24px', fontSize: '1rem' },
    lg: { padding: '16px 32px', fontSize: '1.125rem' }
  }

  const style = {
    ...variants[variant],
    ...sizes[size],
    borderRadius: '8px',
    fontWeight: 600,
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    transition: 'all 150ms ease',
    ...props.style
  }

  return (
    <motion.button
      style={style}
      onClick={onClick}
      disabled={disabled || loading}
      className={className}
      whileHover={!disabled ? { 
        scale: 1.02,
        boxShadow: variant === 'primary' 
          ? '0 0 30px rgba(0, 255, 148, 0.5)' 
          : '0 0 20px rgba(0, 212, 255, 0.3)'
      } : {}}
      whileTap={!disabled ? { scale: 0.97 } : {}}
      {...props}
    >
      {loading ? (
        <span style={{ 
          width: '16px', 
          height: '16px', 
          border: '2px solid currentColor',
          borderTopColor: 'transparent',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite'
        }} />
      ) : children}
    </motion.button>
  )
}

