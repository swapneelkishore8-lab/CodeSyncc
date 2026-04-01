import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Editor from '@monaco-editor/react'
import { 
  Play, Share2, Settings, ChevronLeft, ChevronRight, 
  Send, Trash2, Copy, Check, Terminal, MessageSquare,
  Users, Wifi, WifiOff, X, MoreVertical
} from 'lucide-react'
import CodeSyncLogo from '../components/ui/CodeSyncLogo'
import GlowButton from '../components/ui/GlowButton'
import LanguageBadge from '../components/ui/LanguageBadge'
import UserAvatar from '../components/ui/UserAvatar'
import StatusDot from '../components/ui/StatusDot'
import { roomService } from '../services/roomService'
import { executeService } from '../services/executeService'
import { aiService } from '../services/aiService'
import { LANGUAGES, DEFAULT_CODE, getCursorColor } from '../utils/languages'
import toast from 'react-hot-toast'

// Custom Monaco Editor Theme
const codesyncTheme = {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '6B6B8A', fontStyle: 'italic' },
    { token: 'keyword', foreground: 'FF4466' },
    { token: 'string', foreground: '00FF94' },
    { token: 'number', foreground: 'FFB800' },
    { token: 'type', foreground: '00D4FF' },
    { token: 'function', foreground: '7C3AED' },
    { token: 'variable', foreground: 'E8E8F0' },
  ],
  colors: {
    'editor.background': '#0d0d12',
    'editor.foreground': '#E8E8F0',
    'editor.lineHighlightBackground': '#16161F',
    'editor.selectionBackground': '#7C3AED40',
    'editorCursor.foreground': '#00FF94',
    'editorLineNumber.foreground': '#6B6B8A',
    'editorLineNumber.activeForeground': '#E8E8F0',
    'editor.selectionHighlightBackground': '#00FF9420',
    'editorIndentGuide.background': '#1E1E2E',
    'editorIndentGuide.activeBackground': '#3E3E5E',
  }
}

// Top Bar Component
function TopBar({ room, participants, connected, onRun, onShare, onLeave, running, onOpenAI }) {
  const [copied, setCopied] = useState(false)
  
  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    toast.success('Link copied!')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <header style={{
      height: '56px',
      background: 'var(--bg-surface)',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 16px',
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 100
    }}>
      {/* Left Section */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button
          onClick={onLeave}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 12px',
            borderRadius: '8px',
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            transition: 'all 150ms ease'
          }}
        >
          <ChevronLeft size={18} />
        </button>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <CodeSyncLogo size="sm" />
          <span style={{ color: 'var(--border)' }}>|</span>
          <span style={{ 
            fontFamily: 'var(--font-mono)', 
            fontWeight: 600,
            color: 'var(--text-primary)'
          }}>
            {room?.name || 'Room'}
          </span>
          <button
            onClick={handleCopy}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 8px',
              borderRadius: '4px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              fontSize: '0.75rem',
              fontFamily: 'var(--font-mono)'
            }}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {room?.roomCode}
          </button>
        </div>
      </div>

      {/* Center Section */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <LanguageBadge language={room?.language || 'javascript'} />
      </div>

      {/* Right Section */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Participants */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {participants.slice(0, 3).map((p, i) => (
            <UserAvatar 
              key={p.id || i} 
              user={p} 
              size="sm" 
              style={{ 
                marginLeft: i > 0 ? '-8px' : 0,
                border: `2px solid ${p.cursorColor || getCursorColor(i)}`
              }} 
            />
          ))}
          {participants.length > 3 && (
            <span style={{ 
              fontSize: '0.75rem', 
              color: 'var(--text-muted)',
              marginLeft: '4px'
            }}>
              +{participants.length - 3}
            </span>
          )}
        </div>

        {/* Connection Status */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '6px 10px',
          borderRadius: '6px',
          background: connected ? 'rgba(0, 255, 148, 0.1)' : 'rgba(255, 68, 102, 0.1)',
          color: connected ? 'var(--accent-green)' : 'var(--danger)',
          fontSize: '0.75rem',
          fontWeight: 500
        }}>
          {connected ? <Wifi size={12} /> : <WifiOff size={12} />}
          {connected ? 'Connected' : 'Disconnected'}
        </div>

        {/* Run Button */}
        <GlowButton
          variant="primary"
          size="sm"
          onClick={onRun}
          loading={running}
          disabled={!connected}
        >
          <Play size={14} /> Run
        </GlowButton>

        {/* Ask AI Button */}
        <GlowButton
          variant="ghost"
          size="sm"
          onClick={onOpenAI}
          style={{ background: 'rgba(124, 58, 237, 0.1)', color: '#00D4FF', border: '1px solid rgba(124, 58, 237, 0.3)' }}
        >
          ✨ Ask AI
        </GlowButton>

        {/* Share Button */}
        <GlowButton
          variant="ghost"
          size="sm"
          onClick={handleCopy}
        >
          {copied ? <Check size={14} /> : <Share2 size={14} />}
        </GlowButton>
      </div>
    </header>
  )
}

