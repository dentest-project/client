<template>
  <el-button :tag="NuxtLink" :to="to" :icon="Connection">Open domain model</el-button>
</template>

<script setup lang="ts">
import { Connection } from '@element-plus/icons-vue'
import { NuxtLink } from '#components'

defineProps<{
  to: string
}>()
</script>
