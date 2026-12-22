<script setup>
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import { useLocalStorage } from '../composables/useLocalStorage'
import BookDialog from '../components/BookDialog.vue'

const $q = useQuasar()

const books = useLocalStorage('session11-books', [
  { id: 1, title: 'Мастер и Маргарита', genre: 'Роман', pages: 480, read: true },
  { id: 2, title: 'Пикник на обочине', genre: 'Фантастика', pages: 224, read: false },
  { id: 3, title: 'Шерлок Холмс', genre: 'Детектив', pages: 320, read: false }
])

const columns = [
  { name: 'title', label: 'Название', field: 'title', align: 'left', sortable: true },
  { name: 'genre', label: 'Жанр', field: 'genre', align: 'left', sortable: true },
  { name: 'pages', label: 'Страниц', field: 'pages', align: 'right', sortable: true },
  { name: 'read', label: 'Прочитана', field: 'read', align: 'center', sortable: true,
    format: val => val ? 'Да' : 'Нет' },
  { name: 'actions', label: 'Действия', field: 'actions', align: 'right' }
]

const filter = ref('')
const dialogOpen = ref(false)
const pagination = ref({ rowsPerPage: 5, sortBy: 'title', descending: false })

function addBook(data) {
  const id = books.value.reduce((max, book) => Math.max(max, book.id), 0) + 1
  books.value.push({ id, ...data })
  $q.notify({ type: 'positive', message: 'Книга добавлена' })
}

function updateRead(book, value) {
  book.read = value
  $q.notify({ type: 'positive', message: value ? 'Книга отмечена как прочитанная' : 'Отметка снята' })
}

function confirmDelete(book) {
  $q.dialog({
    title: 'Удаление',
    message: 'Удалить книгу «' + book.title + '»?',
    cancel: { label: 'Отмена', flat: true },
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true
  }).onOk(() => {
    books.value = books.value.filter(row => row.id !== book.id)
    $q.notify({ type: 'info', message: 'Книга удалена' })
  })
}
</script>

<template>
  <q-page padding>
    <h1 class="text-h5 q-mt-none q-mb-md">Каталог книг</h1>
    <q-table
      :grid="$q.screen.lt.md"
      :rows="books"
      :columns="columns"
      row-key="id"
      :filter="filter"
      v-model:pagination="pagination"
      :rows-per-page-options="[5, 10, 20]"
      no-data-label="Книг нет"
      no-results-label="Ничего не найдено"
      flat
      bordered
    >
      <template #top>
        <div class="col-12 row items-center q-gutter-sm">
          <q-input v-model="filter" dense outlined debounce="300" placeholder="Поиск" clearable class="col">
            <template #prepend><q-icon name="search" /></template>
          </q-input>
          <q-btn label="Добавить" color="primary" icon="add" no-caps @click="dialogOpen = true" />
        </div>
      </template>

      <template #body-cell-read="props">
        <q-td :props="props">
          <q-checkbox :model-value="props.row.read" aria-label="Прочитана" @update:model-value="updateRead(props.row, $event)" />
        </q-td>
      </template>

      <template #body-cell-actions="props">
        <q-td :props="props">
          <q-btn flat round dense icon="delete" color="negative" aria-label="Удалить" @click="confirmDelete(props.row)">
            <q-tooltip>Удалить</q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <BookDialog v-model="dialogOpen" @save="addBook" />
  </q-page>
</template>
