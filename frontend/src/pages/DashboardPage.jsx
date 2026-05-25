import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Home, Plus, Folder, Globe, Activity, Settings, 
  Search, Bell, LogOut, Play, Link as LinkIcon,
  Copy, Trash2, Users, X
} from 'lucide-react'
import CodeSyncLogo from '../components/ui/CodeSyncLogo'
import GlowButton from '../components/ui/GlowButton'
import GlassCard from '../components/ui/GlassCard'
import LanguageBadge from '../components/ui/LanguageBadge'
import UserAvatar from '../components/ui/UserAvatar'
import AvatarStack from '../components/ui/AvatarStack'
import StatusDot from '../components/ui/StatusDot'
import Modal from '../components/ui/Modal'
import { roomService } from '../services/roomService'
import { useAuth } from '../hooks/useAuth'
import { LANGUAGES, normalizeLanguageId } from '../utils/languages'
import toast from 'react-hot-toast'

// Sidebar Component
function Sidebar({ activeTab, setActiveTab, user, onLogout }) {
  const navItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'new-room', icon: Plus, label: 'New Room' },
    { id: 'my-rooms', icon: Folder, label: 'My Rooms' },
    { id: 'public-rooms', icon: Globe, label: 'Public Rooms' },
    { id: 'activity', icon: Activity, label: 'Activity' },
  ]

  return (
    <aside style={{
      width: '260px',
      height: '100vh',
      background: 'var(--bg-surface)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      position: 'fixed',
      left: 0,
      top: 0,
      zIndex: 50
    }}>
      {/* Logo Section */}
      <div style={{
        padding: '20px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <CodeSyncLogo size="md" />
        <StatusDot status="online" pulse />
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '16px 12px' }}>
        {navItems.map((item) => (
          <motion.button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            whileHover={{ x: 4 }}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 16px',
              borderRadius: '10px',
              background: activeTab === item.id ? 'rgba(0, 255, 148, 0.1)' : 'transparent',
              color: activeTab === item.id ? 'var(--accent-green)' : 'var(--text-muted)',
              border: 'none',
              cursor: 'pointer',
              marginBottom: '4px',
              transition: 'all 150ms ease',
              textAlign: 'left'
            }}
          >
            <item.icon size={18} />
            <span style={{ fontWeight: 500 }}>{item.label}</span>
          </motion.button>
        ))}
      </nav>

      {/* User Section */}
      <div style={{
        padding: '16px',
        borderTop: '1px solid var(--border)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '12px',
          background: 'var(--bg-card)',
          borderRadius: '10px',
          marginBottom: '12px'
        }}>
          <UserAvatar user={user} size="md" showStatus online />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ 
              fontWeight: 600, 
              fontSize: '0.875rem',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>
              {user?.username || 'User'}
            </div>
            <div style={{ 
              fontSize: '0.75rem', 
              color: 'var(--text-muted)' 
            }}>
              Logged in
            </div>
          </div>
        </div>
        
        <button
          onClick={onLogout}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 12px',
            borderRadius: '8px',
            background: 'transparent',
            color: 'var(--text-muted)',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 150ms ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--danger)'
            e.currentTarget.style.background = 'rgba(255, 68, 102, 0.1)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--text-muted)'
            e.currentTarget.style.background = 'transparent'
          }}
        >
          <LogOut size={16} />
          <span style={{ fontSize: '0.875rem' }}>Logout</span>
        </button>
      </div>
    </aside>
  )
}

// Room Card Component
function RoomCard({ room, onJoin, onCopyLink, onDelete, isOwner }) {
  const navigate = useNavigate()
  
  return (
    <GlassCard hover style={{ padding: '20px' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '16px'
      }}>
        <div>
          <h3 style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '1.125rem',
            fontWeight: 600,
            marginBottom: '8px'
          }}>
            {room.name}
          </h3>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <LanguageBadge language={room.language} />
            <span className="badge badge-live">LIVE</span>
          </div>
        </div>
        {isOwner && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              onDelete(room.id)
            }}
            style={{
              padding: '8px',
              borderRadius: '8px',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer'
            }}
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>
      
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Users size={14} style={{ color: 'var(--text-muted)' }} />
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            {room.participantCount || 1} participants
          </span>
        </div>
        
        <div style={{ display: 'flex', gap: '8px' }}>
          <GlowButton
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              onCopyLink(room.roomCode)
            }}
          >
            <Copy size={14} />
          </GlowButton>
          <GlowButton
            variant="primary"
            size="sm"
            onClick={() => navigate(`/room/${room.roomCode}`)}
          >
            <Play size={14} /> Join
          </GlowButton>
        </div>
      </div>
    </GlassCard>
  )
}

