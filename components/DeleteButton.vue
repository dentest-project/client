<template>
  <el-popconfirm
    title="Are you sure?"
    :icon="WarningFilled"
    icon-color="var(--el-color-danger)"
    confirm-button-type="danger"
    :width="300"
    @confirm="$emit('deleted')"
  >
    <template #reference>
      <el-button type="danger" text :size="size ?? 'default'" :disabled="disabled ?? false" :icon="Delete">
        {{ label }}
      </el-button>
    </template>
  </el-popconfirm>
</template>

<script setup lang="ts">
import { Delete, WarningFilled } from '@element-plus/icons-vue'

defineProps<{
  label: string,
  size?: 'small' | 'large'
  disabled?: boolean
}>()

defineEmits(['deleted'])
</script>
