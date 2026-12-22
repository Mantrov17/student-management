import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { findUser } from '../api/auth.js'
import { errorMessage } from '../api/index.js'

function readStoredUser() {
  try {
    const user = JSON.parse(localStorage.getItem('auth-user'))
    return user && Number.isInteger(user.id) && typeof user.username === 'string' &&
      typeof user.name === 'string' ? { id: user.id, username: user.username, name: user.name } : null
  } catch {
    return null
  }
}

function readLoginAttempts() {
  try {
    const data = JSON.parse(sessionStorage.getItem('login-attempts'))
    return {
      failures: Math.max(0, Math.min(2, Number(data?.failures) || 0)),
      blockedUntil: Math.max(0, Number(data?.blockedUntil) || 0)
    }
  } catch {
    return { failures: 0, blockedUntil: 0 }
  }
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref(readStoredUser())
  const attempts = readLoginAttempts()
  const failures = ref(attempts.failures)
  const blockedUntil = ref(attempts.blockedUntil)
  const isAuthenticated = computed(() => user.value !== null)

  watch(user, value => {
    try {
      if (value) localStorage.setItem('auth-user', JSON.stringify(value))
      else localStorage.removeItem('auth-user')
    } catch (error) {
      console.warn('Не удалось сохранить данные входа', error)
    }
  }, { flush: 'sync' })

  watch([failures, blockedUntil], () => {
    try {
      sessionStorage.setItem('login-attempts', JSON.stringify({
        failures: failures.value,
        blockedUntil: blockedUntil.value
      }))
    } catch (error) {
      console.warn('Не удалось сохранить попытки входа', error)
    }
  }, { flush: 'sync' })

  async function login(username, password) {
    if (Date.now() < blockedUntil.value) throw new Error('Вход временно заблокирован')

    let found
    try {
      found = await findUser(username, password)
    } catch (error) {
      throw new Error(errorMessage(error))
    }

    if (!found) {
      failures.value += 1
      if (failures.value >= 3) {
        failures.value = 0
        blockedUntil.value = Date.now() + 10000
        throw new Error('Три неудачные попытки. Вход временно заблокирован.')
      }
      throw new Error('Неверный логин или пароль. Осталось попыток: ' + (3 - failures.value))
    }

    failures.value = 0
    blockedUntil.value = 0
    user.value = { id: found.id, username: found.username, name: found.name }
  }

  function logout() {
    user.value = null
  }

  return { user, isAuthenticated, failures, blockedUntil, login, logout }
})