// Create Room Modal
function CreateRoomModal({ isOpen, onClose, onCreate }) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    language: 'javascript',
    isPublic: true,
    maxParticipants: 10
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await onCreate(formData)
      setFormData({ name: '', language: 'javascript', isPublic: true, maxParticipants: 10 })
      onClose()
    } catch (error) {
      toast.error('Failed to create room')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Room" size="md">
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '20px' }}>
          <label style={{
            display: 'block',
            marginBottom: '8px',
            fontSize: '0.875rem',
            fontWeight: 500
          }}>
            Room Name
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="My Awesome Room"
            required
            style={{
              width: '100%',
              padding: '12px 14px',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              borderRadius: '10px',
              color: 'var(--text-primary)',
              fontSize: '1rem'
            }}
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{
            display: 'block',
            marginBottom: '8px',
            fontSize: '0.875rem',
            fontWeight: 500
          }}>
            Language
          </label>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(3, 1fr)', 
            gap: '8px' 
          }}>
            {LANGUAGES.map((lang) => (
              <button
                key={lang.id}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setFormData(prev => ({ ...prev, language: lang.monacoId }));
                }}
                style={{
                  padding: '12px',
                  borderRadius: '8px',
                  background: formData.language === lang.monacoId 
                    ? 'rgba(0, 255, 148, 0.1)' 
                    : 'var(--bg-surface)',
                  border: formData.language === lang.monacoId 
                    ? '1px solid var(--accent-green)' 
                    : '1px solid var(--border)',
                  color: formData.language === lang.monacoId 
                    ? 'var(--accent-green)' 
                    : 'var(--text-primary)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                  transition: 'all 150ms ease'
                }}
              >
                <span style={{ fontSize: '1.25rem', pointerEvents: 'none' }}>{lang.icon}</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 500, pointerEvents: 'none' }}>{lang.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '8px',
            fontSize: '0.875rem',
            fontWeight: 500
          }}>
            <span>Public Room</span>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, isPublic: !formData.isPublic })}
              style={{
                width: '48px',
                height: '26px',
                borderRadius: '13px',
                background: formData.isPublic ? 'var(--accent-green)' : 'var(--bg-surface)',
                border: '1px solid var(--border)',
                position: 'relative',
                cursor: 'pointer',
                transition: 'all 150ms ease'
              }}
            >
              <span style={{
                position: 'absolute',
                top: '2px',
                left: formData.isPublic ? '22px' : '2px',
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                background: formData.isPublic ? 'var(--bg-deep)' : 'var(--text-muted)',
                transition: 'all 150ms ease'
              }} />
            </button>
          </label>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{
            display: 'block',
            marginBottom: '8px',
            fontSize: '0.875rem',
            fontWeight: 500
          }}>
            Max Participants: {formData.maxParticipants}
          </label>
          <input
            type="range"
            min="2"
            max="20"
            value={formData.maxParticipants}
            onChange={(e) => setFormData(prev => ({ ...prev, maxParticipants: parseInt(e.target.value) }))}
            style={{
              width: '100%',
              accentColor: 'var(--accent-green)'
            }}
          />
        </div>

        <GlowButton
          type="submit"
          variant="primary"
          size="lg"
          loading={loading}
          style={{ width: '100%' }}
        >
          Create Room
        </GlowButton>
      </form>
    </Modal>
  )
}

