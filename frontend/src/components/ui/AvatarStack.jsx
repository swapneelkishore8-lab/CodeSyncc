import UserAvatar from './UserAvatar'

export default function AvatarStack({ users = [], max = 4, size = 'sm' }) {
  const visibleUsers = users.slice(0, max)
  const remaining = users.length - max

  return (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      <div style={{ display: 'flex' }}>
        {visibleUsers.map((user, index) => (
          <div
            key={user.id || index}
            style={{
              marginLeft: index > 0 ? '-8px' : '0',
              zIndex: visibleUsers.length - index,
              position: 'relative'
            }}
          >
            <UserAvatar user={user} size={size} />
          </div>
        ))}
      </div>
      {remaining > 0 && (
        <div style={{
          marginLeft: '-8px',
          width: size === 'sm' ? '32px' : '40px',
          height: size === 'sm' ? '32px' : '40px',
          borderRadius: '50%',
          background: 'var(--bg-surface)',
          border: '2px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: size === 'sm' ? '0.625rem' : '0.75rem',
          fontWeight: 600,
          color: 'var(--text-muted)'
        }}>
          +{remaining}
        </div>
      )}
    </div>
  )
}

