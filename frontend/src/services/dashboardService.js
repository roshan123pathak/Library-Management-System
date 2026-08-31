import api from './api';

const dashboardService = {
  getAdminStats: async () => {
    const response = await api.get('/dashboard/stats');
    return response.data;
  },

  getRecentActivity: async (limit) => {
    const response = await api.get('/dashboard/recent-activity', { params: { limit } });
    return response.data;
  },

  getStudentDashboard: async () => {
    const response = await api.get('/dashboard/student');
    return response.data;
  },
};

export default dashboardService;
