import api from './api';

const favoriteService = {
  addFavorite: async (bookId) => {
    const response = await api.post(`/favorites/${bookId}`);
    return response.data;
  },

  removeFavorite: async (bookId) => {
    const response = await api.delete(`/favorites/${bookId}`);
    return response.data;
  },

  listFavorites: async () => {
    const response = await api.get('/favorites/');
    return response.data;
  },

  checkFavorite: async (bookId) => {
    const response = await api.get(`/favorites/check/${bookId}`);
    return response.data;
  },
};

export default favoriteService;
