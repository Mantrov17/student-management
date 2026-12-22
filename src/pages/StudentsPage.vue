<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar, date } from 'quasar'
import { storeToRefs } from 'pinia'
import { useStudentsStore } from '../stores/students'
import { PASS_GRADE, enrollmentLabel, enrollmentColor } from '../constants'
import StudentDialog from '../components/StudentDialog.vue'
import StudentActions from '../components/StudentActions.vue'

const $q = useQuasar()
const router = useRouter()

const store = useStudentsStore()
const { students, total, average, loading, loaded, saving, busy, error } = storeToRefs(store)

const columns = [
  { name: 'name', label: 'Имя', field: 'name', align: 'left', sortable: true },
  { name: 'group', label: 'Группа', field: 'group', align: 'left', sortable: true },
  { name: 'grade', label: 'Оценка', field: 'grade', align: 'center', sortable: true },
  { name: 'addedAt', label: 'Добавлен', field: 'addedAt', align: 'left', sortable: true,
    format: val => date.formatDate(val, 'DD.MM.YYYY') },
  { name: 'status', label: 'Статус', field: row => row.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал', align: 'center' },
  { name: 'enrollmentStatus', label: 'Статус обучения', field: row => enrollmentLabel(row.status), align: 'center', sortable: true },
  { name: 'actions', label: 'Действия', field: 'actions', align: 'right' }
]

const search = ref('')
const filteredStudents = computed(() => {
  const query = (search.value || '').trim().toLowerCase()
  return students.value.filter(student => student.name.toLowerCase().includes(query))
})
const selected = ref([])
const pagination = ref({ sortBy: 'grade', descending: true, page: 1, rowsPerPage: 5 })
const sortOptions = columns.filter(column => column.sortable).map(column => ({
  label: column.label,
  value: column.name
}))
const sortedStudents = computed(() => {
  const column = columns.find(item => item.name === pagination.value.sortBy)
  if (!column) return filteredStudents.value
  const getValue = row => typeof column.field === 'function' ? column.field(row) : row[column.field]
  const direction = pagination.value.descending ? -1 : 1
  return [...filteredStudents.value].sort((a, b) => {
    const first = getValue(a)
    const second = getValue(b)
    return direction * (typeof first === 'number' && typeof second === 'number'
      ? first - second
      : String(first ?? '').localeCompare(String(second ?? ''), 'ru'))
  })
})
const pageCount = computed(() => Math.max(1, Math.ceil(filteredStudents.value.length / pagination.value.rowsPerPage)))
const visibleStudents = computed(() => {
  const start = (pagination.value.page - 1) * pagination.value.rowsPerPage
  return sortedStudents.value.slice(start, start + pagination.value.rowsPerPage)
})
const selectedIds = computed(() => new Set(selected.value.map(student => student.id)))
const allVisibleSelected = computed(() => visibleStudents.value.length > 0 &&
  visibleStudents.value.every(student => selectedIds.value.has(student.id)))

function selectStudent(student, checked) {
  if (checked && !selectedIds.value.has(student.id)) selected.value.push(student)
  if (!checked) selected.value = selected.value.filter(item => item.id !== student.id)
}

function selectVisible(checked) {
  for (const student of visibleStudents.value) selectStudent(student, checked)
}

watch([search, () => pagination.value.sortBy, () => pagination.value.rowsPerPage], () => {
  pagination.value.page = 1
})
watch(pageCount, count => {
  if (pagination.value.page > count) pagination.value.page = count
})

const dialogOpen = ref(false)
const editing = ref(null)

function openStudent(id) {
  router.push({ name: 'student', params: { id } })
}

function openAdd() {
  editing.value = null
  dialogOpen.value = true
}

function openEdit(student) {
  editing.value = student
  dialogOpen.value = true
}

async function onSave(data) {
  const ok = editing.value
    ? await store.updateStudent(editing.value.id, data)
    : await store.addStudent(data)

  if (!ok) {
    $q.notify({ type: 'negative', message: error.value || 'Повторите позже' })
    return
  }

  selected.value = []
  dialogOpen.value = false
  $q.notify({ type: 'positive', message: 'Данные сохранены' })
}

async function refreshStudents() {
  selected.value = []
  await store.loadStudents()
}

function quickGrade(student) {
  $q.dialog({
    title: 'Изменение оценки',
    message: 'Введите новую оценку для ' + student.name,
    prompt: { model: String(student.grade), type: 'text' },
    cancel: { label: 'Отмена', flat: true },
    ok: { label: 'Сохранить', color: 'primary' },
    persistent: true
  }).onOk(async value => {
    const grade = Number(value)
    if (value === null || String(value).trim() === '' || !Number.isFinite(grade) || grade < 0 || grade > 100) {
      $q.notify({ type: 'negative', message: 'Оценка должна быть числом от 0 до 100' })
      return
    }

    if (!await store.setGrade(student.id, grade)) {
      $q.notify({ type: 'negative', message: error.value || 'Повторите позже' })
      return
    }
    selected.value = []
    $q.notify({ type: 'positive', message: 'Оценка обновлена' })
  })
}

function confirmDelete(student) {
  $q.dialog({
    title: 'Удаление',
    message: 'Удалить студента ' + student.name + '?',
    cancel: { label: 'Отмена', flat: true },
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true
  }).onOk(async () => {
    const ok = await store.removeStudent(student.id)
    selected.value = []
    $q.notify({ type: ok ? 'positive' : 'negative', message: ok ? 'Студент удалён' : error.value || 'Повторите позже' })
  })
}

function confirmDeleteSelected() {
  const ids = selected.value.map(student => student.id)
  $q.dialog({
    title: 'Удаление',
    message: 'Удалить выбранных студентов (' + ids.length + ')?',
    cancel: { label: 'Отмена', flat: true },
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true
  }).onOk(async () => {
    const ok = await store.removeStudents(ids)
    selected.value = []
    $q.notify({ type: ok ? 'positive' : 'negative', message: ok ? 'Удалено: ' + ids.length : error.value || 'Повторите позже' })
  })
}
</script>

<template>
  <q-page padding>
    <h1 class="text-h5 q-mt-none q-mb-sm">Студенты</h1>
    <div v-if="loaded" class="q-mb-md app-muted">
      Всего: {{ total }} · Средний балл: {{ average.toFixed(1) }}
    </div>

    <q-card flat bordered class="q-mb-md">
      <q-card-section class="row q-col-gutter-sm items-center">
        <div class="col-12 col-sm">
          <q-input v-model="search" dense outlined placeholder="Поиск по имени" clearable>
            <template #prepend><q-icon name="search" /></template>
          </q-input>
        </div>
        <div class="col-12 col-sm-auto row items-center q-gutter-sm">
          <q-btn flat round icon="refresh" aria-label="Обновить" :disable="busy" @click="refreshStudents">
            <q-tooltip>Обновить</q-tooltip>
          </q-btn>
          <q-btn color="primary" icon="add" label="Добавить" no-caps :disable="busy || !loaded" @click="openAdd" />
          <q-btn
            v-if="selected.length"
            color="negative"
            flat
            icon="delete"
            :label="'Удалить (' + selected.length + ')'"
            no-caps
            :disable="busy || !loaded"
            @click="confirmDeleteSelected"
          />
        </div>
      </q-card-section>
    </q-card>

    <q-table
      v-if="$q.screen.gt.sm"
      data-view="table"
      :rows="filteredStudents"
      :columns="columns"
      row-key="id"
      v-model:pagination="pagination"
      :rows-per-page-options="[5, 10, 20]"
      selection="multiple"
      v-model:selected="selected"
      :loading="loading"
      :no-data-label="!loaded ? 'Данные не загружены' : students.length ? 'Ничего не найдено' : 'Студентов нет'"
      flat
      bordered
    >
      <template #body-cell-grade="props">
        <q-td :props="props">
          <q-badge :color="props.row.grade >= PASS_GRADE ? 'positive' : 'negative'" :label="props.row.grade" />
        </q-td>
      </template>

      <template #body-cell-enrollmentStatus="props">
        <q-td :props="props">
          <q-badge :color="enrollmentColor(props.row.status)" :label="enrollmentLabel(props.row.status)" />
        </q-td>
      </template>

      <template #body-cell-actions="props">
        <q-td :props="props">
          <StudentActions :disabled="busy || !loaded" @details="openStudent(props.row.id)" @grade="quickGrade(props.row)" @edit="openEdit(props.row)" @remove="confirmDelete(props.row)" />
        </q-td>
      </template>
    </q-table>

    <template v-else>
      <div v-if="loading" class="flex flex-center q-pa-lg">
        <q-spinner color="primary" size="36px" />
      </div>
      <q-banner v-else-if="!visibleStudents.length" rounded class="app-banner">
        {{ !loaded ? 'Данные не загружены' : students.length ? 'Ничего не найдено' : 'Студентов нет' }}
      </q-banner>
      <template v-else>
        <div class="row items-center q-col-gutter-sm q-mb-sm">
          <div class="col">
            <q-select v-model="pagination.sortBy" :options="sortOptions" label="Сортировка" dense outlined emit-value map-options />
          </div>
          <div class="col-auto">
            <q-btn flat round :icon="pagination.descending ? 'arrow_downward' : 'arrow_upward'" aria-label="Порядок сортировки" @click="pagination.descending = !pagination.descending" />
          </div>
          <div class="col-12 col-sm-auto">
            <q-checkbox :model-value="allVisibleSelected" label="Выбрать на странице" @update:model-value="selectVisible" />
          </div>
        </div>

        <q-list v-if="$q.screen.xs" data-view="list" bordered separator class="app-surface rounded-borders">
          <q-item v-for="student in visibleStudents" :key="student.id" class="q-px-sm">
            <q-item-section side>
              <q-checkbox dense :model-value="selectedIds.has(student.id)" :aria-label="'Выбрать ' + student.name" @update:model-value="selectStudent(student, $event)" />
            </q-item-section>
            <q-item-section>
              <q-item-label>
                <router-link :to="{ name: 'student', params: { id: student.id } }" class="text-primary student-name">{{ student.name }}</router-link>
              </q-item-label>
              <q-item-label caption>{{ student.group }}</q-item-label>
              <q-item-label caption>{{ enrollmentLabel(student.status) }}</q-item-label>
            </q-item-section>
            <q-item-section side>
              <q-badge :color="student.grade >= PASS_GRADE ? 'positive' : 'negative'" :label="student.grade" />
            </q-item-section>
            <q-item-section side>
              <StudentActions compact :disabled="busy || !loaded" @details="openStudent(student.id)" @grade="quickGrade(student)" @edit="openEdit(student)" @remove="confirmDelete(student)" />
            </q-item-section>
          </q-item>
        </q-list>

        <div v-else data-view="cards" class="row q-col-gutter-md">
          <div v-for="student in visibleStudents" :key="student.id" class="col-12 col-sm-6">
            <q-card flat bordered class="full-height">
              <q-card-section class="row items-start no-wrap q-gutter-sm">
                <q-checkbox dense :model-value="selectedIds.has(student.id)" :aria-label="'Выбрать ' + student.name" @update:model-value="selectStudent(student, $event)" />
                <div class="col">
                  <router-link :to="{ name: 'student', params: { id: student.id } }" class="text-primary text-subtitle1 text-weight-medium student-name">{{ student.name }}</router-link>
                  <div class="app-muted">{{ student.group }}</div>
                </div>
                <q-badge :color="student.grade >= PASS_GRADE ? 'positive' : 'negative'" :label="student.grade" />
              </q-card-section>
              <q-card-section class="q-pt-none">
                <q-badge :color="enrollmentColor(student.status)" :label="enrollmentLabel(student.status)" class="q-mb-sm" />
                <div class="app-muted text-caption">Добавлен: {{ date.formatDate(student.addedAt, 'DD.MM.YYYY') }}</div>
              </q-card-section>
              <q-separator />
              <q-card-actions align="right">
                <StudentActions :disabled="busy || !loaded" @details="openStudent(student.id)" @grade="quickGrade(student)" @edit="openEdit(student)" @remove="confirmDelete(student)" />
              </q-card-actions>
            </q-card>
          </div>
        </div>

        <div class="row justify-between items-center q-gutter-sm q-mt-md">
          <q-select v-model="pagination.rowsPerPage" :options="[5, 10, 20]" label="На странице" dense outlined class="page-size-select" />
          <q-pagination v-model="pagination.page" :max="pageCount" :max-pages="4" direction-links color="primary" />
        </div>
      </template>
    </template>

    <StudentDialog v-model="dialogOpen" :student="editing" :saving="saving" @save="onSave" />
  </q-page>
</template>
