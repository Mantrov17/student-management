<script setup>
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useUiStore } from '../stores/ui'
import { useAuthStore } from '../stores/auth'
import { useStudentsStore } from '../stores/students'

const store = useStudentsStore()
const leftDrawerOpen = ref(false)
const auth = useAuthStore()
const router = useRouter()
const $q = useQuasar()
const ui = useUiStore()

const themes = [
  { label: 'Светлая', value: 'light', icon: 'light_mode' },
  { label: 'Тёмная', value: 'dark', icon: 'dark_mode' },
  { label: 'Как в системе', value: 'auto', icon: 'brightness_auto' }
]

watch(() => auth.isAuthenticated, authenticated => {
  if (authenticated) store.loadStudents()
}, { immediate: true })

function onLogout() {
  auth.logout()
  router.replace({ name: 'login' })
}

const links = [
  { title: 'Главная', icon: 'home', to: '/' },
  { title: 'Студенты', icon: 'school', to: '/students' },
  { title: 'О проекте', icon: 'info', to: '/about' },
  { title: 'Контакты', icon: 'contacts', to: '/contacts' },
  { title: 'Карточка профиля', icon: 'person', to: '/profile' },
  { title: 'Регистрация', icon: 'person_add', to: '/registration' },
  { title: 'Курсы', icon: 'menu_book', to: '/courses' },
  { title: 'Каталог книг', icon: 'library_books', to: '/books' }
]
</script>

<template>
  <q-layout view="hHh Lpr fFf">
    <q-header elevated>
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="Меню" @click="leftDrawerOpen = !leftDrawerOpen" />
        <q-toolbar-title class="app-toolbar-title">
          <span class="gt-xs">Student Management</span>
          <span class="xs">Студенты</span>
          <div v-if="auth.isAuthenticated" class="xs text-caption">{{ auth.user.name }}</div>
        </q-toolbar-title>
        <q-btn flat round :icon="ui.theme === 'auto' ? 'brightness_auto' : $q.dark.isActive ? 'dark_mode' : 'light_mode'" aria-label="Настройки темы">
          <q-tooltip>Тема оформления</q-tooltip>
          <q-menu>
            <q-list style="min-width: 180px">
              <q-item-label header>Тема оформления</q-item-label>
              <q-item v-for="theme in themes" :key="theme.value" clickable v-close-popup :active="ui.theme === theme.value" @click="ui.setTheme(theme.value)">
                <q-item-section avatar><q-icon :name="theme.icon" /></q-item-section>
                <q-item-section>{{ theme.label }}</q-item-section>
                <q-item-section v-if="ui.theme === theme.value" side><q-icon name="check" /></q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>
        <template v-if="auth.isAuthenticated">
          <div class="gt-xs q-mx-sm">{{ auth.user.name }}</div>
          <q-btn flat :label="$q.screen.gt.xs ? 'Выйти' : undefined" aria-label="Выйти" icon="logout" no-caps @click="onLogout" />
        </template>
        <q-btn v-else-if="$route.name !== 'login'" flat :label="$q.screen.gt.xs ? 'Войти' : undefined" aria-label="Войти" icon="login" no-caps :to="{ name: 'login' }" />
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered :width="230">
      <q-list>
        <q-item-label header>Меню</q-item-label>
        <q-item v-for="link in links" :key="link.to" :to="link.to" exact clickable :active="link.to === '/students' && $route.name === 'student' ? true : undefined">
          <q-item-section avatar>
            <q-icon :name="link.icon" />
          </q-item-section>
          <q-item-section>{{ link.title }}</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <q-banner v-if="auth.isAuthenticated && store.error" class="app-error">
        <template #avatar><q-icon name="error_outline" /></template>
        {{ store.error }}
        <template #action>
          <q-btn flat color="negative" label="Обновить данные" no-caps :disable="store.busy" @click="store.loadStudents()" />
        </template>
      </q-banner>
      <router-view />
    </q-page-container>
  </q-layout>
</template>
