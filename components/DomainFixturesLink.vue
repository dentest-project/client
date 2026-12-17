<template>
  <el-button :tag="NuxtLink" :to="to" :icon="Document">Open fixtures</el-button>
</template>

<script setup lang="ts">
import { Document } from '@element-plus/icons-vue'
import { NuxtLink } from '#components'

defineProps<{
  to: string
}>()
</script>
