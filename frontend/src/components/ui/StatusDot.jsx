export default function StatusDot({ status = 'offline', size = 'md', pulse = false }) {
  const sizes = {
    xs: '5px',
    sm: '6px',
    md: '8px',
    lg: '12px'
  }

  const colors = {
    online: 'var(--accent-green)',
    offline: 'var(--text-muted)',
    busy: 'var(--danger)',
    away: 'var(--warning)'
  }

  return (
    <span style={{
      display: 'inline-block',
      width: sizes[size],
      height: sizes[size],
      borderRadius: '50%',
      background: colors[status] || colors.offline,
      boxShadow: status === 'online' ? `0 0 8px ${colors[status]}` : 'none',
      animation: (status === 'online' && pulse) ? 'pulse 1.5s ease-in-out infinite' : 'none'
    }} />
  )
}

