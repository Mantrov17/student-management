import { ref } from 'vue'
import { defineStore } from 'pinia'
import { Dark } from 'quasar'

const themes = ['light', 'dark', 'auto']

function readTheme() {
  try {
    const saved = localStorage.getItem('theme-mode')
    return themes.includes(saved) ? saved : 'light'
  } catch {
    return 'light'
  }
}

export const useUiStore = defineStore('ui', () => {
  const theme = ref(readTheme())

  function applyTheme() {
    Dark.set(theme.value === 'auto' ? 'auto' : theme.value === 'dark')
  }

  function setTheme(value) {
    if (!themes.includes(value)) return
    theme.value = value
    applyTheme()
    try {
      localStorage.setItem('theme-mode', value)
    } catch (error) {
      console.warn('Не удалось сохранить тему', error)
    }
  }

  return { theme, applyTheme, setTheme }
})
