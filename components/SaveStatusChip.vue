<template>
  <span :class="['SaveStatusChip', `SaveStatusChip--${status}`]" role="status" aria-live="polite">
    <el-icon :class="status === SaveStatus.Saving ? 'is-loading' : ''">
      <Icon />
    </el-icon>
    <span class="SaveStatusChip-label">{{ statusText }}</span>
  </span>
</template>

<script setup lang="ts">
import { CircleCheck, EditPen, Loading } from '@element-plus/icons-vue'
import { SaveStatus } from '~/types'

const props = defineProps<{
  status: SaveStatus
}>()

const statusText = computed(() => {
  if (props.status === SaveStatus.NotSaved) {
    return 'Unsaved changes'
  }

  return props.status === SaveStatus.Saving ? 'Saving' : 'Saved'
})

const Icon = computed(() => {
  if (props.status === SaveStatus.NotSaved) {
    return EditPen
  }

  return props.status === SaveStatus.Saving ? Loading : CircleCheck
})
</script>

<style>
.SaveStatusChip {
  align-items: center;
  color: var(--el-text-color-secondary);
  display: inline-flex;
  font-size: 0.875rem;
  gap: 0.3rem;
  white-space: nowrap;
}

.SaveStatusChip--saved .el-icon {
  color: var(--el-color-success);
}

.SaveStatusChip--not_saved {
  color: var(--el-color-warning);
}
</style>