// Main Dashboard Component
export default function DashboardPage() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState('my-rooms')
  const [rooms, setRooms] = useState([])
  const [publicRooms, setPublicRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [createModalOpen, setCreateModalOpen] = useState(false)

  useEffect(() => {
    loadRooms()
  }, [])

  const loadRooms = async () => {
    setLoading(true)
    try {
      const [myRooms, pubRooms] = await Promise.all([
        roomService.getMyRooms().catch(() => []),
        roomService.getPublicRooms().catch(() => [])
      ])
      setRooms(myRooms)
      setPublicRooms(pubRooms)
    } catch (error) {
      console.error('Failed to load rooms:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateRoom = async (roomData) => {
    const room = await roomService.createRoom({
      ...roomData,
      language: normalizeLanguageId(roomData.language),
    })
    setRooms([...rooms, { ...room, participantCount: 1 }])
    toast.success('Room created!')
    navigate(`/room/${room.roomCode}`)
  }

  const handleDeleteRoom = async (roomId) => {
    try {
      await roomService.deleteRoom(roomId)
      setRooms(rooms.filter(r => r.id !== roomId))
      toast.success('Room deleted')
    } catch (error) {
      toast.error('Failed to delete room')
    }
  }

  const handleCopyLink = (roomCode) => {
    navigator.clipboard.writeText(`${window.location.origin}/room/${roomCode}`)
    toast.success('Link copied to clipboard!')
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'new-room':
        setCreateModalOpen(true)
        setActiveTab('my-rooms')
        return null
        
      case 'my-rooms':
        return (
          <div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '24px'
            }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>My Rooms</h2>
              <GlowButton variant="primary" onClick={() => setCreateModalOpen(true)}>
                <Plus size={18} /> New Room
              </GlowButton>
            </div>
            
            {loading ? (
              <div className="bento-grid">
                {[1, 2, 3].map(i => (
                  <div key={i} className="skeleton" style={{ height: '160px' }} />
                ))}
              </div>
            ) : rooms.length === 0 ? (
              <div className="empty-state">
                <Folder size={64} style={{ color: 'var(--text-muted)' }} />
                <h3 style={{ marginBottom: '8px' }}>No rooms yet</h3>
                <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
                  Create your first room to start collaborating
                </p>
                <GlowButton variant="primary" onClick={() => setCreateModalOpen(true)}>
                  <Plus size={18} /> Create Room
                </GlowButton>
              </div>
            ) : (
              <div className="bento-grid">
                {rooms.map((room) => (
                  <RoomCard
                    key={room.id}
                    room={room}
                    onJoin={() => navigate(`/room/${room.roomCode}`)}
                    onCopyLink={handleCopyLink}
                    onDelete={handleDeleteRoom}
                    isOwner={true}
                  />
                ))}
              </div>
            )}
          </div>
        )
        
      case 'public-rooms':
        return (
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px' }}>
              Public Rooms
            </h2>
            
            {loading ? (
              <div className="bento-grid">
                {[1, 2, 3].map(i => (
                  <div key={i} className="skeleton" style={{ height: '160px' }} />
                ))}
              </div>
            ) : publicRooms.length === 0 ? (
              <div className="empty-state">
                <Globe size={64} style={{ color: 'var(--text-muted)' }} />
                <h3 style={{ marginBottom: '8px' }}>No public rooms</h3>
                <p style={{ color: 'var(--text-muted)' }}>
                  Be the first to create a public room!
                </p>
              </div>
            ) : (
              <div className="bento-grid">
                {publicRooms.map((room) => (
                  <RoomCard
                    key={room.id}
                    room={room}
                    onJoin={() => navigate(`/room/${room.roomCode}`)}
                    onCopyLink={handleCopyLink}
                    onDelete={() => {}}
                    isOwner={false}
                  />
                ))}
              </div>
            )}
          </div>
        )
        
      case 'activity':
        return (
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '24px' }}>
              Recent Activity
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { icon: Play, text: 'You ran Python code in Room #123', time: '2 hours ago' },
                { icon: Users, text: 'John joined your room', time: '5 hours ago' },
                { icon: Folder, text: 'Created new room "Algorithm Practice"', time: 'Yesterday' },
              ].map((activity, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    padding: '16px',
                    background: 'var(--bg-card)',
                    borderRadius: '10px',
                    border: '1px solid var(--border)'
                  }}
                >
                  <div style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    background: 'rgba(0, 255, 148, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--accent-green)'
                  }}>
                    <activity.icon size={18} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500 }}>{activity.text}</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      {activity.time}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )
        
      default:
        return (
          <div className="empty-state">
            <Home size={64} style={{ color: 'var(--text-muted)' }} />
            <h3>Welcome to CodeSync</h3>
            <p style={{ color: 'var(--text-muted)' }}>
              Select a tab from the sidebar to get started
            </p>
          </div>
        )
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-deep)' }}>
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={user}
        onLogout={handleLogout}
      />
      
      <main style={{
        flex: 1,
        marginLeft: '260px',
        padding: '32px'
      }}>
        {/* Header */}
        <header style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '32px'
        }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '4px' }}>
              Dashboard
            </h1>
            <p style={{ color: 'var(--text-muted)' }}>
              Manage your rooms and collaborate with your team
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            {/* Search */}
            <div style={{
              position: 'relative',
              width: '300px'
            }}>
              <Search size={18} style={{
                position: 'absolute',
                left: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)'
              }} />
              <input
                type="text"
                placeholder="Search rooms..."
                style={{
                  width: '100%',
                  padding: '12px 14px 12px 44px',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  color: 'var(--text-primary)',
                  fontSize: '0.875rem'
                }}
              />
            </div>
            
            {/* Notifications */}
            <button style={{
              width: '44px',
              height: '44px',
              borderRadius: '10px',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              position: 'relative'
            }}>
              <Bell size={18} />
              <span style={{
                position: 'absolute',
                top: '8px',
                right: '8px',
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: 'var(--danger)'
              }} />
            </button>
          </div>
        </header>
        
        {/* Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>
      
      {/* Create Room Modal */}
      <CreateRoomModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreate={handleCreateRoom}
      />
    </div>
  )
}

