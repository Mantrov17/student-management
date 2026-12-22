<script setup>
import { useUiStore } from './stores/ui'

const ui = useUiStore()
ui.applyTheme()
</script>

<template>
  <router-view />
</template>
