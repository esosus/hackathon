import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

// Создаем экземпляр axios с базовой конфигурацией
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Важно! Отправляем cookies с каждым запросом
});

// Интерцептор для добавления токена к каждому запросу (на случай если используется Authorization header)
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Интерцептор для обработки ошибок
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Если получили 401, удаляем токен и перенаправляем на логин
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (username, password) =>
    api.post('/auth/signin', { username, password }),
  
  signup: (username, firstName, lastName, email, password) =>
    api.post('/auth/signup', { username, firstName, lastName, email, password }),
  
  logout: () =>
    api.post('/auth/logout'),
  
  checkAuth: () =>
    api.get('/auth/check'),
};

// Hackathons API
export const hackathonsAPI = {
  getAll: (page = 0, size = 25) =>
    api.get('/hackathons', { params: { page, size } }),
  
  getById: (id) =>
    api.get(`/hackathons/${id}`),
  
  create: (data) =>
    api.post('/hackathons', data),
  
  updateStatus: (hackathonId, status) =>
    api.put(`/hackathons/${hackathonId}/status`, null, { params: { status } }),
  
  getLeaderboard: (hackathonId) =>
    api.get(`/hackathons/${hackathonId}/leaderboard`),
};

// Teams API
export const teamsAPI = {
  getAll: (page = 0, size = 25) => 
    api.get('/teams', { params: { page, size } }),
  
  getById: (id) => 
    api.get(`/teams/${id}`),
  
  getByHackathonId: (hackathonId) => 
    api.get(`/teams/hackathon/${hackathonId}`),
  
  create: (name, description) =>
    api.post('/teams', { name, description }),
  
  addMember: (teamId, username) =>
    api.put(`/teams/${teamId}/members`, { username }),
  
  removeMember: (teamId, memberId) =>
    api.delete(`/teams/${teamId}/members/${memberId}`),
  
  registerForHackathon: (teamId, hackathonId) =>
    api.post(`/teams/${teamId}/register/${hackathonId}`),
};

// Tasks API
export const tasksAPI = {
  getByHackathonId: (hackathonId) =>
    api.get(`/tasks/hackathon/${hackathonId}`),
  
  getById: (taskId) =>
    api.get(`/tasks/${taskId}`),
  
  create: (data) =>
    api.post('/tasks', data),
};

// Submissions API
export const submissionsAPI = {
  create: (data) =>
    api.post('/submissions', data),
  
  getByTaskId: (taskId) =>
    api.get(`/submissions/task/${taskId}`),
  
  getByTeamAndTask: (teamId, taskId) =>
    api.get(`/submissions/team/${teamId}/task/${taskId}`),
  
  getMyTeamSubmissions: (taskId) =>
    api.get(`/submissions/my-team/task/${taskId}`),
  
  approve: (submissionId, score) =>
    api.put(`/submissions/${submissionId}/approve`, null, { params: { score } }),
};

export default api;