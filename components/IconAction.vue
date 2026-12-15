<template>
  <el-tooltip :content="label" placement="top" :show-after="400">
    <el-button
      :class="['IconAction', danger && 'IconAction--danger']"
      :aria-label="label"
      :disabled="disabled"
      size="small"
      text
      v-bind="$attrs"
      @click="$emit('click', $event)"
    >
      <el-icon><component :is="icon" /></el-icon>
    </el-button>
  </el-tooltip>
</template>

<script setup lang="ts">
import type { Component } from 'vue'

defineOptions({ inheritAttrs: false })

withDefaults(defineProps<{
  label: string
  icon: Component
  disabled?: boolean
  danger?: boolean
}>(), {
  disabled: false,
  danger: false,
})

defineEmits<{ click: [event: MouseEvent] }>()
</script>

<style>
.IconAction.el-button {
  color: var(--el-text-color-regular);
  font-size: 1rem;
  height: 2rem;
  margin: 0;
  padding: 0;
  width: 2rem;
}

.IconAction.el-button + .IconAction.el-button {
  margin-left: 0;
}

.IconAction.el-button:not(.is-disabled):hover,
.IconAction.el-button:focus-visible {
  color: var(--el-color-primary);
}

.IconAction--danger.el-button:not(.is-disabled):hover,
.IconAction--danger.el-button:focus-visible {
  color: var(--el-color-danger);
}
</style>
