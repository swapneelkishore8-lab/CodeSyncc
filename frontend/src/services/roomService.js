import api from './api'

export const roomService = {
  async getMyRooms() {
    const response = await api.get('/rooms/my')
    return response.data
  },

  async getPublicRooms() {
    const response = await api.get('/rooms')
    return response.data
  },

  async getRoom(roomId) {
    const response = await api.get(`/rooms/${roomId}`)
    return response.data
  },

  async createRoom(roomData) {
    const response = await api.post('/rooms', roomData)
    return response.data
  },

  async deleteRoom(roomId) {
    const response = await api.delete(`/rooms/${roomId}`)
    return response.data
  },

  async joinRoom(roomId) {
    const response = await api.post(`/rooms/${roomId}/join`)
    return response.data
  },

  async leaveRoom(roomId) {
    const response = await api.post(`/rooms/${roomId}/leave`)
    return response.data
  },

  async getMessages(roomId) {
    const response = await api.get(`/rooms/${roomId}/messages`)
    return response.data
  }
}

