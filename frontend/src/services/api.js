import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Create axios instance
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor - add auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor - handle token refresh
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // If 401 and not already retrying and we have tokens
        if (error.response?.status === 401 && !originalRequest._retry) {
            const refreshToken = localStorage.getItem('refresh_token');

            // Only try to refresh if we have a refresh token
            if (refreshToken) {
                originalRequest._retry = true;

                try {
                    const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {}, {
                        headers: {
                            Authorization: `Bearer ${refreshToken}`,
                        },
                    });

                    const { access_token } = response.data;
                    localStorage.setItem('access_token', access_token);

                    originalRequest.headers.Authorization = `Bearer ${access_token}`;
                    return api(originalRequest);
                } catch (refreshError) {
                    // Refresh failed, logout only if we had tokens
                    localStorage.removeItem('access_token');
                    localStorage.removeItem('refresh_token');
                    localStorage.removeItem('user');
                    window.location.href = '/login';
                    return Promise.reject(refreshError);
                }
            }
            // No refresh token - don't redirect, just reject (let component handle it)
        }

        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    refresh: () => api.post('/auth/refresh'),
    getProfile: () => api.get('/auth/me'),
    updateProfile: (data) => api.put('/auth/me', data),
    changePassword: (data) => api.post('/auth/change-password', data),
};

// Jobs API
export const jobsAPI = {
    getJobs: (params) => api.get('/jobs', { params }),
    getJob: (id) => api.get(`/jobs/${id}`),
    getFeaturedJobs: () => api.get('/jobs/featured'),
    createJob: (data) => api.post('/jobs', data),
    updateJob: (id, data) => api.put(`/jobs/${id}`, data),
    deleteJob: (id) => api.delete(`/jobs/${id}`),
};

// Applications API
export const applicationsAPI = {
    apply: (data) => api.post('/applications', data),
    getMyApplications: (params) => api.get('/applications', { params }),
    getApplication: (id) => api.get(`/applications/${id}`),
    withdrawApplication: (id) => api.post(`/applications/${id}/withdraw`),
};

// Saved Jobs API
export const savedJobsAPI = {
    saveJob: (jobId) => api.post('/saved-jobs', { job_id: jobId }),
    getSavedJobs: (params) => api.get('/saved-jobs', { params }),
    unsaveJob: (id) => api.delete(`/saved-jobs/${id}`),
    unsaveByJobId: (jobId) => api.delete(`/saved-jobs/job/${jobId}`),
    checkIfSaved: (jobId) => api.get(`/saved-jobs/check/${jobId}`),
};

// Companies API
export const companiesAPI = {
    getCompanies: (params) => api.get('/companies', { params }),
    getCompany: (id) => api.get(`/companies/${id}`),
};

// Upload API
export const uploadAPI = {
    uploadResume: (file) => {
        const formData = new FormData();
        formData.append('file', file);
        return api.post('/upload/resume', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
    },
    deleteResume: () => api.delete('/upload/resume'),
};

export default api;
