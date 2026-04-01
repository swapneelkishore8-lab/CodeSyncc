import api from './api.js'

export const aiService = {
  async askQuestion(code, language, prompt) {
    const response = await api.post('/ai/ask', {
      code,
      language,
      prompt
    })
    return response.data;
  }
}
