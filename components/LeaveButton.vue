<template>
  <el-popconfirm
    title="Are you sure?"
    :icon="WarningFilled"
    icon-color="var(--el-color-danger)"
    confirm-button-type="danger"
    :width="300"
    @confirm="$emit('left')"
  >
    <template #reference>
      <el-button type="danger" text :icon="SwitchButton">{{ label }}</el-button>
    </template>
  </el-popconfirm>
</template>

<script setup lang="ts">
import { SwitchButton, WarningFilled } from '@element-plus/icons-vue'

defineProps<{
  label: string
}>()

defineEmits(['left'])
</script>
