<script setup>
const courses = [
  { id: 1, title: 'Основы JavaScript', category: 'Программирование' },
  { id: 2, title: 'Разработка на Vue', category: 'Программирование' },
  { id: 3, title: 'Веб-дизайн', category: 'Дизайн' },
  { id: 4, title: 'Основы Figma', category: 'Дизайн' },
  { id: 5, title: 'Анализ данных', category: 'Данные' },
  { id: 6, title: 'Базы данных SQL', category: 'Данные' }
]
</script>

<template>
  <q-page padding>
    <h1 class="text-h5 q-mt-none">Курсы ({{ courses.length }})</h1>
    <div class="row q-col-gutter-md">
      <div v-for="course in courses" :key="course.id" class="col-12 col-sm-6 col-md-4">
        <q-card flat bordered class="full-height">
          <q-card-section>
            <q-icon name="school" color="primary" size="md" class="q-mb-sm" />
            <div class="text-h6">{{ course.title }}</div>
            <div class="text-subtitle2 app-muted">{{ course.category }}</div>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>
