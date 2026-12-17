<template>
  <el-button :tag="NuxtLink" :to="to" type="primary" :icon="Plus">Create entity</el-button>
</template>

<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'
import { NuxtLink } from '#components'

defineProps<{
  to: string
}>()
</script>
