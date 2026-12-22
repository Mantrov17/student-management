<template>
  <q-page padding>
    <div class="q-mx-auto" style="max-width: 720px">
      <h1 class="text-h5 q-mt-none">О проекте</h1>
      <q-card flat bordered>
        <q-card-section>
          <p>Учебное приложение для управления студентами, созданное на Vue 3 и Quasar. В нём можно добавлять, редактировать и удалять студентов, искать их по имени и просматривать успеваемость.</p>
          <p class="q-mb-none">Навигация между страницами реализована с помощью Vue Router.</p>
        </q-card-section>
        <q-card-actions>
          <q-btn color="primary" icon="home" label="На главную" :to="{ name: 'home' }" no-caps />
        </q-card-actions>
      </q-card>
    </div>
  </q-page>
</template>
