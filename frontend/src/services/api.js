import axios from 'axios';

// ==========================
// Base URLs
// ==========================
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8081'; // auth-service
const RECOVERY_URL = process.env.REACT_APP_RECOVERY_URL || 'http://localhost:8082'; // recovery-service
const PROFILE_URL = process.env.REACT_APP_PROFILE_URL || 'http://localhost:8083'; // profile-service

// ==========================
// Axios Instances
// ==========================
const authApi = axios.create({
    baseURL: API_BASE_URL,
    headers: { 'Content-Type': 'application/json' },
});

const profileApi = axios.create({
    baseURL: PROFILE_URL,
    headers: { 'Content-Type': 'application/json' },
});

const recoveryApi = axios.create({
    baseURL: RECOVERY_URL,
    headers: { 'Content-Type': 'application/json' },
});

// ==========================
// Request Interceptor for Auth Token
// ==========================
const addAuthToken = (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
};

authApi.interceptors.request.use(addAuthToken);
recoveryApi.interceptors.request.use(addAuthToken);
profileApi.interceptors.request.use(addAuthToken);

// ==========================
// Response Interceptor for Token Refresh
// ==========================
const setupResponseInterceptor = (instance) => {
    instance.interceptors.response.use(
        (response) => response,
        async (error) => {
            const originalRequest = error.config;

            if (error.response?.status === 401 && !originalRequest._retry) {
                originalRequest._retry = true;

                try {
                    const refreshToken = localStorage.getItem('refreshToken');
                    const response = await authApi.post('/api/auth/refresh', {
                        refreshToken,
                    });

                    const { accessToken, refreshToken: newRefreshToken } = response.data;
                    localStorage.setItem('accessToken', accessToken);
                    localStorage.setItem('refreshToken', newRefreshToken);

                    originalRequest.headers.Authorization = `Bearer ${accessToken}`;
                    return instance(originalRequest);
                } catch (refreshError) {
                    // Redirect to log in if refresh fails
                    localStorage.clear();
                    window.location.href = '/login';
                    return Promise.reject(refreshError);
                }
            }

            return Promise.reject(error);
        }
    );
};

setupResponseInterceptor(authApi);
setupResponseInterceptor(recoveryApi);
setupResponseInterceptor(profileApi);

// ==========================
// Auth & Profile API (Combined)
// ==========================
export const authAPI = {
    // Auth endpoints
    login: (credentials) => authApi.post('/api/auth/login', credentials),
    register: (userData) => authApi.post('/api/auth/register', userData),
    refresh: (tokenData) => authApi.post('/api/auth/refresh', tokenData),
    logout: (tokenData) => authApi.post('/api/auth/logout', tokenData),
    health: () => authApi.get('/api/auth/health'),
    getCurrentUser: () => authApi.get('/api/auth/users/me'),
    getUserById: (id) => authApi.get(`/api/auth/users/${id}`)
};

// ==========================
// Profile API
// ==========================
export const profileAPI = {
    // Profile endpoints (now routed through auth-service)
    getProfile: (userId) => profileApi.get(`/api/profile/${userId}`),
    updateProfile: (userId, data) => profileApi.post(`/api/profile/${userId}`, data),
    deleteProfile: (userId) => profileApi.delete(`/api/profile/${userId}`),
    getUserPreferences: (userId) => profileApi.get(`/api/profile/${userId}/preferences`),
    updatePreferences: (userId, preferences) =>
        profileApi.post(`/api/profile/${userId}/preferences`, preferences),
    profileHealth: () => profileApi.get('/api/profile/health'),
}
// ==========================
// Recovery API
// ==========================
export const recoveryAPI = {
    getFailedOperations: () => recoveryApi.get('/api/recovery/failed-operations'),
    getHealth: () => recoveryApi.get('/api/recovery/health'),
    getCircuitBreakers: () => recoveryApi.get('/api/recovery/circuit-breakers'),
    getStats: () => recoveryApi.get('/api/recovery/stats'),
    retryOperation: (id) => recoveryApi.post(`/api/recovery/retry/${id}`),
};

// ==========================
// Utility Function to Log Failures
// ==========================
export const logToRecoveryService = async (serviceName, operationType, requestData, error) => {
    try {
        await recoveryAPI.logFailure({
            serviceName,
            operationType,
            requestData: JSON.stringify(requestData),
            errorMessage: error.message || error.toString(),
        });
    } catch (logError) {
        console.error('Failed to log to recovery service:', logError);
    }
};

// ==========================
// Export Default
// ==========================
export default {
    auth: authAPI,
    recovery: recoveryAPI,
    profile: profileAPI,
    logToRecoveryService,
};
