import StatusDot from './StatusDot'

export default function UserAvatar({ user, size = 'md', showStatus = false, online = false }) {
  const sizes = {
    xs: '24px',
    sm: '32px',
    md: '40px',
    lg: '56px',
    xl: '80px'
  }

  const fontSizes = {
    xs: '0.625rem',
    sm: '0.75rem',
    md: '0.875rem',
    lg: '1.25rem',
    xl: '1.5rem'
  }

  const initials = user?.username 
    ? user.username.slice(0, 2).toUpperCase()
    : user?.email
    ? user.email.slice(0, 2).toUpperCase()
    : '?'

  const bgColor = user?.avatar_url 
    ? 'transparent' 
    : `hsl(${initials.charCodeAt(0) * 10}, 70%, 50%)`

  return (
    <div style={{ position: 'relative', display: 'inline-flex' }}>
      <div style={{
        width: sizes[size],
        height: sizes[size],
        borderRadius: '50%',
        background: user?.avatar_url 
          ? `url(${user.avatar_url}) center/cover`
          : bgColor,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: fontSizes[size],
        fontWeight: 600,
        color: 'var(--text-primary)',
        border: '2px solid var(--border)',
        overflow: 'hidden'
      }}>
        {!user?.avatar_url && initials}
      </div>
      {showStatus && (
        <div style={{
          position: 'absolute',
          bottom: '0',
          right: '0',
          transform: 'translate(2px, 2px)'
        }}>
          <StatusDot status={online ? 'online' : 'offline'} size="xs" pulse={online} />
        </div>
      )}
    </div>
  )
}

