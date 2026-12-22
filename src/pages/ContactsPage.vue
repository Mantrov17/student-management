<template>
  <q-page padding>
    <h1 class="text-h5 q-mt-none">Контакты</h1>
    <q-list bordered separator class="app-surface rounded-borders" style="max-width: 560px">
      <q-item>
        <q-item-section avatar>
          <q-icon name="mail" color="primary" />
        </q-item-section>
        <q-item-section>
          <q-item-label>Электронная почта</q-item-label>
          <q-item-label caption>student@example.com</q-item-label>
        </q-item-section>
      </q-item>
      <q-item>
        <q-item-section avatar>
          <q-icon name="phone" color="primary" />
        </q-item-section>
        <q-item-section>
          <q-item-label>Телефон</q-item-label>
          <q-item-label caption>+7 (000) 000-00-00</q-item-label>
        </q-item-section>
      </q-item>
    </q-list>
  </q-page>
</template>
