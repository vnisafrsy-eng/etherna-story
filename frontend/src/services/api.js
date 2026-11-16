const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const apiService = {
  // Test connection to backend
  async checkHealth() {
    try {
      const response = await fetch(`${API_BASE_URL}/health`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('API checkHealth error:', error);
      throw error;
    }
  },

  // Get sample data / stories
  async getStories() {
    try {
      const response = await fetch(`${API_BASE_URL}/stories`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('API getStories error:', error);
      throw error;
    }
  },
};
