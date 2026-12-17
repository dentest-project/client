<template>
  <el-button :tag="NuxtLink" :to="to" :icon="UserFilled">Administrate users</el-button>
</template>

<script setup lang="ts">
import { UserFilled } from '@element-plus/icons-vue'
import { NuxtLink } from '#components'

defineProps<{
  to: string
}>()
</script>
