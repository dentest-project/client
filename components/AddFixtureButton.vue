<template>
  <el-button :tag="NuxtLink" :to="to" type="primary" :plain="plain" :size="size" :icon="Plus">
    {{ label ?? 'Create fixture' }}
  </el-button>
</template>

<script setup lang="ts">
import { Plus } from '@element-plus/icons-vue'
import { NuxtLink } from '#components'

defineProps<{
  label?: string
  plain?: boolean
  to: string
  size?: 'small' | 'large'
}>()
</script>
