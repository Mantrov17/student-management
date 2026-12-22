<script setup>
defineProps({
  disabled: Boolean,
  compact: Boolean
})
defineEmits(['details', 'grade', 'edit', 'remove'])
</script>

<template>
  <q-btn v-if="compact" flat round dense icon="more_vert" aria-label="Действия студента">
    <q-menu>
      <q-list style="min-width: 180px">
        <q-item clickable v-close-popup @click="$emit('details')">
          <q-item-section avatar><q-icon name="visibility" /></q-item-section>
          <q-item-section>Подробнее</q-item-section>
        </q-item>
        <q-item clickable v-close-popup :disable="disabled" @click="$emit('grade')">
          <q-item-section avatar><q-icon name="grade" /></q-item-section>
          <q-item-section>Изменить оценку</q-item-section>
        </q-item>
        <q-item clickable v-close-popup :disable="disabled" @click="$emit('edit')">
          <q-item-section avatar><q-icon name="edit" /></q-item-section>
          <q-item-section>Редактировать</q-item-section>
        </q-item>
        <q-item clickable v-close-popup :disable="disabled" class="text-negative" @click="$emit('remove')">
          <q-item-section avatar><q-icon name="delete" /></q-item-section>
          <q-item-section>Удалить</q-item-section>
        </q-item>
      </q-list>
    </q-menu>
  </q-btn>
  <div v-else class="student-actions row items-center justify-end no-wrap">
    <q-btn flat dense color="primary" label="Подробнее" no-caps @click="$emit('details')" />
    <q-btn flat round dense color="primary" icon="grade" aria-label="Изменить оценку" :disable="disabled" @click="$emit('grade')">
      <q-tooltip>Изменить оценку</q-tooltip>
    </q-btn>
    <q-btn flat round dense color="primary" icon="edit" aria-label="Редактировать" :disable="disabled" @click="$emit('edit')">
      <q-tooltip>Редактировать</q-tooltip>
    </q-btn>
    <q-btn flat round dense color="negative" icon="delete" aria-label="Удалить" :disable="disabled" @click="$emit('remove')">
      <q-tooltip>Удалить</q-tooltip>
    </q-btn>
  </div>
</template>
