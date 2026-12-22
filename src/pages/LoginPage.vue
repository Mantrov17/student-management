<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const username = ref('')
const password = ref('')
const errorMessage = ref('')
const loading = ref(false)
const now = ref(Date.now())
const secondsLeft = computed(() => Math.max(0, Math.ceil((auth.blockedUntil - now.value) / 1000)))
let timer

onMounted(() => {
  timer = setInterval(() => {
    const wasBlocked = secondsLeft.value > 0
    now.value = Date.now()
    if (wasBlocked && !secondsLeft.value) errorMessage.value = ''
  }, 200)
})
onUnmounted(() => clearInterval(timer))

async function onSubmit() {
  if (loading.value || secondsLeft.value) return
  errorMessage.value = ''
  loading.value = true
  try {
    await auth.login(username.value.trim(), password.value)
    const redirect = route.query.redirect
    const target = typeof redirect === 'string' && redirect.startsWith('/') &&
      !redirect.startsWith('//') && router.resolve(redirect).meta.requiresAuth
      ? redirect : '/students'
    await router.replace(target)
  } catch (error) {
    errorMessage.value = error.message
    now.value = Date.now()
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <q-page padding class="flex flex-center">
    <q-card flat bordered style="width: 360px; max-width: 100%">
      <q-card-section>
        <h1 class="text-h5 q-my-none">Вход в систему</h1>
      </q-card-section>
      <q-form @submit="onSubmit" class="q-pa-md">
        <q-input v-model="username" class="q-mb-sm" label="Логин" autocomplete="username" outlined lazy-rules :disable="loading" :rules="[val => !!val?.trim() || 'Введите логин']" />
        <q-input v-model="password" class="q-mb-sm" label="Пароль" type="password" autocomplete="current-password" outlined lazy-rules :disable="loading" :rules="[val => !!val || 'Введите пароль']" />
        <q-banner v-if="errorMessage" dense rounded class="app-error q-mb-md">{{ errorMessage }}</q-banner>
        <div v-if="secondsLeft" class="text-negative q-mb-md">Повторите через {{ secondsLeft }} сек.</div>
        <q-btn label="Войти" type="submit" color="primary" class="full-width" no-caps :loading="loading" :disable="loading || secondsLeft > 0" />
      </q-form>
    </q-card>
  </q-page>
</template>
