import api from './api'

export const executeService = {
  async executeCode(code, language, stdin = '') {
    const response = await api.post('/execute', {
      code,
      language,
      stdin
    })
    return response.data
  },

  async startInteractive(code, language) {
    const response = await api.post('/execute/interactive/start', {
      code,
      language
    })
    return response.data
  },

  async submitInteractiveInput(sessionId, input) {
    const response = await api.post(`/execute/interactive/${sessionId}/input`, {
      input
    })
    return response.data
  },

  async stopInteractive(sessionId) {
    await api.delete(`/execute/interactive/${sessionId}`)
  }
}
