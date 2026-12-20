import axios from 'axios';

// Creiamo un'istanza di Axios con l'URL base del nostro backend Node.js
const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Interceptor: prima di ogni richiesta, controlla se c'è un token salvato nel localStorage
// e lo inserisce automaticamente nell'header "Authorization"
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default API;
