import { ref, watch } from 'vue'

export function useLocalStorage(key, defaultValue) {
  const data = ref(defaultValue)

  try {
    const saved = localStorage.getItem(key)
    if (saved !== null) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed)) data.value = parsed
    }
  } catch (error) {
    console.warn('Не удалось загрузить данные', error)
  }

  watch(data, (value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.warn('Не удалось сохранить данные', error)
    }
  }, { deep: true, flush: 'sync' })

  return data
}
