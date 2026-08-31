import api from './api';

const issueService = {
  requestIssue: async (bookId) => {
    const response = await api.post('/issues/request', { book_id: bookId });
    return response.data;
  },

  approveRequest: async (issueId) => {
    const response = await api.put(`/issues/${issueId}/approve`);
    return response.data;
  },

  rejectRequest: async (issueId) => {
    const response = await api.put(`/issues/${issueId}/reject`);
    return response.data;
  },

  returnBook: async (issueId) => {
    const response = await api.put(`/issues/${issueId}/return`);
    return response.data;
  },

  renewBook: async (issueId) => {
    const response = await api.put(`/issues/${issueId}/renew`);
    return response.data;
  },

  getMyHistory: async (params) => {
    const response = await api.get('/issues/my-history', { params });
    return response.data;
  },

  getAllIssues: async (params) => {
    const response = await api.get('/issues/', { params });
    return response.data;
  },
};

export default issueService;
