import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL || "/api";

export const apiClient = axios.create({
  baseURL,
  withCredentials: true, // refresh token is delivered as an httpOnly cookie
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let isRefreshing = false;
let pendingQueue = [];

function resolveQueue(error, accessToken) {
  pendingQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(accessToken);
  });
  pendingQueue = [];
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;
    const isAuthRoute = config?.url?.includes("/auth/login") || config?.url?.includes("/auth/register");

    if (response?.status !== 401 || config._retry || isAuthRoute) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      // Another request already triggered a refresh; wait for it instead
      // of firing a second /auth/refresh call.
      return new Promise((resolve, reject) => {
        pendingQueue.push({ resolve, reject });
      })
        .then((accessToken) => {
          config.headers.Authorization = `Bearer ${accessToken}`;
          config._retry = true;
          return apiClient(config);
        })
        .catch((err) => Promise.reject(err));
    }

    config._retry = true;
    isRefreshing = true;

    try {
      const { data } = await apiClient.post("/auth/refresh");
      const newAccessToken = data.data.accessToken;
      localStorage.setItem("accessToken", newAccessToken);
      resolveQueue(null, newAccessToken);
      config.headers.Authorization = `Bearer ${newAccessToken}`;
      return apiClient(config);
    } catch (refreshError) {
      resolveQueue(refreshError, null);
      localStorage.removeItem("accessToken");
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default apiClient;
