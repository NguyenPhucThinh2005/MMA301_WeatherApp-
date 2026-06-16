import axios from 'axios';

const API_KEY = process.env.EXPO_PUBLIC_WEATHER_API_KEY;
const BASE_URL = process.env.EXPO_PUBLIC_WEATHER_API_URL || 'https://api.openweathermap.org/data/2.5';

const apiClient = axios.create({
  baseURL: BASE_URL,
  params: {
    appid: API_KEY,
    units: 'metric', // Use Celsius
    lang: 'vi', // Vietnamese language for weather conditions
  },
});

export const weatherApi = {
  getWeatherByCityName: async (cityName) => {
    try {
      const response = await apiClient.get('/weather', {
        params: { q: cityName },
      });
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },
  
  getWeatherByCoords: async (lat, lon) => {
    try {
      const response = await apiClient.get('/weather', {
        params: { lat, lon },
      });
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  getForecastByCityName: async (cityName) => {
    try {
      const response = await apiClient.get('/forecast', {
        params: { q: cityName },
      });
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  getForecastByCoords: async (lat, lon) => {
    try {
      const response = await apiClient.get('/forecast', {
        params: { lat, lon },
      });
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  }
};

const handleApiError = (error) => {
  if (!error.response) {
    throw new Error('Không có kết nối Internet');
  }
  if (error.response.status === 404) {
    throw new Error('Không tìm thấy địa điểm này');
  }
  throw new Error('Đã xảy ra lỗi, vui lòng thử lại');
};
