import axios from 'axios'

export const api = axios.create({
  baseURL: process.env.API_URL,
  timeout: 5000
})

export function errorMessage(error) {
  if (error.response) return `Ошибка сервера: HTTP ${error.response.status}`
  if (error.code === 'ECONNABORTED') return 'Сервер не ответил вовремя. Повторите запрос.'
  return 'Не удалось связаться с сервером. Проверьте, запущен ли API.'
}
