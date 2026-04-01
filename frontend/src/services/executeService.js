import api from './api'

export const executeService = {
  async executeCode(code, language, stdin = '') {
    const response = await api.post('/execute', {
      code,
      language,
      stdin
    })
    return response.data
  }
}

