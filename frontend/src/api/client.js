import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({ baseURL: API_BASE })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
}

export const skillsAPI = {
  list: () => api.get('/skills'),
  select: (skillIds) => api.post('/skills/select', { skill_ids: skillIds }),
  my: () => api.get('/skills/my'),
  add: (skillName) => api.post('/skills', null, { params: { skill_name: skillName } }),
}

export const questionsAPI = {
  generate: (skillId, difficulty, count = 10) =>
    api.post('/questions/generate', { skill_id: skillId, difficulty, count }),
}

export const codingAPI = {
  startChallenge: (language, difficulty) =>
    api.post('/coding/start-challenge', { language, difficulty, use_ai: true }),
  submit: (payload) => api.post('/coding/submit', payload),
}

export const mcqAPI = {
  start: (skillId, category, difficulty) =>
    api.post('/mcq/start', { skill_id: skillId, category, difficulty }),
  submit: (payload) => api.post('/mcq/submit', payload),
}

export const mockAPI = {
  start: (skillId, difficulty) =>
    api.post('/mock-interview/start', { skill_id: skillId, difficulty }),
  submitAnswer: (question, answer, skillId) =>
    api.post('/mock-interview/submit-answer', { question, answer, skill_id: skillId || null }),
  history: () => api.get('/mock-interview/history'),
}

export const progressAPI = {
  dashboard: () => api.get('/progress/dashboard'),
}

export const resumeAPI = {
  analyze: (file) => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/resume/analyze', form)
  },
  companyPrep: (company, skillIds) =>
    api.post('/resume/company-prep', { company, skill_ids: skillIds }),
}

export const adminAPI = {
  users: () => api.get('/admin/users'),
  stats: () => api.get('/admin/stats'),
}

export default api
