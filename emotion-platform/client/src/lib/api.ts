import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// AI Service - direct call
export const aiApi = axios.create({
  baseURL: 'http://localhost:8000',
  timeout: 10000,
});

export const predictEmotion = async (imageBlob: Blob) => {
  const formData = new FormData();
  formData.append('file', imageBlob, 'frame.jpg');
  const res = await aiApi.post('/predict-emotion', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return res.data;
};

export const predictEmotionBase64 = async (base64: string) => {
  const res = await aiApi.post('/predict-emotion-base64', { image: base64 });
  return res.data;
};