// Chat Panel Component
function ChatPanel({ messages, onSendMessage, typingUsers }) {
  const [input, setInput] = useState('')
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (input.trim()) {
      onSendMessage(input)
      setInput('')
    }
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      background: 'var(--bg-surface)'
    }}>
      {/* Header */}
      <div style={{
        padding: '12px 16px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <MessageSquare size={16} />
          <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Chat</span>
        </div>
        {messages.length > 0 && (
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {messages.length} messages
          </span>
        )}
      </div>

      {/* Messages */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}>
        {messages.map((msg, i) => (
          <motion.div
            key={msg.id || i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`chat-message ${msg.isSystem ? 'system' : ''}`}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '4px'
            }}
          >
            {!msg.isSystem && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <UserAvatar user={msg.user} size="xs" />
                <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>
                  {msg.username || 'User'}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            )}
            <div style={{ 
              paddingLeft: msg.isSystem ? 0 : '32px',
              color: msg.isSystem ? 'var(--text-muted)' : 'var(--text-primary)',
              fontStyle: msg.isSystem ? 'italic' : 'normal'
            }}>
              {msg.content}
            </div>
          </motion.div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Typing Indicator */}
      {typingUsers.length > 0 && (
        <div style={{
          padding: '8px 16px',
          fontSize: '0.75rem',
          color: 'var(--text-muted)',
          fontStyle: 'italic'
        }}>
          {typingUsers.map(u => u.username).join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSubmit} style={{
        padding: '12px 16px',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        gap: '8px'
      }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          style={{
            flex: 1,
            padding: '10px 14px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            color: 'var(--text-primary)',
            fontSize: '0.875rem'
          }}
        />
        <button
          type="submit"
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '8px',
            background: 'var(--accent-green)',
            border: 'none',
            color: 'var(--bg-deep)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer'
          }}
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  )
}

// AI Panel Component
function AiPanel({ code, language }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMsg = { role: 'user', content: input }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const result = await aiService.askQuestion(code, language, input)
      setMessages(prev => [...prev, { role: 'assistant', content: result.answer }])
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: err.response?.data?.message || 'Error communicating with AI Assistant.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      background: 'var(--bg-surface)'
    }}>
      <div style={{
        padding: '12px 16px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        background: 'var(--bg-card)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.2rem' }}>✨</span>
          <span style={{ fontWeight: 600, fontSize: '0.875rem', background: 'linear-gradient(90deg, #7C3AED, #00D4FF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>AI Assistant</span>
        </div>
      </div>

      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '20px', fontSize: '0.875rem' }}>
            Ask me anything about your code! I'm here to help you debug and learn.
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
            gap: '4px'
          }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {msg.role === 'user' ? 'You' : 'CodeSync AI'}
            </span>
            <div style={{
              background: msg.role === 'user' ? 'var(--accent-green)' : 'var(--bg-card)',
              color: msg.role === 'user' ? 'var(--bg-deep)' : 'var(--text-primary)',
              padding: '8px 12px',
              borderRadius: '8px',
              maxWidth: '90%',
              fontSize: '0.875rem',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              border: msg.role === 'user' ? 'none' : '1px solid var(--border)'
            }}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', gap: '4px', padding: '8px', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            <span>Thinking...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} style={{
        padding: '12px 16px',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        gap: '8px'
      }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask AI about your code..."
          disabled={loading}
          style={{
            flex: 1,
            padding: '10px 14px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            color: 'var(--text-primary)',
            fontSize: '0.875rem'
          }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '8px',
            background: 'var(--accent-green)',
            border: 'none',
            color: 'var(--bg-deep)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1
          }}
        >
           <Send size={16} />
        </button>
      </form>
    </div>
  )
}

