import { BASE_URL } from "@env";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

const api = axios.create({
  baseURL: BASE_URL || "http://192.168.2.44:3000",
  timeout: 5000,
});

// Logs simples para iniciantes
api.interceptors.request.use((config) => {
  try {
    console.log('[API] Request:', (config.method || '').toUpperCase(), config.url, config.data || config.params || '');
  } catch (e) {
    console.log('[API] Request log error', e);
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    try {
      console.log('[API] Response:', response.status, response.config.url, response.data);
    } catch (e) {
      console.log('[API] Response log error', e);
    }
    return response;
  },
  (error) => {
    try {
      console.log('[API] Response Error:', error?.response?.status, error?.config?.url, error?.response?.data || error?.message);
    } catch (e) {
      console.log('[API] Response error log failed', e);
    }
    return Promise.reject(error);
  }
);

// Simplicidade para iniciantes:
// - Não usamos interceptors assíncronos aqui.
// - Chamem `initAuth()` na inicialização do app.
// - Chamem `setAuthToken(token)` depois do login, e `setAuthToken(null)` no logout.

export async function setAuthToken(token: string | null) {
  try {
    if (token) {
      await AsyncStorage.setItem("token", token);
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      console.log('[API] setAuthToken: token salvo');
    } else {
      await AsyncStorage.removeItem("token");
      delete api.defaults.headers.common["Authorization"];
      console.log('[API] setAuthToken: token removido');
    }
  } catch (e) {
    console.warn("setAuthToken error:", e);
  }
}

export async function initAuth() {
  try {
    const token = await AsyncStorage.getItem("token");
    if (token) {
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      console.log('[API] initAuth: token carregado');
    } else {
      console.log('[API] initAuth: sem token');
    }
  } catch (e) {
    console.warn("initAuth error:", e);
  }
}

export default api;