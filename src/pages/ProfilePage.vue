<script setup>
import { ref } from 'vue'

const subscribed = ref(false)
const skills = ['HTML', 'JavaScript', 'Vue.js']
</script>

<template>
  <q-page padding>
    <h1 class="text-h5 q-mt-none">Карточка профиля</h1>
    <q-card flat bordered style="max-width: 420px">
      <q-card-section>
        <div class="row items-center q-gutter-md">
          <q-avatar color="primary" text-color="white" icon="person" size="56px" />
          <div>
            <div class="text-h6">Алексей Иванов</div>
            <div class="text-subtitle2 app-muted">Frontend-разработчик</div>
          </div>
        </div>
        <div class="q-mt-md q-gutter-sm">
          <q-badge v-for="skill in skills" :key="skill" color="primary" :label="skill" />
        </div>
      </q-card-section>
      <q-separator />
      <q-card-actions>
        <q-btn
          :color="subscribed ? 'positive' : 'primary'"
          :icon="subscribed ? 'check' : 'person_add'"
          :label="subscribed ? 'Вы подписаны' : 'Подписаться'"
          no-caps
          unelevated
          @click="subscribed = !subscribed"
        />
        <q-btn flat color="primary" icon="mail" label="Написать" no-caps />
      </q-card-actions>
    </q-card>
  </q-page>
</template>
