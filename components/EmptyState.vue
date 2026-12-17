<template>
  <el-empty :description="description" :image-size="48">
    <template #image>
      <el-icon :size="48"><component :is="icon" /></el-icon>
    </template>
    <template v-if="$slots.description" #description>
      <slot name="description" />
    </template>
    <slot />
  </el-empty>
</template>

<script setup lang="ts">
import type { Component } from 'vue'

defineProps<{
  description?: string
  icon: Component
}>()
</script>
