import axios from 'axios'

const http = axios.create({
  baseURL: '/api',
  timeout: 15000
})

http.interceptors.response.use(
  (response) => response.data?.data,
  (error) => {
    const payload = error.response?.data
    const message =
      payload?.error?.message ||
      (error.code === 'ECONNABORTED' ? '请求超时，请稍后重试' : '网络异常，请稍后重试')

    if (
      error.response?.status === 401 &&
      !String(error.config?.url || '').includes('/auth/login')
    ) {
      window.dispatchEvent(new Event('sp:unauthorized'))
    }

    const wrapped = new Error(message)
    wrapped.status = error.response?.status
    wrapped.code = payload?.error?.code
    return Promise.reject(wrapped)
  }
)

function uploadImage(file) {
  const form = new FormData()
  form.append('file', file)
  return http.post('/admin/upload', form)
}

export const api = {
  getSite: () => http.get('/site'),

  login: (username, password) => http.post('/auth/login', { username, password }),
  logout: () => http.post('/auth/logout'),
  me: () => http.get('/auth/me'),

  saveSettings: (settings) => http.put('/admin/settings', settings),
  uploadImage,

  createGroup: (title) => http.post('/admin/groups', { title }),
  updateGroup: (id, title) => http.put(`/admin/groups/${id}`, { title }),
  deleteGroup: (id) => http.delete(`/admin/groups/${id}`),
  reorderGroups: (ids) => http.put('/admin/groups/order', { ids }),

  createCard: (payload) => http.post('/admin/cards', payload),
  updateCard: (id, payload) => http.put(`/admin/cards/${id}`, payload),
  deleteCard: (id) => http.delete(`/admin/cards/${id}`),
  reorderCards: (groupId, ids) => http.put('/admin/cards/order', { groupId, ids })
}
