import apiClient from './config';

export const transactionService = {
  getSummary: async () => {
    try {
      const response = await apiClient.get('/transactions/summary');
      return response.data;
    } catch (error) {
      const err = error.response?.data || { message: 'Failed to fetch summary' };
      return { success: false, message: err.message || 'Failed to fetch summary' };
    }
  },
  list: async (type) => {
    try {
      const response = await apiClient.get('/transactions', { params: type ? { type } : {} });
      return response.data;
    } catch (error) {
      const err = error.response?.data || { message: 'Failed to fetch transactions' };
      return { success: false, message: err.message || 'Failed to fetch transactions' };
    }
  },
  add: async ({ amount, type, category, date, note }) => {
    try {
      const response = await apiClient.post('/transactions', { amount, type, category, date, note });
      return response.data;
    } catch (error) {
      const err = error.response?.data || { message: 'Failed to add transaction' };
      return { success: false, message: err.message || 'Failed to add transaction' };
    }
  },
  remove: async (id) => {
    try {
      const response = await apiClient.delete(`/transactions/${id}`);
      return response.data;
    } catch (error) {
      const err = error.response?.data || { message: 'Failed to delete transaction' };
      return { success: false, message: err.message || 'Failed to delete transaction' };
    }
  },
  recent: async () => {
    try {
      const response = await apiClient.get('/transactions/recent');
      return response.data;
    } catch (error) {
      const err = error.response?.data || { message: 'Failed to fetch recent transactions' };
      return { success: false, message: err.message || 'Failed to fetch recent transactions' };
    }
  },
  byCategory: async () => {
    try {
      const response = await apiClient.get('/transactions/categories');
      return response.data;
    } catch (error) {
      const err = error.response?.data || { message: 'Failed to fetch category summary' };
      return { success: false, message: err.message || 'Failed to fetch category summary' };
    }
  },
  timeSeries: async (granularity = 'month') => {
    try {
      const response = await apiClient.get('/transactions/timeseries', { params: { granularity } });
      return response.data;
    } catch (error) {
      const err = error.response?.data || { message: 'Failed to fetch time series' };
      return { success: false, message: err.message || 'Failed to fetch time series' };
    }
  },
  exportUrl: async () => {
    // Build an export URL including token for convenience
    const baseUrl = apiClient.defaults.baseURL?.replace(/\/$/, '') || '';
    try {
      const token = await (await import('@react-native-async-storage/async-storage')).default.getItem('userToken');
      if (!token) return null;
      return `${baseUrl}/transactions/export?token=${encodeURIComponent(token)}`;
    } catch (e) {
      return null;
    }
  },
};


