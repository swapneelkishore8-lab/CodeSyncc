import { useEffect, useRef, useState, useCallback } from 'react'
import { io } from 'socket.io-client'
import { getWebSocketBaseUrl } from '../config/env.js'

export function useWebSocket(roomId, user) {
  const socketRef = useRef(null)
  const [connected, setConnected] = useState(false)
  const [participants, setParticipants] = useState([])
  const [typingUsers, setTypingUsers] = useState([])
  
  useEffect(() => {
    if (!roomId || !user) return

    // Connect to WebSocket
    const socket = io(getWebSocketBaseUrl() || window.location.origin, {
      path: '/ws',
      transports: ['websocket'],
      auth: {
        token: localStorage.getItem('token')
      }
    })

    socketRef.current = socket

    socket.on('connect', () => {
      setConnected(true)
      socket.emit('join-room', { roomId, user })
    })

    socket.on('disconnect', () => {
      setConnected(false)
    })

    socket.on('participants-update', (users) => {
      setParticipants(users)
    })

    socket.on('user-typing', ({ userId, username }) => {
      setTypingUsers(prev => {
        if (prev.find(u => u.userId === userId)) return prev
        return [...prev, { userId, username }]
      })
      
      // Remove after 3 seconds
      setTimeout(() => {
        setTypingUsers(prev => prev.filter(u => u.userId !== userId))
      }, 3000)
    })

    return () => {
      socket.emit('leave-room', { roomId })
      socket.disconnect()
    }
  }, [roomId, user])

  const emitCodeChange = useCallback((code) => {
    if (socketRef.current && connected) {
      socketRef.current.emit('code-change', { roomId, code })
    }
  }, [roomId, connected])

  const emitCursorPosition = useCallback((position) => {
    if (socketRef.current && connected) {
      socketRef.current.emit('cursor-position', { roomId, position })
    }
  }, [roomId, connected])

  const emitTyping = useCallback(() => {
    if (socketRef.current && connected) {
      socketRef.current.emit('typing', { roomId, user })
    }
  }, [roomId, user, connected])

  const subscribeToCode = useCallback((callback) => {
    if (socketRef.current) {
      socketRef.current.on('code-update', callback)
    }
  }, [])

  const subscribeToChat = useCallback((callback) => {
    if (socketRef.current) {
      socketRef.current.on('chat-message', callback)
    }
  }, [])

  return {
    socket: socketRef.current,
    connected,
    participants,
    typingUsers,
    emitCodeChange,
    emitCursorPosition,
    emitTyping,
    subscribeToCode,
    subscribeToChat
  }
}

