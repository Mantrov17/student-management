<script setup>
import { ref, watch } from 'vue'

const show = defineModel({ type: Boolean, default: false })
const emit = defineEmits(['save'])

const form = ref({ title: '', genre: '', pages: null, read: false })

const titleRules = [val => !!val && !!val.trim() || 'Введите название']
const genreRules = [val => !!val && !!val.trim() || 'Укажите жанр']
const pagesRules = [
  val => val !== null && String(val).trim() !== '' && Number.isSafeInteger(Number(val)) &&
    Number(val) > 0 || 'Введите целое положительное число'
]

watch(show, (value) => {
  if (value) form.value = { title: '', genre: '', pages: null, read: false }
})

function submit() {
  emit('save', {
    title: form.value.title.trim(),
    genre: form.value.genre.trim(),
    pages: Number(form.value.pages),
    read: form.value.read
  })
  show.value = false
}
</script>

<template>
  <q-dialog v-model="show" persistent>
    <q-card style="width: 440px; max-width: 90vw">
      <q-card-section class="text-h6">Добавить книгу</q-card-section>
      <q-form @submit="submit">
        <q-card-section class="q-gutter-md">
          <q-input v-model="form.title" label="Название" outlined lazy-rules :rules="titleRules" />
          <q-input v-model="form.genre" label="Жанр" outlined lazy-rules :rules="genreRules" />
          <q-input v-model.number="form.pages" label="Страниц" type="number" outlined lazy-rules :rules="pagesRules" />
          <q-checkbox v-model="form.read" label="Прочитана" />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat color="grey-8" label="Отмена" v-close-popup no-caps />
          <q-btn type="submit" color="primary" label="Добавить" no-caps />
        </q-card-actions>
      </q-form>
    </q-card>
  </q-dialog>
</template>
