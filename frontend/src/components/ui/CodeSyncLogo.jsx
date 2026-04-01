import { motion } from 'framer-motion'

export default function CodeSyncLogo({ animate = false, size = 'md' }) {
  const sizes = {
    sm: { font: '1rem', bracket: '0.875rem' },
    md: { font: '1.25rem', bracket: '1rem' },
    lg: { font: '1.75rem', bracket: '1.5rem' },
    xl: { font: '2.5rem', bracket: '2rem' }
  }

  const logoContent = (
    <>
      <span className="bracket" style={{ color: 'var(--accent-green)', fontSize: sizes[size].bracket }}>{'<'}</span>
      <span style={{ color: 'var(--text-primary)', fontSize: sizes[size].font }}>CodeSync</span>
      <span className="bracket" style={{ color: 'var(--accent-green)', fontSize: sizes[size].bracket }}>{'/>'}</span>
      {animate && <span className="cursor" style={{ color: 'var(--accent-green)', fontSize: sizes[size].bracket }}>{'_'}</span>}
    </>
  )

  if (animate) {
    return (
      <motion.div
        className="codesync-logo"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        {logoContent}
      </motion.div>
    )
  }

  return (
    <div className="codesync-logo" style={{ fontSize: sizes[size].font }}>
      {logoContent}
    </div>
  )
}

