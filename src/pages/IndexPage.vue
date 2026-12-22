<script setup>
import { storeToRefs } from 'pinia'
import { useStudentsStore } from '../stores/students'

const store = useStudentsStore()
const { students, total, average, passedCount, failedCount, bestStudent, loading, loaded, error } = storeToRefs(store)
</script>

<template>
  <q-page padding>
    <div class="q-mx-auto" style="max-width: 720px">
      <h1 class="text-h5 q-mt-none">Главная</h1>
      <q-card flat bordered>
        <q-card-section>
          <div class="text-h6">Управление студентами</div>
          <p class="q-mb-none q-mt-sm">Просматривайте список студентов, их оценки и результаты обучения.</p>
        </q-card-section>
        <q-card-actions>
          <q-btn color="primary" icon="people" label="Список студентов" :to="{ name: 'students' }" no-caps />
          <router-link :to="{ name: 'about' }" class="text-primary q-ml-md">О проекте</router-link>
        </q-card-actions>
      </q-card>

      <div v-if="loading || (!loaded && !error)" class="flex flex-center q-pa-xl">
        <q-spinner color="primary" size="40px" />
      </div>
      <q-banner v-else-if="!loaded" rounded class="app-banner q-mt-md">
        Данные ещё не загружены.
      </q-banner>
      <template v-else>
        <div class="row q-col-gutter-md q-mt-sm">
          <div class="col-6 col-sm-3">
            <q-card flat bordered class="full-height">
              <q-card-section class="text-center">
                <div class="text-h5">{{ total }}</div>
                <div class="text-caption app-muted">Всего студентов</div>
              </q-card-section>
            </q-card>
          </div>
          <div class="col-6 col-sm-3">
            <q-card flat bordered class="full-height">
              <q-card-section class="text-center">
                <div class="text-h5">{{ average.toFixed(1) }}</div>
                <div class="text-caption app-muted">Средний балл</div>
              </q-card-section>
            </q-card>
          </div>
          <div class="col-6 col-sm-3">
            <q-card flat bordered class="full-height">
              <q-card-section class="text-center">
                <div class="text-h5 text-positive">{{ passedCount }}</div>
                <div class="text-caption app-muted">Сдали</div>
              </q-card-section>
            </q-card>
          </div>
          <div class="col-6 col-sm-3">
            <q-card flat bordered class="full-height">
              <q-card-section class="text-center">
                <div class="text-h5 text-negative">{{ failedCount }}</div>
                <div class="text-caption app-muted">Не сдали</div>
              </q-card-section>
            </q-card>
          </div>
        </div>

        <q-card flat bordered class="q-mt-md">
          <q-card-section>
            <div class="text-subtitle1 text-weight-medium q-mb-sm">Лучший студент</div>
            <div v-if="bestStudent" class="row items-center q-gutter-sm">
              <q-icon name="emoji_events" size="sm" color="amber-9" />
              <router-link :to="{ name: 'student', params: { id: bestStudent.id } }" class="text-primary">{{ bestStudent.name }}</router-link>
              <q-badge color="positive" :label="bestStudent.grade" />
            </div>
            <div v-else class="app-muted">Нет студентов</div>
          </q-card-section>
        </q-card>

        <h2 class="text-h6 q-mt-lg q-mb-sm">Студенты</h2>
        <q-list v-if="students.length" bordered separator class="app-surface rounded-borders">
          <q-item v-for="student in students" :key="student.id" clickable :to="{ name: 'student', params: { id: student.id } }">
            <q-item-section>{{ student.name }}</q-item-section>
            <q-item-section side>{{ student.grade }}</q-item-section>
            <q-item-section side><q-icon name="chevron_right" /></q-item-section>
          </q-item>
        </q-list>
        <q-banner v-else class="app-banner rounded-borders">Список студентов пуст</q-banner>
      </template>
    </div>
  </q-page>
</template>
