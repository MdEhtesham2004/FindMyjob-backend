import axios from 'axios';

const API_URL = '/api';

// Create axios instance for API calls
const apiClient = axios.create({
    baseURL: API_URL,
});

// Add token to all requests
apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('admin_token');
    console.log('apiClient interceptor - URL:', config.url);
    console.log('apiClient interceptor - Token:', token ? 'Present (' + token.length + ' chars)' : 'Missing');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle 401 errors - redirect to login
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 || error.response?.status === 403) {
            // Token expired or invalid - clear and redirect
            localStorage.removeItem('admin_token');
            localStorage.removeItem('admin_refresh_token');
            localStorage.removeItem('admin_user');
            // Only redirect if not already on login page
            if (!window.location.hash.includes('/login')) {
                window.location.href = '/#/login';
            }
        }
        return Promise.reject(error);
    }
);

export { apiClient };

export const authProvider = {
    login: async ({ username, password }) => {
        try {
            const response = await axios.post(`${API_URL}/auth/login`, {
                email: username,
                password: password,
            });

            const { user, access_token, refresh_token } = response.data;

            if (user.role !== 'admin') {
                throw new Error('Access denied. Admin only.');
            }

            // Store tokens
            localStorage.setItem('admin_token', access_token);
            if (refresh_token) {
                localStorage.setItem('admin_refresh_token', refresh_token);
            }
            localStorage.setItem('admin_user', JSON.stringify(user));
            return Promise.resolve();
        } catch (error) {
            const message = error.response?.data?.error || error.message || 'Login failed';
            throw new Error(message);
        }
    },

    logout: () => {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_refresh_token');
        localStorage.removeItem('admin_user');
        return Promise.resolve();
    },

    checkAuth: () => {
        const token = localStorage.getItem('admin_token');
        if (token) {
            return Promise.resolve();
        }
        return Promise.reject();
    },

    checkError: (error) => {
        const status = error?.response?.status || error?.status;
        if (status === 401 || status === 403) {
            localStorage.removeItem('admin_token');
            localStorage.removeItem('admin_refresh_token');
            localStorage.removeItem('admin_user');
            return Promise.reject();
        }
        return Promise.resolve();
    },

    getIdentity: () => {
        const user = JSON.parse(localStorage.getItem('admin_user') || '{}');
        return Promise.resolve({
            id: user.id,
            fullName: user.full_name || 'Admin',
        });
    },

    getPermissions: () => Promise.resolve('admin'),
};
