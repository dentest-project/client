<template>
  <el-button type="primary" :size="size ?? 'default'" :disabled="disabled ?? false" :icon="Check">
    {{ label }}
  </el-button>
</template>

<script setup lang="ts">
import { Check } from '@element-plus/icons-vue'

defineProps<{
  label: string
  size?: 'small' | 'large'
  disabled?: boolean
}>()
</script>