// Output Panel Component
function OutputPanel({ output, status, stats, onClear, stdin, setStdin }) {
  const [activeTab, setActiveTab] = useState('output')

  const getStatusColor = () => {
    switch (status) {
      case 'accepted': return 'var(--accent-green)'
      case 'error': return 'var(--danger)'
      case 'running': return 'var(--warning)'
      default: return 'var(--text-muted)'
    }
  }

  const getStatusIcon = () => {
    switch (status) {
      case 'accepted': return '✅'
      case 'error': return '❌'
      case 'running': return '⏳'
      default: return '📝'
    }
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      background: 'var(--bg-surface)',
      borderLeft: '1px solid var(--border)'
    }}>
      {/* Tabs */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid var(--border)',
        background: 'var(--bg-card)'
      }}>
        {['Output', 'Input', 'Console'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab.toLowerCase())}
            style={{
              padding: '12px 16px',
              background: activeTab === tab.toLowerCase() ? 'var(--bg-surface)' : 'transparent',
              border: 'none',
              borderBottom: activeTab === tab.toLowerCase() ? '2px solid var(--accent-green)' : '2px solid transparent',
              color: activeTab === tab.toLowerCase() ? 'var(--text-primary)' : 'var(--text-muted)',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: 500
            }}
          >
            {tab}
          </button>
        ))}
        <div style={{ marginLeft: 'auto', padding: '12px 16px' }}>
          {status && (
            <span style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.75rem',
              fontWeight: 600,
              color: getStatusColor()
            }}>
              <span>{getStatusIcon()}</span>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
          )}
        </div>
      </div>

      {/* Output Content */}
      <div style={{
        flex: 1,
        overflow: 'auto',
        padding: '16px',
        fontFamily: 'var(--font-mono)',
        fontSize: '0.875rem',
        background: '#0d0d12'
      }}>
        {activeTab === 'input' ? (
          <textarea
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            placeholder="Enter standard input here..."
            spellCheck="false"
            style={{
              width: '100%',
              height: '100%',
              background: 'transparent',
              border: 'none',
              color: 'var(--text-primary)',
              fontFamily: 'inherit',
              fontSize: 'inherit',
              resize: 'none',
              outline: 'none',
              padding: '0'
            }}
          />
        ) : activeTab === 'output' ? (
          output ? (
            <pre style={{ 
              margin: 0, 
              whiteSpace: 'pre-wrap', 
              wordBreak: 'break-word',
              color: status === 'error' ? 'var(--danger)' : 'var(--text-primary)'
            }}>
              {output}
            </pre>
          ) : (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: 'var(--text-muted)'
            }}>
              <Terminal size={32} style={{ marginBottom: '8px', opacity: 0.5 }} />
              <span style={{ fontSize: '0.875rem' }}>Run your code to see output</span>
            </div>
          )
        ) : (
          <div style={{ padding: '0', color: 'var(--text-muted)' }}>Console output...</div>
        )}
      </div>

      {/* Stats */}
      {stats && (
        <div style={{
          padding: '12px 16px',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          gap: '16px',
          fontSize: '0.75rem',
          color: 'var(--text-muted)'
        }}>
          {stats.time && <span>⏱️ {stats.time}</span>}
          {stats.memory && <span>💾 {stats.memory}</span>}
        </div>
      )}

      {/* Actions */}
      <div style={{
        padding: '12px 16px',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        justifyContent: 'flex-end'
      }}>
        <button
          onClick={onClear}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 12px',
            borderRadius: '6px',
            background: 'transparent',
            border: '1px solid var(--border)',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            fontSize: '0.75rem'
          }}
        >
          <Trash2 size={12} /> Clear
        </button>
      </div>
    </div>
  )
}

