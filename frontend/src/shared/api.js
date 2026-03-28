import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Request interceptor for API calls to include the JWT token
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

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
};

export const applicantAPI = {
  getProfile: () => api.get('/applicant/profile'),
  updateProfile: (profileData) => api.put('/applicant/profile', profileData),
  parseResume: (formData) => api.post('/applicant/parse-resume', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  getJobs: () => api.get('/applicant/jobs'),
  getJobDetails: (id) => api.get(`/applicant/job/${id}`),
  applyToJob: (formData) => api.post('/applicant/apply', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  analyzeMatch: (jobId, resumeText) => api.post('/applicant/analyze-matching', { job_id: jobId, resume_text: resumeText }),
  optimizeResume: (jobId, resumeText) => api.post('/applicant/optimize-resume', { job_id: jobId, resume_text: resumeText }),
};

export const hrAPI = {
  getJobs: () => api.get('/hr/jobs'),
  createJob: (jobData) => api.post('/hr/job', jobData),
  getApplicants: (jobId) => api.get(`/hr/job/${jobId}/applicants`),
  getAllApplications: () => api.get('/hr/applications'),
  getApplicantProfile: (id) => api.get(`/hr/applicant/${id}/profile`),
  getApplicationDetails: (id) => api.get(`/hr/application/${id}`),
  getResumeUrl: (filename) => `${API_BASE_URL}/hr/download-resume/${filename}`,
  fetchResumeBlob: async (filename) => {
    const response = await api.get(`/hr/download-resume/${filename}`, {
      responseType: 'blob'
    });
    return window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
  },
  downloadResume: async (filename) => {
    const response = await api.get(`/hr/download-resume/${filename}`, {
      responseType: 'blob'
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
};

export const aiAPI = {
  getScore: (applicationId) => api.post(`/ai/score/${applicationId}`),
  getSuggestions: (applicationId) => api.get(`/ai/suggestions/${applicationId}`),
};

export default api;
