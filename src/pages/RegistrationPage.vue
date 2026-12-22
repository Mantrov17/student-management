<script setup>
import { ref, nextTick } from 'vue'

const formRef = ref(null)
const name = ref('')
const email = ref('')
const age = ref(null)
const agreed = ref(false)
const result = ref(null)

const nameRules = [val => !!val && val.trim().length >= 2 || 'Минимум 2 символа']
const emailRules = [val => !!val && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) || 'Введите корректную почту']
const ageRules = [val => val !== null && val !== '' && Number.isInteger(Number(val)) && Number(val) >= 18 && Number(val) <= 100 || 'Возраст: от 18 до 100 лет']

function submit() {
  if (!agreed.value) return
  result.value = { name: name.value.trim(), email: email.value.trim(), age: Number(age.value) }
}

function reset() {
  name.value = ''
  email.value = ''
  age.value = null
  agreed.value = false
  result.value = null
  nextTick(() => formRef.value?.resetValidation())
}
</script>

<template>
  <q-page padding>
    <h1 class="text-h5 q-mt-none">Форма регистрации</h1>
    <div style="max-width: 520px">
      <q-card flat bordered>
        <q-card-section>
          <q-form ref="formRef" class="q-gutter-md" @submit="submit" @reset="reset">
            <q-input v-model="name" label="Имя" outlined lazy-rules :rules="nameRules" />
            <q-input v-model="email" label="Электронная почта" type="email" outlined lazy-rules :rules="emailRules" />
            <q-input v-model.number="age" label="Возраст" type="number" outlined lazy-rules :rules="ageRules" />
            <q-toggle v-model="agreed" label="Согласен с условиями" />
            <div class="q-gutter-sm">
              <q-btn type="submit" color="primary" label="Отправить" :disable="!agreed" no-caps />
              <q-btn type="reset" flat color="primary" label="Очистить" no-caps />
            </div>
          </q-form>
        </q-card-section>
      </q-card>
      <q-banner v-if="result" rounded class="bg-positive text-white q-mt-md">
        <template #avatar><q-icon name="check_circle" /></template>
        <div class="text-subtitle1 text-bold">Регистрация успешна</div>
        <div>Имя: {{ result.name }}</div>
        <div>Почта: {{ result.email }}</div>
        <div>Возраст: {{ result.age }}</div>
      </q-banner>
    </div>
  </q-page>
</template>
