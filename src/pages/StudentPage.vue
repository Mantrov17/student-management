<script setup>
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { date, useQuasar } from 'quasar'
import { storeToRefs } from 'pinia'
import { useStudentsStore } from '../stores/students'
import { PASS_GRADE, enrollmentLabel, enrollmentColor } from '../constants'

const route = useRoute()
const router = useRouter()
const $q = useQuasar()
const store = useStudentsStore()
const { students, loading, loaded, saving, busy, error } = storeToRefs(store)

const studentId = computed(() => {
  const id = String(route.params.id)
  return /^[0-9]+$/.test(id) ? Number(id) : NaN
})
const studentIndex = computed(() => students.value.findIndex(item => item.id === studentId.value))
const student = computed(() => studentIndex.value >= 0 ? students.value[studentIndex.value] : null)
const previousStudent = computed(() => studentIndex.value > 0 ? students.value[studentIndex.value - 1] : null)
const nextStudent = computed(() => studentIndex.value >= 0 && studentIndex.value < students.value.length - 1
  ? students.value[studentIndex.value + 1]
  : null)
const passed = computed(() => student.value !== null && student.value.grade >= PASS_GRADE)
const tab = computed({
  get: () => route.query.tab === 'history' ? 'history' : 'info',
  set: value => router.replace({ query: { ...route.query, tab: value } })
})
const history = computed(() => [...(student.value?.history || [])].reverse())

function historyDate(value) {
  return date.formatDate(value, value.includes('T') ? 'DD.MM.YYYY HH:mm' : 'DD.MM.YYYY')
}

async function increaseGrade() {
  if (!student.value) return
  const ok = await store.increaseGrade(student.value.id)
  $q.notify({ type: ok ? 'positive' : 'negative', message: ok ? 'Оценка повышена' : error.value || 'Повторите позже' })
}

function goToStudent(target) {
  if (target) router.push({ name: 'student', params: { id: target.id }, query: route.query })
}

function goToList() {
  router.push('/students')
}

watch([() => route.params.id, student, loaded, loading, error], ([id, currentStudent, isLoaded, isLoading, currentError], _, onCleanup) => {
  if (route.name !== 'student' || currentStudent || !isLoaded || isLoading || currentError) return

  const timeout = setTimeout(() => {
    if (route.name === 'student' && route.params.id === id && loaded.value && !loading.value && !error.value && !student.value) goToList()
  }, 3000)

  onCleanup(() => clearTimeout(timeout))
}, { immediate: true })
</script>

<template>
  <q-page padding>
    <div class="q-mx-auto" style="max-width: 640px">
      <q-btn flat color="primary" icon="arrow_back" label="Назад к списку" no-caps class="q-mb-md" @click="goToList" />

      <div v-if="loading || (!loaded && !error)" class="flex flex-center q-pa-xl">
        <q-spinner color="primary" size="40px" />
      </div>
      <q-banner v-else-if="!loaded" rounded class="app-banner">
        Данные ещё не загружены.
      </q-banner>
      <q-card v-else-if="student" flat bordered>
        <q-card-section>
          <div class="row items-center q-gutter-md">
            <q-avatar color="primary" text-color="white" icon="person" size="56px" />
            <div>
              <h1 class="text-h5 q-my-none">{{ student.name }}</h1>
              <div class="app-muted q-mt-xs">Студент #{{ student.id }}</div>
            </div>
          </div>
        </q-card-section>
        <q-tabs v-model="tab" align="justify" active-color="primary" indicator-color="primary" no-caps>
          <q-tab name="info" label="Информация" />
          <q-tab name="history" label="История изменений" />
        </q-tabs>
        <q-separator />
        <q-tab-panels v-model="tab" animated>
          <q-tab-panel name="info" class="q-pa-none">
            <q-card-section>
              <q-list class="student-details">
                <q-item>
                  <q-item-section>Группа</q-item-section>
                  <q-item-section side>{{ student.group }}</q-item-section>
                </q-item>
                <q-item>
                  <q-item-section>Оценка</q-item-section>
                  <q-item-section side><q-badge color="primary" :label="student.grade" /></q-item-section>
                </q-item>
                <q-item>
                  <q-item-section>Статус</q-item-section>
                  <q-item-section side>
                    <q-badge :color="passed ? 'positive' : 'negative'" :label="passed ? 'Сдал' : 'Не сдал'" />
                  </q-item-section>
                </q-item>
                <q-item>
                  <q-item-section>Дата поступления</q-item-section>
                  <q-item-section side>{{ date.formatDate(student.enrollmentDate, 'DD.MM.YYYY') }}</q-item-section>
                </q-item>
                <q-item>
                  <q-item-section>Статус обучения</q-item-section>
                  <q-item-section side>
                    <q-badge :color="enrollmentColor(student.status)" :label="enrollmentLabel(student.status)" />
                  </q-item-section>
                </q-item>
                <q-item v-if="student.status === 'expelled'">
                  <q-item-section>Причина отчисления</q-item-section>
                  <q-item-section side>{{ student.expelledReason }}</q-item-section>
                </q-item>
                <q-item v-if="student.status === 'leave'">
                  <q-item-section>Окончание академического отпуска</q-item-section>
                  <q-item-section side>{{ date.formatDate(student.leaveEndDate, 'DD.MM.YYYY') }}</q-item-section>
                </q-item>
                <q-item>
                  <q-item-section>Добавлен</q-item-section>
                  <q-item-section side>{{ date.formatDate(student.addedAt, 'DD.MM.YYYY') }}</q-item-section>
                </q-item>
              </q-list>
            </q-card-section>
            <q-card-section class="q-pt-none">
              <q-btn color="primary" icon="add" label="Повысить оценку на 5" no-caps :disable="busy || student.grade >= 100" :loading="saving" @click="increaseGrade" />
            </q-card-section>
          </q-tab-panel>
          <q-tab-panel name="history">
            <q-list v-if="history.length" separator>
              <q-item v-for="(entry, index) in history" :key="index">
                <q-item-section avatar><q-icon name="history" color="primary" /></q-item-section>
                <q-item-section>
                  <q-item-label>{{ entry.action }}</q-item-label>
                  <q-item-label caption>{{ historyDate(entry.date) }}</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
            <q-banner v-else rounded class="app-banner">История изменений пока пуста</q-banner>
          </q-tab-panel>
        </q-tab-panels>
        <q-separator />
        <q-card-actions class="justify-between">
          <q-btn outline color="primary" icon="chevron_left" :label="$q.screen.xs ? undefined : 'Предыдущий'" aria-label="Предыдущий" no-caps :disable="!previousStudent" @click="goToStudent(previousStudent)" />
          <q-btn outline color="primary" icon-right="chevron_right" :label="$q.screen.xs ? undefined : 'Следующий'" aria-label="Следующий" no-caps :disable="!nextStudent" @click="goToStudent(nextStudent)" />
        </q-card-actions>
      </q-card>

      <q-banner v-else rounded class="bg-negative text-white">
        <template #avatar><q-icon name="error" /></template>
        Студент с ID {{ route.params.id }} не найден.
        <span v-if="!error">Через 3 секунды вы будете перенаправлены к списку студентов.</span>
      </q-banner>
    </div>
  </q-page>
</template>
