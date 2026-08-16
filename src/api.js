import axios from 'axios'

const apiClient = axios.create({
  baseURL: 'http://127.0.0.1:8000',
  headers: {
    'Content-Type': 'application/json',
  },
})

export const getRecommendation = async (data) => {
  const response = await apiClient.post('/api/v1/irrigation', data)
  return response.data
}