// Main Room Page Component
export default function RoomPage() {
  const { roomId } = useParams()
  const navigate = useNavigate()
  
  const [room, setRoom] = useState(null)
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState('javascript')
  const [participants, setParticipants] = useState([])
  const [messages, setMessages] = useState([])
  const [typingUsers, setTypingUsers] = useState([])
  const [stdin, setStdin] = useState('')
  const [output, setOutput] = useState('')
  const [outputStatus, setOutputStatus] = useState(null)
  const [executionStats, setExecutionStats] = useState(null)
  const [running, setRunning] = useState(false)
  const [connected, setConnected] = useState(false)
  const [loading, setLoading] = useState(true)
  const [chatOpen, setChatOpen] = useState(true)
  const [rightPanelTab, setRightPanelTab] = useState('chat') // 'chat' or 'output'
  
  const editorRef = useRef(null)
  const typingTimeoutRef = useRef(null)

  // Load room data
  useEffect(() => {
    loadRoom()
  }, [roomId])

  const loadRoom = async () => {
    setLoading(true)
    try {
      const roomData = await roomService.getRoom(roomId)
      setRoom(roomData)
      setCode(roomData.currentCode || DEFAULT_CODE[javascript] || DEFAULT_CODE.javascript)
      setLanguage(roomData.language || 'javascript')
      setConnected(true)
    } catch (error) {
      // For demo, create mock room
      setRoom({
        id: roomId,
        name: `Room ${roomId}`,
        roomCode: roomId,
        language: 'javascript'
      })
      setCode(DEFAULT_CODE.javascript)
      setConnected(true)
    } finally {
      setLoading(false)
    }
  }

  // Handle code change
  const handleCodeChange = (value) => {
    setCode(value)
    
    // Emit typing indicator
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }
  }

  // Run code
  const handleRunCode = async () => {
    setRunning(true)
    setOutputStatus('running')
    setRightPanelTab('output')
    setOutput('Running code...\n')
    
    try {
      const result = await executeService.executeCode(code, language, stdin)
      setOutput(result.output || result.stderr || 'No output')
      setOutputStatus(result.status?.toLowerCase() || 'accepted')
      setExecutionStats({
        time: result.time ? `${result.time}ms` : undefined,
        memory: result.memory ? `${result.memory}KB` : undefined
      })
      
      if (result.status === 'accepted') {
        toast.success('Code executed successfully!')
      }
    } catch (error) {
      setOutput(error.response?.data?.output || 'Error executing code')
      setOutputStatus('error')
      toast.error('Execution failed')
    } finally {
      setRunning(false)
    }
  }

  // Send chat message
  const handleSendMessage = (content) => {
    const newMessage = {
      id: Date.now(),
      content,
      user: { username: 'You' },
      createdAt: new Date().toISOString(),
      isSystem: false
    }
    setMessages([...messages, newMessage])
  }

  // Leave room
  const handleLeave = async () => {
    try {
      await roomService.leaveRoom(roomId)
    } catch (e) {
      // Ignore errors
    }
    navigate('/dashboard')
  }

  // Clear output
  const handleClearOutput = () => {
    setOutput('')
    setOutputStatus(null)
    setExecutionStats(null)
  }

  if (loading) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-deep)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <CodeSyncLogo size="xl" animate />
          <p style={{ color: 'var(--text-muted)', marginTop: '16px' }}>Loading room...</p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-deep)' }}>
      {/* Top Bar */}
      <TopBar
        room={room}
        participants={participants}
        connected={connected}
        onRun={handleRunCode}
        onShare={() => {}}
        onLeave={handleLeave}
        running={running}
        onOpenAI={() => setRightPanelTab('ai')}
      />

      {/* Main Content */}
      <div style={{
        display: 'flex',
        flex: 1,
        marginTop: '56px',
        height: 'calc(100vh - 56px)'
      }}>
        {/* Editor Panel */}
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0
        }}>
          <Editor
            height="100%"
            language={language}
            value={code}
            onChange={handleCodeChange}
            theme="codesync"
            onMount={(editor) => {
              editorRef.current = editor
              
              // Define custom theme
              monaco.editor.defineTheme('codesync', codesyncTheme)
              monaco.editor.setTheme('codesync')
            }}
            options={{
              fontSize: 14,
              fontFamily: "'JetBrains Mono', monospace",
              fontLigatures: true,
              minimap: { enabled: true },
              scrollBeyondLastLine: false,
              lineNumbers: 'on',
              renderLineHighlight: 'all',
              cursorBlinking: 'smooth',
              cursorSmoothCaretAnimation: 'on',
              smoothScrolling: true,
              padding: { top: 16 },
              folding: true,
              wordWrap: 'on',
              automaticLayout: true,
            }}
          />
        </div>

        {/* Right Panel (Chat + Output) */}
        <div style={{
          width: '380px',
          display: 'flex',
          flexDirection: 'column',
          borderLeft: '1px solid var(--border)'
        }}>
          {/* Panel Tabs */}
          <div style={{
            display: 'flex',
            background: 'var(--bg-card)',
            borderBottom: '1px solid var(--border)'
          }}>
            <button
              onClick={() => setRightPanelTab('chat')}
              style={{
                flex: 1,
                padding: '14px',
                background: rightPanelTab === 'chat' ? 'var(--bg-surface)' : 'transparent',
                border: 'none',
                borderBottom: rightPanelTab === 'chat' ? '2px solid var(--accent-green)' : '2px solid transparent',
                color: rightPanelTab === 'chat' ? 'var(--text-primary)' : 'var(--text-muted)',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.875rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <MessageSquare size={16} /> Chat
            </button>
            <button
              onClick={() => setRightPanelTab('output')}
              style={{
                flex: 1,
                padding: '14px',
                background: rightPanelTab === 'output' ? 'var(--bg-surface)' : 'transparent',
                border: 'none',
                borderBottom: rightPanelTab === 'output' ? '2px solid var(--accent-green)' : '2px solid transparent',
                color: rightPanelTab === 'output' ? 'var(--text-primary)' : 'var(--text-muted)',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.875rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <Terminal size={16} /> Output
            </button>
            <button
              onClick={() => setRightPanelTab('ai')}
              style={{
                flex: 1,
                padding: '14px',
                background: rightPanelTab === 'ai' ? 'var(--bg-surface)' : 'transparent',
                border: 'none',
                borderBottom: rightPanelTab === 'ai' ? '2px solid rgba(124, 58, 237, 1)' : '2px solid transparent',
                color: rightPanelTab === 'ai' ? 'var(--text-primary)' : 'var(--text-muted)',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.875rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <span style={{ fontSize: '1.2rem', lineHeight: 1 }}>✨</span> AI
            </button>
          </div>

          {/* Panel Content */}
          <div style={{ flex: 1, overflow: 'hidden' }}>
            {rightPanelTab === 'chat' ? (
              <ChatPanel
                messages={messages}
                onSendMessage={handleSendMessage}
                typingUsers={typingUsers}
              />
            ) : rightPanelTab === 'output' ? (
              <OutputPanel
                output={output}
                status={outputStatus}
                stats={executionStats}
                onClear={handleClearOutput}
                stdin={stdin}
                setStdin={setStdin}
              />
            ) : (
              <AiPanel code={code} language={language} />
            )}
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div style={{
        height: '24px',
        background: 'var(--bg-surface)',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px',
        fontSize: '0.75rem',
        color: 'var(--text-muted)'
      }}>
        <div style={{ display: 'flex', gap: '16px' }}>
          <span>{language}</span>
          <span>UTF-8</span>
        </div>
        <div style={{ display: 'flex', gap: '16px' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <StatusDot status={connected ? 'online' : 'offline'} size="xs" pulse={connected} />
            {participants.length} users connected
          </span>
        </div>
      </div>
    </div>
  )
}

