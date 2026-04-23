import api from './axios';

export const authService = {
  register: (data: { name: string; email: string; password: string; role: string; schoolId?: number }) =>
    api.post('/register', data),
  login: (data: { email: string; password: string }) => api.post('/login', data),
  me: () => api.get('/me'),
};

export const schoolService = {
  getAll: () => api.get('/api/v1/schools'),
  create: (data: { name: string; description?: string; color?: string }) => api.post('/api/v1/schools', data),
  update: (id: number, data: Partial<{ name: string; description?: string; color?: string }>) =>
    api.put(`/api/v1/schools/${id}`, data),
  delete: (id: number) => api.delete(`/api/v1/schools/${id}`),
};

export const blockService = {
  getAll: () => api.get('/api/v1/blocks'),
  getBySchool: (schoolId: number) => api.get(`/api/v1/blocks?schoolId=${schoolId}`),
};

export const roomService = {
  getAll: () => api.get('/api/v1/rooms'),
  getByBlock: (blockId: number) => api.get(`/api/v1/rooms?blockId=${blockId}`),
};

export const scheduleService = {
  getByRoom: (roomId: number) => api.get(`/api/v1/schedules/room/${roomId}`),
  create: (data: { roomId: number; day: string; startHour: number; teacherId: number; subject: string }) =>
    api.post('/api/v1/schedules', data),
  delete: (id: number) => api.delete(`/api/v1/schedules/${id}`),
};

export const searchService = {
  searchTeachers: (query: string) => api.get(`/api/v1/search/teachers?name=${query}`),
  getTeacherClasses: (id: number) => api.get(`/api/v1/search/teachers/${id}`),
};